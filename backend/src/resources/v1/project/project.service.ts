/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  CreateProjectsSchemaT,
  DeleteProjectParamsSchemaT,
  GetMetadataAvailableParamsSchemaT,
  GetProjectConfigurationParamsSchemaT,
  GetProjectParamsSchemaT,
  GetProjectsSchemaT,
  MetadatAssignmentT,
  UpdateProjectConfigurationParamsSchemaT,
  UpdateProjectParamsSchemaT,
  UpdateProjectSchemaT,
} from './project.validator';
import * as projectRepo from './project.repo';
import * as fileRepo from '../review/file/file.repo';
import { ROLES } from '../common';
import mongoose from 'mongoose';
import { AccessTokenPayload } from '../user/types';
import { AppError } from '../../../libraries/error-handling';
import { logger } from '../../../libraries/logger';
import { hasOrgAccess } from '../user/user.service';
import dayjs from 'dayjs';
import httpStatus from 'http-status';
import { IProjectDoc } from './project.model';
import {
  IDocumentTypeSupport,
  IFields,
  IFieldsConfiguration,
} from '../documentType/types';
import { IProjectWithConfiguration } from './types';
import { getFileCountByMetadataAssignment } from '../review/file/file.service';
import { QUEUE_STATUS } from '../common/constant';
import { enqueueJob } from '../auditLog/helper/createJob';
import { IUser } from '../user/user.model';
import { getChanges } from '../documentType/documentType.helper';
import fs, { existsSync } from 'fs';
import path from 'path';
import { readdir, readFile, writeFile } from 'fs/promises';
import config from '../../../config/config';
import { getLiveUsersFromCache } from '../common/helper/cache';
import * as documentTypeRepo from '../documentType/documentType.repo';
import { syncDocumentTypeToProjects } from '../documentType/documentType.service';
import { DocumentTypeSupport } from '../documentType/documentType.model';

const getProjects = async (
  user: AccessTokenPayload,
  {
    limit,
    page,
    sortBy,
    q: search,
    created,
    organizationId,
  }: GetProjectsSchemaT
) => {
  if (created && !dayjs(created).isValid()) {
    throw new AppError(
      'invalid date',
      `Date value is invalid ${created}`,
      httpStatus.CONFLICT,
      true
    );
  }

  let sort = {};
  if (sortBy) {
    const order = sortBy.includes('-') ? -1 : 1;
    sort = { [sortBy.replace('-', '')]: order };
  }

  const organizationIdArray = organizationId?.split(',');
  const getLiveUsers = await getLiveUsersFromCache();

  if ([ROLES.ORG_ADMIN, ROLES.QC_LEAD].includes(user.role)) {
    const data =
      search && search.length
        ? await projectRepo.queryProject(
          {
            isDeleted: false,
            assignedUsers: {
              $in: [new mongoose.Types.ObjectId(user.userId)],
            },
            ...(organizationId
              ? { organizationId: { $in: organizationIdArray } }
              : {
                organizationId: {
                  $in: user.organizationIds.map((orgId) => orgId),
                },
              }),
            $or: [{ name: { $regex: search.trim(), $options: 'i' } }],
            ...(created ? { createdAt: { $gte: new Date(created) } } : {}),
          },
          { limit, page, sort }
        )
        : await projectRepo.queryProject(
          {
            isDeleted: false,
            assignedUsers: {
              $in: [new mongoose.Types.ObjectId(user.userId)],
            },
            ...(organizationId
              ? { organizationId: { $in: organizationIdArray } }
              : {
                organizationId: {
                  $in: user.organizationIds.map((orgId) => orgId),
                },
              }),
            ...(created ? { createdAt: { $gte: new Date(created) } } : {}),
          },
          { limit, page, sort }
        );

    logger.info(
      `fetched all projects count ${data.docs.length} by user ${user.userId}-${user.role}`,
      { name: 'projects' }
    );

    const updatedDocs = await Promise.all(
      data.docs.map(async (project) => {
        const fileCount = await getFileCount(user, project._id);
        const userList = getLiveUsers[project._id.toString()]

        return {
          ...project.toObject(),
          fileCount,
          live_users: [...new Set(userList)].length,
        };
      })
    );

    return {
      ...data,
      docs: updatedDocs,
    };
  }

  if (user.role === ROLES.QC_ANALYST) {
    const data =
      search && search.length
        ? await projectRepo.queryProject(
          {
            isDeleted: false,
            assignedUsers: {
              $in: [new mongoose.Types.ObjectId(user.userId)],
            },
            $or: [{ name: { $regex: search.trim(), $options: 'i' } }],
            ...(created ? { createdAt: { $gte: new Date(created) } } : {}),
          },
          { limit, page, sortBy }
        )
        : await projectRepo.queryProject(
          {
            isDeleted: false,
            assignedUsers: { $in: [user.userId] },
            ...(created ? { createdAt: { $gte: new Date(created) } } : {}),
          },
          { limit, page, sortBy }
        );

    logger.info(
      `fetched all projects count ${data.docs.length} by ${user.userId}-${user.role}`,
      { name: 'projects' }
    );

    const updatedDocs = await Promise.all(
      data.docs.map(async (doc) => {
        const fileCount = await getFileCount(user, doc._id);
        const userList = getLiveUsers[doc._id.toString()];

        return {
          ...doc.toObject(),
          fileCount,
          live_users: [...new Set(userList)].length,
        };
      })
    );

    return {
      ...data,
      docs: updatedDocs,
    };
  }

  return null;
};

const createProject = async (
  user: AccessTokenPayload,
  data: CreateProjectsSchemaT
): Promise<IProjectDoc> => {
  //check user belongs to the organization
  //const isUserAllowed = user.organizationIds.includes(data.organizationId);
  const isUserAllowed = hasOrgAccess(user.userId, data.organizationId);
  if (!isUserAllowed) {
    logger.error(
      `user ${user.userId}-${user.role} cannot create project in organization ${data.organizationId}`,
      { name: 'project' }
    );

    throw new AppError(
      'forbidden',
      'user does not have access to the organization',
      httpStatus.FORBIDDEN,
      true
    );
  }

  //check if project is unique in that organization
  const { totalDocs: projectExists } = await projectRepo.queryProject(
    { name: data.name, isDeleted: false, organizationId: data.organizationId },
    {}
  );

  if (projectExists) {
    logger.error(
      `project ${data.name} creation failed by user ${user.userId}-${user.role} in org ${data.organizationId}, already exists`,
      { name: 'project' }
    );

    throw new AppError(
      'project create error',
      `project ${data.name} already exisits`,
      httpStatus.CONFLICT,
      true
    );
  }

  if (user && user._id) {
    data.assignedUsers?.push(user._id);
  }

  const response = await projectRepo.createProject(data);

  logger.info(
    `project ${data.name} created successfully by user ${user.userId}-${user.role} in org ${data.organizationId}`
  );

  await enqueueJob({
    actionType: 'CREATE',
    timestamp: new Date(),
    userId: user.userId,
    orgIds: data.organizationId,
    entityType: 'Project',
    meta: {
      projectName: data.name,
    },
  });

  return response;
};

const deleteProject = async ({
  orgId,
  projectId,
  userId,
}: DeleteProjectParamsSchemaT) => {
  const response = await projectRepo.updateProject(
    { _id: projectId, organizationId: orgId },
    { $set: { isDeleted: true } }
  );
  const { matchedCount: isMatched } = response;

  if (!isMatched) {
    logger.error(
      `project ${projectId} in org ${orgId} delete failed, project not found`,
      { name: 'project' }
    );

    throw new AppError(
      `project delete error`,
      `project not found`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  logger.info(`project ${projectId} in org ${orgId} deleted successfully`, {
    name: 'project',
  });

  await enqueueJob({
    actionType: 'DELETE',
    timestamp: new Date(),
    userId: userId || '',
    orgIds: orgId,
    entityType: 'Project',
    meta: {
      project: projectId,
    },
  });

  return response;
};

const updateProject = async (
  { orgId, projectId, userId }: UpdateProjectParamsSchemaT,
  data: UpdateProjectSchemaT
) => {
  const projectDetails = await projectRepo.getProject({
    _id: projectId,
    organizationId: orgId,
    isDeleted: false,
  });

  const response = await projectRepo.updateProject(
    { _id: projectId, organizationId: orgId, isDeleted: false },
    { $set: data }
  );
  const { matchedCount: isMatched } = response;

  if (!isMatched) {
    logger.error(
      `project ${projectId} in org ${orgId} update failed, project not found`,
      { name: 'project' }
    );

    throw new AppError(
      `project update error`,
      `project not found`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  logger.info(`project ${projectId} in org ${orgId} updated successfully`, {
    name: 'project',
  });

  const updatedProjectDetails = await projectRepo.getProject({
    _id: projectId,
    organizationId: orgId,
    isDeleted: false,
  });

  await enqueueJob({
    actionType: 'UPDATE',
    timestamp: new Date(),
    userId: userId || '',
    orgIds: orgId,
    entityType: 'Project',
    meta: {
      prevProject: {
        name: projectDetails?.name,
        description: projectDetails?.description,
        assignedUser: {
          length: projectDetails?.assignedUsers.length,
          user: projectDetails?.assignedUsers.map(
            (user: IUser) => user.display_name
          ),
        },
        projectConfig: {
          length: projectDetails?.projectConfiguration.length,
          doctype: projectDetails?.projectConfiguration.map(
            (doc) => doc.docType
          ),
        },
      },
      updatedProject: {
        name: updatedProjectDetails?.name,
        description: updatedProjectDetails?.description,
        assignedUser: {
          length: updatedProjectDetails?.assignedUsers.length,
          user: updatedProjectDetails?.assignedUsers.map(
            (user: IUser) => user.display_name
          ),
        },
        projectConfig: {
          length: updatedProjectDetails?.projectConfiguration.length,
          doctype: updatedProjectDetails?.projectConfiguration?.map(
            (doc) => doc.docType
          ),
        },
      },
    },
  });

  return response;
};

const getProject = async ({ orgId, projectId }: GetProjectParamsSchemaT) => {
  const response = await projectRepo.getProject({
    _id: projectId,
    organizationId: orgId,
    isDeleted: false,
  });

  if (!response) {
    logger.info(`fetched project ${projectId} in ${orgId}`);
    throw new AppError(
      `project get error`,
      `project not found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  return response;
};

const getProjectConfiguration = async ({
  projectId,
  documentId,
}: GetProjectConfigurationParamsSchemaT) => {
  const response = await projectRepo.aggregateProjects([
    { $match: { _id: new mongoose.Types.ObjectId(projectId) } },
    { $unwind: '$projectConfiguration' },
    {
      $match: {
        'projectConfiguration._id': new mongoose.Types.ObjectId(documentId),
        'projectConfiguration.isDeleted': false,
      },
    },
    { $unwind: '$projectConfiguration.fieldsConfiguration' },
    { $match: { 'projectConfiguration.fieldsConfiguration.isDeleted': false } },
    { $unwind: '$projectConfiguration.fieldsConfiguration.fields' },
    {
      $match: {
        'projectConfiguration.fieldsConfiguration.fields.isDeleted': false,
      },
    },
    {
      $group: {
        _id: {
          projectConfigId: '$projectConfiguration._id',
          fieldsConfigId: '$projectConfiguration.fieldsConfiguration._id',
          documentType: '$projectConfiguration._docType',
        },
        fields: { $push: '$projectConfiguration.fieldsConfiguration.fields' },
        fieldsConfigData: {
          $first: '$projectConfiguration.fieldsConfiguration',
        },
        docType: { $first: '$projectConfiguration.docType' }, // Preserve docType
        description: { $first: '$projectConfiguration.description' },
        name: { $first: '$name' },
        organizationId: { $first: '$organizationId' },
      },
    },
    {
      $sort: {
        'fieldsConfigData._id': 1,
      },
    },
    {
      $addFields: {
        'fieldsConfigData.fields': '$fields',
      },
    },
    {
      $group: {
        _id: '$_id.projectConfigId',
        fieldsConfiguration: { $push: '$fieldsConfigData' }, // Rebuild fieldsConfiguration array
        projectConfigData: { $first: '$projectConfiguration' },
        docType: { $first: '$docType' }, // Include docType in this group
        description: { $first: '$description' },
        name: { $first: '$name' }, // Include name in this group
        organizationId: { $first: '$organizationId' },
      },
    },
    {
      $addFields: {
        'projectConfigData.docType': '$docType', // Add docType back to projectConfigData
        'projectConfigData.description': '$description',
        'projectConfigData.fieldsConfiguration': '$fieldsConfiguration',
        name: '$name', // Add name back to projectConfigData
        organizationId: '$organizationId', // Add organizationId back to projectConfigData
      },
    },
    {
      $group: {
        _id: '$_id',
        name: { $first: '$name' },
        organizationId: { $first: '$organizationId' },
        projectConfiguration: { $first: '$projectConfigData' },
      },
    },
  ]);

  if (response.length === 0) {
    logger.info(
      `Unable to fetch document ${documentId} in project ${projectId}`
    );
    throw new AppError(
      `project configuration get error`,
      `project configuration not found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  return response[0] as IProjectWithConfiguration;
};

const updateProjectConfiguration = async (
  { projectId, documentId }: UpdateProjectConfigurationParamsSchemaT,
  data: IDocumentTypeSupport,
  userId: string
) => {
  const exisitingConfiguration = await getProjectConfiguration({
    projectId,
    documentId,
  });

  const updatedFieldConfiguration: IFieldsConfiguration[] =
    data.fieldsConfiguration;

  exisitingConfiguration.projectConfiguration.fieldsConfiguration.forEach(
    (existingConfig) => {
      const isFieldsConfigExists =
        existingConfig.type !== 'single'
          ? updatedFieldConfiguration.find(
            (newFieldConfig) =>
              newFieldConfig.type === existingConfig.type &&
              newFieldConfig.name === existingConfig.name
          )
          : updatedFieldConfiguration.find(
            (newFieldConfig) =>
              newFieldConfig.type === 'single' &&
              newFieldConfig.fields[0].key === existingConfig.fields[0].key
          );

      if (isFieldsConfigExists) {
        const newFields = isFieldsConfigExists.fields;
        const exisitingFields = existingConfig.fields;

        exisitingFields.forEach((existingField) => {
          const isFieldExists = newFields.find(
            (newField) => newField.key === existingField.key
          );

          if (!isFieldExists) {
            existingField.isDeleted = true;
            newFields.push(existingField);
          }
        });
      } else {
        existingConfig.isDeleted = true;
        updatedFieldConfiguration.push(existingConfig);
      }
    }
  );

  const updatedDocumentTypeSupport: IDocumentTypeSupport = {
    docType: data.docType,
    description: data.description,
    organization: [],
    fieldsConfiguration: updatedFieldConfiguration,
    isDeleted: false,
  };

  const setConfig: {
    [key: string]: string | object | boolean | Array<object>;
  } = {};

  Object.keys(updatedDocumentTypeSupport).map((key) => {
    setConfig[`projectConfiguration.$.${key as keyof IDocumentTypeSupport}`] =
      updatedDocumentTypeSupport[key as keyof IDocumentTypeSupport];
  });

  const response = await projectRepo.updateProject(
    {
      _id: projectId,
      'projectConfiguration._id': documentId,
      isDeleted: false,
    },
    { $set: setConfig }
  );

  const { matchedCount: isMatched } = response;

  if (!isMatched) {
    logger.info(
      `Unable to find document with id ${documentId} in project ${projectId}`
    );
    throw new AppError(
      `project configuration update error`,
      `project configuration not found`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  const updatedConfiguration = await getProjectConfiguration({
    projectId,
    documentId,
  });

  const previousDoctype = exisitingConfiguration.projectConfiguration || [];
  const updatedDoctype = updatedConfiguration.projectConfiguration || [];

  if (previousDoctype && updatedDoctype) {
    const changes = getChanges(previousDoctype, updatedDoctype);
    console.log('changes', JSON.stringify(changes));
    await enqueueJob({
      actionType: 'UPDATE',
      timestamp: new Date(),
      userId: userId,
      orgIds: null,
      entityType: 'Project Document Type',
      meta: {
        name: previousDoctype.docType,
        fieldsConfiguration: previousDoctype.fieldsConfiguration,
        changes,
      },
    });
  }

  return {
    message: `Project configuration ${documentId} of project ${projectId} updated successfully`,
  };
};

export const getAssignedMetadata = async (
  userId: string,
  projectId: string,
  isUserAssigned: boolean,
  config?: { allocationTypeCheck: 'anyone' | 'others' }
) => {
  const project = await projectRepo.getProject({
    _id: projectId,
    isDeleted: false,
  });
  const metadataAssignment = project?.metadataAssignment;

  let otherValues: string[] = [];
  const assignedValues: string[] = [];
  const assignedValues_check: {
    property: string;
    value: string[];
    query: string;
  }[] = [];

  if (!metadataAssignment) {
    logger.error(
      `Metadata assignment does not exists for the project ${projectId}`
    );
    return;
  }

  metadataAssignment.map((curr) => {
    const usersIds = curr.users.map((userId) => userId.toString());

    if (!isUserAssigned) {
      otherValues.push(...curr.values);
    } else if (!usersIds.includes(userId)) {
      otherValues.push(...curr.values);
    }

    if (usersIds.includes(userId)) {
      assignedValues.push(...curr.values);
    }
  });

  otherValues = [...otherValues, ...assignedValues];

  metadataAssignment.map((curr) => {
    const userIds = curr.users.map((userId) => userId.toString());

    if (!config?.allocationTypeCheck) {
      if (userIds.includes(userId) && curr.allocationUsers !== 'anyone') {
        assignedValues_check.push({
          property: curr.property,
          value: curr.values.length ? [...curr.values] : otherValues,
          query: curr.values.length ? '$in' : '$nin',
        });
      }
    } else if (curr.allocationUsers === config.allocationTypeCheck) {
      assignedValues_check.push({
        property: curr.property,
        value: curr.values.length ? [...curr.values] : otherValues,
        query: curr.values.length ? '$in' : '$nin',
      });
    }
  });

  const transformedFilters = assignedValues_check
    .filter((filter) => filter.value.length > 0)
    .map((filter) => {
      const { property, value, query } = filter;
      const key = `metadata.${property}`;
      const operator = query === '$in' ? '$in' : '$nin';
      return { [key]: { [operator]: value } };
    });

  return transformedFilters;
};

export const checkUserAssignment = async (
  projectId: string,
  userId: string
): Promise<{
  isUserAssigned: boolean;
  metadataAssignment: MetadatAssignmentT[];
  metadataProperty: string;
}> => {
  const project = await projectRepo.getProject({ _id: projectId });

  const metadataAssignment = project?.metadataAssignment;

  if (!metadataAssignment?.length) {
    return {
      isUserAssigned: false,
      metadataAssignment: [],
      metadataProperty: '',
    };
  }

  const metadataProperty = metadataAssignment && metadataAssignment[0].property;

  let flag = 0;

  metadataAssignment?.forEach((curr) => {
    curr.users.forEach((user: mongoose.Types.ObjectId) => {
      if (user.toString() === userId) {
        flag = 1;
      }
    });
  });

  return {
    isUserAssigned: !!flag,
    metadataAssignment: metadataAssignment || [],
    metadataProperty: metadataProperty || '',
  };
};

export const getFileCount = async (
  user: AccessTokenPayload,
  projectId: string
): Promise<{ pending: number; inreview: number; completed: number }> => {
  if (user?.role !== ROLES.QC_ANALYST) {
    const pendingCount = await fileRepo.countFiles({
      status: QUEUE_STATUS.pending,
      projectId,
      isDeleted: false,
    });

    const reviewCount = await fileRepo.countFiles({
      status: QUEUE_STATUS.review,
      projectId,
      isDeleted: false,
    });

    const completedCount = await fileRepo.countFiles({
      status: QUEUE_STATUS.completed,
      projectId,
      isDeleted: false,
    });

    return {
      pending: pendingCount,
      inreview: reviewCount,
      completed: completedCount,
    };
  } else {
    const pendingCount = await getFileCountByMetadataAssignment(
      projectId,
      user.userId,
      'pending'
    );

    const reviewCount = await fileRepo.countFiles({
      status: QUEUE_STATUS.review,
      projectId,
      isDeleted: false,
    });

    const completedCount = await fileRepo.countFiles({
      status: 'completed',
      projectId,
      isDeleted: false,
    });

    return {
      pending: pendingCount,
      inreview: reviewCount,
      completed: completedCount,
    };
  }
};

export const getMetadataAvailable = async ({
  projectId,
}: GetMetadataAvailableParamsSchemaT) => {
  const aggregatePipeline = [
    {
      $match: {
        projectId: new mongoose.Types.ObjectId(projectId),
      },
    },
    {
      $project: {
        fieldKeyValuePairs: {
          $objectToArray: '$metadata',
        },
      },
    },
    {
      $unwind: {
        path: '$fieldKeyValuePairs',
      },
    },
    {
      $group: {
        _id: '$fieldKeyValuePairs.k',
        values: {
          $addToSet: '$fieldKeyValuePairs.v',
        },
      },
    },
  ];

  //const data = await fileRepo.queryFile({ projectId: projectId });
  const data = await fileRepo.aggregateFiles(aggregatePipeline);

  const result: { [key: string]: string[] } = {};

  data.map((curr) => {
    result[curr._id] = curr.values;
  });

  return {
    message: Object.keys(result).length
      ? 'Retrieved metadata available'
      : 'No metadata keys found',
    data: result,
  };
};

// const processKeysWithDependencies = (
//   node: any,
//   currentPath: any,
//   dependencies: Record<string, any>,
//   visited: Set<string>,
//   siblingTracker: Map<string, string>,
//   errors: string[]
// ) => {
//   if (typeof node === 'object' && node !== null) {
//     for (const [key, value] of Object.entries(node)) {
//       console.log('value', value, 'isNotArray', !Array.isArray(value));
//       const newPath = currentPath.concat(key);
//       const pathKey = key;

//       if (visited.has(pathKey)) {
//         errors.push(`Cycle detected at path: ${newPath.join('->')}`);
//         return;
//       }
//       visited.add(pathKey);

//       if (key.includes('keys')) {
//         // Process dependencies for "keys" keys
//         if (value !== null && typeof value === 'object') {
//           processKeysWithDependencies(
//             value,
//             newPath,
//             dependencies,
//             visited,
//             siblingTracker,
//             errors
//           );
//         } else {
//           processKeysWithDependencies(
//             value,
//             newPath,
//             dependencies,
//             visited,
//             siblingTracker,
//             errors
//           );
//         }

//         // Add dependencies for non-array values
//         if (!Array.isArray(value)) {
//           const lastKey = newPath[newPath.length - 1];
//           dependencies[lastKey] = dependencies[lastKey] || [];
//           dependencies[lastKey].push(...newPath.slice(0, -1));
//         }
//       } else {
//         processKeysWithDependencies(
//           value,
//           newPath,
//           dependencies,
//           visited,
//           siblingTracker,
//           errors
//         );
//       }
//     }
//   } else if (Array.isArray(node) && node.length > 0) {
//     const newPath = currentPath.concat(0); // Use index 0 for arrays
//     processKeysWithDependencies(
//       node[0],
//       newPath,
//       dependencies,
//       visited,
//       siblingTracker,
//       errors
//     );
//   } else {
//     const lastKey = currentPath[currentPath.length - 1];
//     dependencies[lastKey] = dependencies[lastKey] || [];
//     dependencies[lastKey].push(...currentPath.slice(0, -1));
//   }
// };

const processKeysWithDependencies = (
  node: any,
  dependencyDrodownKeyNames: string[],
  currentPath: any[],
  dependencies: Record<string, string[]>,
  visited: Set<string>,
  siblingTracker: Map<string, string>,
  errors: string[]
) => {
  if (typeof node === 'object' && node !== null) {
    for (const [key, value] of Object.entries(node)) {
      const newPath = currentPath.concat(key);
      if (
        value !== null &&
        typeof value === 'object' &&
        Object.keys(value).length
      ) {
        const valueSet = new Set();
        Object.keys(value).forEach((key) => {
          if (valueSet.has(key)) {
            errors.push(`Duplicate sibling keys with the same value: ${key}`);
            return;
          }
          valueSet.add(key);
        });
      }
      // Check for cycle by constructing the path as a string and tracking visited node.
      const pathKey = key;

      if (key.includes('keys') && visited.has(pathKey)) {
        errors.push(`Cycle detected at path: ${newPath.join(' -> ')}`);
        return;
      }
      visited.add(pathKey);

      if (key.includes('keys')) {
        // validate whether the key name provided exist for the doctype
        const keyName = key.split('-')[1];
        if (!dependencyDrodownKeyNames.includes(keyName)) {
          errors.push(
            `Key ${keyName} does not exist at path: ${newPath.join(' -> ')} `
          );
          return;
        }

        // Process dependencies for "keys" keys
        if (value !== null && typeof value === 'object') {
          processKeysWithDependencies(
            value,
            dependencyDrodownKeyNames,
            newPath,
            dependencies,
            visited,
            siblingTracker,
            errors
          );
        }

        // Add dependencies for non-array values
        if (!Array.isArray(value)) {
          const lastKey = newPath[newPath.length - 1];
          dependencies[lastKey] = dependencies[lastKey] || [];
          dependencies[lastKey].push(...newPath.slice(0, -1));
        }
      } else {
        processKeysWithDependencies(
          value,
          dependencyDrodownKeyNames,
          newPath,
          dependencies,
          visited,
          siblingTracker,
          errors
        );
      }
      visited.delete(pathKey);
    }
  } else if (Array.isArray(node) && node.length > 0) {
    const newPath = currentPath.concat(0); // Use index 0 for arrays
    processKeysWithDependencies(
      node[0],
      dependencyDrodownKeyNames,
      newPath,
      dependencies,
      visited,
      siblingTracker,
      errors
    );
  } else if (typeof node === 'undefined') {
    // Invalid input check
    errors.push('File data format is invalid');
  } else {
    const lastKey = currentPath[currentPath.length - 1];
    dependencies[lastKey] = dependencies[lastKey] || [];
    dependencies[lastKey].push(...currentPath.slice(0, -1));
  }
};

const checkPageSpecificity = (
  map: Map<string, boolean>,
  json: any,
  path = '',
  isParentPageSpecific = false
) => {
  for (const key in json) {
    const currentPath = path ? `${path} -> ${key}` : key;

    // Check if the key starts with "keys-" (field name)
    if (key.startsWith('keys-')) {
      const fieldKey = key.replace('keys-', ''); // Extract the actual field name
      const isCurrentPageSpecific = map.get(fieldKey); // Check if the field is page-specific

      // If the parent is page-specific, enforce that all children must also be page-specific
      if (isParentPageSpecific && !isCurrentPageSpecific) {
        throw new AppError(
          'Bad request',
          `${fieldKey} must be page-specific in path "${currentPath}"`,
          httpStatus.BAD_REQUEST
        );
      }

      // Recursively check children
      if (json[key] && typeof json[key] === 'object') {
        checkPageSpecificity(
          map,
          json[key],
          currentPath,
          isCurrentPageSpecific
        );
      }
    } else {
      // If the key does not start with "keys-", treat it as a value field and check deeply
      if (json[key] && typeof json[key] === 'object') {
        checkPageSpecificity(map, json[key], currentPath, isParentPageSpecific);
      }
    }
  }
};

export const jsonDropdownValueService = async (
  projectId: string,
  docType: string,
  fileName: string,
  fileData: object
) => {
  const project = await projectRepo.getProject({ _id: projectId });
  if (!project) {
    logger.error('Project not found.');
    throw new AppError(
      'Not Found',
      `Project Not Found, invalid projectId: ${projectId}`,
      httpStatus.NOT_FOUND
    );
  }

  const dependencyDropdownFields: IFields[] = [];
  const dependencyDrodownKeyNames: string[] = [];
  const keyNameMapToPageSpecific = new Map();

  let docId = '';

  project?.projectConfiguration.forEach((projectConfig) => {
    if (projectConfig.docType === docType) {
      docId = projectConfig.id;
      projectConfig.fieldsConfiguration.forEach((fieldsConfig) => {
        const pageSpecific = fieldsConfig.pageSpecific;
        for (const field of fieldsConfig.fields) {
          if (field.type === 'dependencydropdown') {
            dependencyDropdownFields.push(field);
            dependencyDrodownKeyNames.push(field.key);
            keyNameMapToPageSpecific.set(field.key, pageSpecific);
          }
        }
      });
    }
  });

  if (!dependencyDropdownFields.length) {
    throw new AppError(
      'Not Found',
      'No Dependency found for the given doctype',
      httpStatus.NOT_FOUND
    );
  }

  let dependency_path: string[] = [];
  const dependencies = {};
  const visited = new Set<string>();
  const siblingTracker = new Map<string, string>();
  const errors: string[] = [];

  processKeysWithDependencies(
    fileData,
    dependencyDrodownKeyNames,
    [],
    dependencies,
    visited,
    siblingTracker,
    errors
  );

  console.log({ errors });

  if (errors.length) {
    throw new AppError('Bad request', `${errors[0]}`, httpStatus.BAD_REQUEST);
  }

  checkPageSpecificity(keyNameMapToPageSpecific, fileData);

  const uniqueDependencies: any = {};

  for (const [key, dependsOn] of Object.entries<any>(dependencies)) {
    // Filter out string values not containing the word "keys"
    const filteredDependsOn: string[] = dependsOn.filter((dep: any) =>
      dep.includes('keys')
    );
    uniqueDependencies[key] = [...new Set(filteredDependsOn)];
  }

  dependency_path = Array.from(
    new Set(
      Object.keys(uniqueDependencies).filter(
        (item) => item.includes('-') && item.split('-')[0] === 'keys'
      )
    )
  );

  const constructDependency: any = {};

  dependency_path.forEach((item) => {
    constructDependency[item] = uniqueDependencies[item];
  });

  if (!dependency_path.length) {
    throw new AppError(
      'Bad Reqeuest',
      'File does not contains any Dependency path',
      httpStatus.BAD_REQUEST
    );
  }

  if (dependency_path.length === 1) {
    throw new AppError(
      'Bad Request Format',
      'Field does not have any dependency',
      httpStatus.BAD_REQUEST
    );
  }

  if (dependency_path.length) {
    const invalidKeyFormat = dependency_path.filter(
      (dp) => !dp.includes('keys')
    );
    if (invalidKeyFormat.length) {
      throw new AppError(
        'Bad Request Format',
        `File format is invalid for the key: ${invalidKeyFormat[0]}`,
        httpStatus.BAD_REQUEST
      );
    }
  }

  const fieldSetValue = dependencyDropdownFields
    .map((dropdown: IFields) => {
      if (dependency_path.includes(`keys-${dropdown.key}`)) {
        return dropdown._id?.toString();
      }
      return null;
    })
    .filter((item: string | undefined | null) => !!item);

  let dependencyDropdownJson: any = null;
  if (fieldSetValue) {
    dependencyDropdownJson = await projectRepo.uploadDependencyDropdownFields({
      projectFieldsIds: fieldSetValue as string[],
      path: constructDependency,
      value: fileData,
      projectId: project?.id,
      projectDocumentTypeId: docId,
    });
  }

  const update: IDocumentTypeSupport[] = [];
  if (project && dependencyDropdownJson) {
    project.projectConfiguration.forEach((doc: any) => {
      if (doc.docType === docType) {
        // docId = doc._id.toString();
        const fieldConfigArray: IFieldsConfiguration[] = [];
        doc.fieldsConfiguration.forEach((fieldConfig: IFieldsConfiguration) => {
          // console.log('fieldConfig', fieldConfig);
          const fieldArray: IFields[] = [];
          fieldConfig.fields.forEach((field: any) => {
            if (
              field.type === 'dependencydropdown' &&
              Object.keys(uniqueDependencies).includes(`keys-${field.key}`)
            ) {
              fieldArray.push({
                ...field._doc,
                dependencydropdownvaluesetId: {
                  json_dropdown_value_id: dependencyDropdownJson._id,
                  path: uniqueDependencies[`keys-${field.key}`].map(
                    (key: string) => key.split('-')[1]
                  ),
                },
              });
            }

            if (
              Object.keys(uniqueDependencies).includes(`keys-${field.key}`) &&
              field.type !== 'dependencydropdown'
            ) {
              fieldArray.push({
                ...field._doc,
                type: 'dependencydropdown',
                dependencydropdownvaluesetId: {
                  json_dropdown_value_id: dependencyDropdownJson._id,
                  path: uniqueDependencies[`keys-${field.key}`].map(
                    (key: string) => key.split('-')[1]
                  ),
                },
              });
            }
          });
          fieldConfigArray.push({
            type: fieldConfig.type,
            name: fieldConfig.name,
            key: fieldConfig.key,
            pageSpecific: fieldConfig.pageSpecific,
            fields: fieldArray,
            orientation: fieldConfig.orientation,
            isDeleted: false,
          });
        });
        update.push({
          ...doc._doc,
          fieldsConfiguration: fieldConfigArray,
        });
      } else {
        update.push(doc);
      }
    });
  }

  if (project && project.projectConfiguration) {
    await projectRepo.updateProject(
      {
        _id: project.id,
      },
      {
        $set: { projectConfiguration: update },
      }
    );
  }

  // write filedata into folder.
  const filePath = `${config.FILE_PATH}/${projectId}/${docId}`;

  console.log('filePath', filePath);

  if (!existsSync(filePath)) {
    fs.mkdirSync(filePath, {
      recursive: true,
    });
  }
  await writeFile(
    path.join(filePath, `${fileName}`),
    JSON.stringify(fileData),
    'utf-8'
  );

  return {
    error: false,
    message: 'Accepted Successfully',
    update,
  };
};

export const serveDropdownValues = async (
  projectId: string,
  docType: string
) => {
  const project = await projectRepo.getProject({ _id: projectId });
  if (!project) {
    logger.error('Project not found.');
    throw new AppError(
      'Not Found',
      `Project Not Found, invalid projectId: ${projectId}`,
      httpStatus.NOT_FOUND
    );
  }

  let docId = '';

  project?.projectConfiguration.forEach((projectConfig) => {
    if (projectConfig.docType === docType) {
      docId = projectConfig._id.toString();
    }
  });

  if (!docId.length) {
    logger.error('Invalid Doctype request');
    throw new AppError(
      'Not Found',
      'Doctype not found in the given project',
      httpStatus.NOT_FOUND
    );
  }

  const filePath = `${config.FILE_PATH}/${projectId}/${docId}`;
  let fileData = null;
  let fileName = '';

  if (fs.existsSync(filePath)) {
    const files = await readdir(filePath);

    if (files.length) {
      fileName = files[0];
      fileData = await readFile(`${filePath}/${files[0]}`, 'utf8');
    }
  }
  return {
    fileName,
    content: fileData ? JSON.parse(fileData) : null,
  };
};

export const uploadNonDependencyDropdownService = async (
  projectId: string | undefined | null,
  docType: string,
  fieldKey: string,
  fieldName: string,
  dropdownValues: string[],
  projectDocumentTypeId: string | undefined | null
) => {
  const sanitizedValues = Array.isArray(dropdownValues)
    ? Array.from(
      new Set(
        dropdownValues
          .map((v) => (typeof v === 'string' ? v.trim() : ''))
          .filter((v) => v.length > 0)
      )
    )
    : [];
  if (!sanitizedValues.length) {
    throw new AppError(
      'Bad request',
      'dropdownValues must contain at least one non-empty string',
      httpStatus.BAD_REQUEST
    );
  }

  // Determine if we're updating a project configuration or just a document type
  const isProjectContext = !!projectId && !!projectDocumentTypeId;

  let targetField: any;
  let dropdownRecord: any;

  if (isProjectContext) {
    // Update project configuration context
    const project = await projectRepo.getProject({ _id: projectId });
    if (!project) {
      throw new AppError(
        'Not Found',
        `Project Not Found, invalid projectId: ${projectId}`,
        httpStatus.NOT_FOUND
      );
    }

    const docTypeConfig = project.projectConfiguration?.find(
      (d: any) => d?.docType === docType && d?.isDeleted === false
    );
    if (!docTypeConfig) {
      throw new AppError(
        'Bad request',
        `docType "${docType}" not found in project configuration`,
        httpStatus.BAD_REQUEST
      );
    }

    targetField = docTypeConfig.fieldsConfiguration
      ?.flatMap((fc: any) => fc?.fields || [])
      .find((f: any) => f?.key === fieldKey && f?.isDeleted === false);

    if (!targetField) {
      throw new AppError(
        'Bad request',
        `field with key "${fieldKey}" not found in docType "${docType}"`,
        httpStatus.BAD_REQUEST
      );
    }

    // Insert into NonDependencyDropdown collection for project
    try {
      const valueObject = sanitizedValues.reduce((acc: Record<string, string>, val: string) => {
        acc[val] = val;
        return acc;
      }, {});

      const pathObject = { [fieldKey]: fieldName };

      const dropdownData = {
        projectFieldsIds: [targetField._id?.toString()],
        path: pathObject,
        value: valueObject,
        projectId,
        projectDocumentTypeId,
      };

      console.log('📝 Inserting Non-Dependency Dropdown (Project Context):', JSON.stringify(dropdownData, null, 2));

      dropdownRecord = await projectRepo.uploadNonDependencyDropdownFields(dropdownData);

      console.log('✅ Dropdown inserted successfully:', dropdownRecord);
    } catch (e) {
      console.error('❌ Failed to insert dropdown record:', e);
      const msg = e instanceof Error ? e.message : 'unknown error';
      throw new AppError('Bad request', `Failed to insert dropdown record: ${msg}`, httpStatus.BAD_REQUEST);
    }
    // Update project configuration with dropdown values
    try {
      await projectRepo.updateProject(
        { _id: projectId },
        {
          $set: {
            'projectConfiguration.$[pc].fieldsConfiguration.$[fc].fields.$[f].value': sanitizedValues,
          },
        },
        {
          arrayFilters: [
            { 'pc.docType': docType },
            { 'fc.isDeleted': false },
            { 'f.key': fieldKey },
          ],
        }
      );
      console.log('✅ Project configuration updated successfully');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'unknown error';
      throw new AppError('Bad request', `Failed to update project values: ${msg}`, httpStatus.BAD_REQUEST);
    }
  }

  // Always update the supported_documenttypes collection with dropdown values
  try {
    console.log(`📝 Updating supported_documenttypes collection`);
    console.log(`   - docType: ${docType}`);
    console.log(`   - fieldKey: ${fieldKey}`);
    console.log(`   - fieldName: ${fieldName}`);
    console.log(`   - values:`, sanitizedValues);

    // First, verify the document type exists
    const documentType = await documentTypeRepo.getDocumentType({ docType, isDeleted: false });

    if (!documentType) {
      console.warn(`⚠️ Document type "${docType}" not found in supported_documenttypes collection`);
      console.warn(`   This is expected if you're working with a project-specific document type`);
    } else {
      console.log(`✅ Found document type "${docType}"`);

      // Check if the field exists in the document type
      const fieldExists = documentType.fieldsConfiguration
        ?.flatMap((fc: any) => fc?.fields || [])
        .some((f: any) => f?.key === fieldKey && f?.isDeleted === false);

      if (!fieldExists) {
        console.warn(`⚠️ Field "${fieldKey}" not found in document type "${docType}"`);
      } else {
        console.log(`✅ Field "${fieldKey}" exists in document type`);
      }
    }

    const updateResult = await documentTypeRepo.updateDocumentType(
      { docType, isDeleted: false },
      {
        $set: {
          'fieldsConfiguration.$[fc].fields.$[f].value': sanitizedValues,
        },
      },
      {
        arrayFilters: [
          { 'fc.isDeleted': false },
          { 'f.key': fieldKey, 'f.isDeleted': false },
        ],
      }
    );

    console.log('✅ Update result:', updateResult);
    console.log(`   - Matched: ${updateResult.matchedCount}`);
    console.log(`   - Modified: ${updateResult.modifiedCount}`);

    if (updateResult.matchedCount === 0) {
      console.warn(`⚠️ No document matched for docType: ${docType}`);
    } else if (updateResult.modifiedCount === 0) {
      console.warn(`⚠️ Document matched but not modified (value might already be the same)`);
    } else {
      console.log('✅ supported_documenttypes collection updated successfully');

      // Sync changes to all projects using this document type
      if (documentType && documentType._id) {
        console.log(`🔄 Syncing changes to projects using document type: ${docType}`);
        try {
          // Get the updated document type and sync to projects
          const updatedDocType = await documentTypeRepo.getDocumentType({
            docType,
            isDeleted: false
          });
          if (updatedDocType) {
            await syncDocumentTypeToProjects(
              updatedDocType._id.toString(),
              updatedDocType
            );
            console.log('✅ Successfully synced changes to projects');
          }
        } catch (syncError) {
          console.error('⚠️ Failed to sync changes to projects:', syncError);
          // Don't throw error, just log it - the main update was successful
        }
      }
    }
  } catch (e) {
    console.error('❌ Failed to update supported_documenttypes:', e);
    const msg = e instanceof Error ? e.message : 'unknown error';
    throw new AppError('Bad request', `Failed to update document type values: ${msg}`, httpStatus.BAD_REQUEST);
  }

  return {
    error: false,
    message: 'Dropdown values saved successfully',
    dropdownId: dropdownRecord?.[0]?._id?.toString(),
  };
};

export const getNonDependencyDropdownValuesService = async (
  projectId: string,
  docType: string,
  fieldKey?: string
) => {
  // Validate inputs
  if (!docType) {
    throw new AppError(
      'Bad request',
      'docType is required',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  const dropdownFields: any[] = [];

  // If projectId is provided, prioritize project configuration over supported_documenttypes
  if (projectId) {
    try {
      const project = await projectRepo.getProject({ _id: projectId });

      if (project) {
        // Find the document type configuration in the project
        const projectDocumentTypeConfig = project.projectConfiguration?.find(
          (config: any) => config.docType === docType && config.isDeleted === false
        );

        if (projectDocumentTypeConfig && projectDocumentTypeConfig.fieldsConfiguration) {
          console.log('📋 Found project configuration for docType:', docType);

          projectDocumentTypeConfig.fieldsConfiguration.forEach((fieldConfig: IFieldsConfiguration) => {
            if (fieldConfig.fields && Array.isArray(fieldConfig.fields)) {
              fieldConfig.fields.forEach((field: IFields) => {
                // Check if field is a nonDependencydropdown type
                if (field.type === 'nonDependencydropdown' && !field.isDeleted) {
                  // If fieldKey is provided, filter by it
                  if (!fieldKey || field.key === fieldKey) {
                    dropdownFields.push({
                      _id: field._id?.toString(),
                      key: field.key,
                      name: field.name,
                      type: field.type,
                      value: field.value || [], // The dropdown values are in the value array
                      fieldConfigKey: fieldConfig.key,
                      fieldConfigName: fieldConfig.name,
                    });
                  }
                }
              });
            }
          });

          // If we found fields in project configuration, return them
          if (dropdownFields.length > 0) {
            console.log('✅ Returning dropdown values from project configuration');
            return {
              error: false,
              message: 'Non-dependency dropdown values retrieved successfully',
              data: dropdownFields,
              count: dropdownFields.length,
            };
          }
        }
      }
    } catch (error) {
      console.warn('⚠️ Error fetching from project configuration, falling back to supported_documenttypes:', error);
    }
  }

  // Fallback to supported_documenttypes collection
  const documentTypeConfig = await DocumentTypeSupport.findOne({
    docType: docType,
    isDeleted: false
  });

  console.log('Document type config found in supported_documenttypes:', documentTypeConfig);

  if (!documentTypeConfig) {
    throw new AppError(
      'Not found',
      `Document type '${docType}' not found in supported document types`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  // Extract dropdown fields from fieldsConfiguration
  if (documentTypeConfig.fieldsConfiguration) {
    documentTypeConfig.fieldsConfiguration.forEach((fieldConfig: IFieldsConfiguration) => {
      if (fieldConfig.fields && Array.isArray(fieldConfig.fields)) {
        fieldConfig.fields.forEach((field: IFields) => {
          // Check if field is a nonDependencydropdown type
          if (field.type === 'nonDependencydropdown' && !field.isDeleted) {
            // If fieldKey is provided, filter by it
            if (!fieldKey || field.key === fieldKey) {
              dropdownFields.push({
                _id: field._id?.toString(),
                key: field.key,
                name: field.name,
                type: field.type,
                value: field.value || [], // The dropdown values are in the value array
                fieldConfigKey: fieldConfig.key,
                fieldConfigName: fieldConfig.name,
              });
            }
          }
        });
      }
    });
  }

  return {
    error: false,
    message: 'Non-dependency dropdown values retrieved successfully',
    data: dropdownFields,
    count: dropdownFields.length,
  };
};

export {
  getProjects,
  createProject,
  deleteProject,
  updateProject,
  getProject,
  getProjectConfiguration,
  updateProjectConfiguration,
};
