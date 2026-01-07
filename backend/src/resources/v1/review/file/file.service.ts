/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from 'mongoose';
import { AccessTokenPayload } from '../../user/types';
import * as projectService from '../../project/project.service';
import { AppError } from '../../../../libraries/error-handling';
import {
  FileStatusT,
  GetFilesParamsSchemaT,
  GetCompletedFilesParamsSchemaT,
  GetReviewFilesParamsSchemaT,
} from '../types';

import httpStatus from 'http-status';
import { IFileDoc } from './file.model';
import * as redis from '../../../../helpers/redis';
import { ROLES } from '../../common';
import { Attributes } from './types';
import { getProject, getProjectById } from '../../project/project.repo';
import * as fileRepo from './file.repo';
import * as pageRepo from '../page/page.repo';
import * as fieldRepo from '../fields/fields.repo';
import { logger } from '../../../../libraries/logger';
import { isValidDate } from '../../common/helper';

const viewFileFromQueue = async (
  { statusQueue, projectId }: GetFilesParamsSchemaT,
  user: AccessTokenPayload
) => {
  let files: IFileDoc[] | null = [];

  const getUserAssignedAnyOtherFile = await redis.getKeyandValue('viewing_*');

  const filterKeyandValue = getUserAssignedAnyOtherFile.filter(
    (pair) => pair.value === user._id?.toString()
  )[0];

  if (
    filterKeyandValue &&
    filterKeyandValue.value?.split('_')[2] === projectId
  ) {
    redis.setExpire(`${filterKeyandValue.key}`);
    return {
      message: 'File retrived',
      fileId: filterKeyandValue.key.split('_')[3],
    };
  }

  if (user.role !== ROLES.QC_ANALYST) {
    files = await fileRepo.queryFile(
      {
        status: statusQueue,
        projectId,
        isDeleted: false,
      },
      {
        selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
        sortBy: { createdAt: 'ascending' },
      }
    );
  } else {
    if (statusQueue !== 'pending') {
      throw new AppError(
        'get files for analyst',
        `analyst cannot access ${statusQueue} files`,
        httpStatus.FORBIDDEN
      );
    }

    const data = await matchFilesByMetadataAssignment(
      projectId,
      user.userId,
      statusQueue
    );

    files = data.files;
  }

  if (files === null || !files.length) {
    return {
      message: 'No Documents found',
      file: null,
    };
  }

  //Check Whether the file is not assigned and return the file ID
  let nextFileId = null;

  for (const file of files) {
    const isFileBeingViewed = await redis.getCache(
      `viewing_doc_${projectId}_${file._id}`
    );

    if (!isFileBeingViewed) {
      nextFileId = file._id;
      break;
    }
  }

  if (nextFileId === null) {
    return {
      message: 'No Documents found',
      fileId: null,
    };
  }

  // const file = await fileRepo.queryFile({ _id: nextFileId });

  redis.setCache(`viewing_doc_${projectId}_${nextFileId}`, user.userId.toString());
  redis.setExpire(`viewing_doc_${projectId}_${nextFileId}`);

  return {
    message: 'File retrived',
    fileId: nextFileId,
  };
};

const getCompletedFiles = async (
  {
    projectId,
    isConsumed,
    limit,
    page,
    sortBy,
    q: search,
    startDate,
    endDate,
  }: GetCompletedFilesParamsSchemaT,
  user: AccessTokenPayload
) => {
  let sort = {};
  if (sortBy) {
    const order = sortBy.includes('-') ? -1 : 1;
    sort = { [sortBy.replace('-', '')]: order };
  }

  let query: Record<string, unknown> = {
    isDeleted: false,
    status: 'completed',
    projectId: projectId,
  };

  if (startDate && endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      logger.error('Invalid date format');
      throw new AppError(
        'Bad Request',
        'Invalid date format',
        httpStatus.BAD_REQUEST
      );
    }
    query = {
      ...query,
      completedAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };
  }

  if (isConsumed !== undefined && isConsumed == 'yes') {
    query = {
      ...query,
      isConsumed: true,
    };
  }
  if (isConsumed !== undefined && isConsumed == 'no') {
    query = {
      ...query,
      isConsumed: false,
    };
  }

  if ([ROLES.QC_LEAD, ROLES.ORG_ADMIN].includes(user.role)) {
    const data =
      search && search.length && startDate && endDate
        ? await fileRepo.queryCompletedFile(
          {
            ...query,
            $or: [{ name: { $regex: search.trim(), $options: 'i' } }],
          },
          {
            limit,
            page,
            sort,
          }
        )
        : startDate &&
        endDate &&
        (await fileRepo.queryCompletedFile(query, {
          limit,
          page,
          sort,
        }));
    return {
      data,
    };
  }
  return null;
};

const updateFileConsumedStatus = async ({
  fileId,
  projectId,
  consumedStatus,
}: {
  fileId: string;
  projectId: string;
  consumedStatus: boolean;
}) => {
  const file = await fileRepo.queryFile({
    isDeleted: false,
    projectId: projectId,
    _id: fileId,
  });

  if (!file) {
    logger.error('File not found');
    throw new AppError('Not Found', 'File Not Found', httpStatus.NOT_FOUND);
  }

  await fileRepo.fileUpdateStatus(fileId, { isConsumed: consumedStatus });
};

const updateFileQueueStatus = async ({
  fileIds,
  projectId,
  fromStatus,
  toStatus,
  userId,
}: {
  fileIds: string[];
  projectId: string;
  fromStatus: string;
  toStatus: string;
  userId: string;
}) => {
  const isProjectExist = await getProjectById(projectId);

  if (!isProjectExist) {
    logger.error('Project not found');
    throw new AppError('Not Found', 'Project Not Found', httpStatus.NOT_FOUND);
  }

  if (!fileIds.length) {
    logger.error('FileIds are empty');
    throw new AppError(
      'File are not selected',
      'File are not selected',
      httpStatus.NO_CONTENT
    );
  }

  const fileUpdate = await fileRepo.fileUpdateQueueStatus({
    fileIds: fileIds,
    fromStatus: fromStatus,
    toStatus: toStatus,
    timeOfRequest: Date.now(),
    userId: userId,
  });

  return fileUpdate;
};

const getFileCountByMetadataAssignment = async (
  projectId: string,
  userId: string,
  status: FileStatusT
) => {
  let pendingCount = 0;

  const { isUserAssigned, metadataAssignment } =
    await projectService.checkUserAssignment(projectId, userId);

  if (!metadataAssignment?.length) {
    const fileCount = await fileRepo.countFiles({
      status: status,
      projectId: projectId,
      isDeleted: false,
    });

    return fileCount;
  }

  if (isUserAssigned) {
    const assignedMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned
    );

    const anyoneMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'anyone' }
    );

    //Get Files with assigned metadataFilter
    let assignedFiles =
      assignedMetadataFilter &&
      (await fileRepo.countFiles({
        projectId,
        status: status,
        isDeleted: false,
        $or: assignedMetadataFilter,
      }));
    let anyoneFiles =
      anyoneMetadataFilter?.length &&
      (await fileRepo.countFiles({
        projectId,
        status: status,
        isDeleted: false,
        $or: anyoneMetadataFilter,
      }));

    assignedFiles = assignedFiles ? assignedFiles : 0;
    anyoneFiles = anyoneFiles ? anyoneFiles : 0;

    const totalCount = assignedFiles + anyoneFiles;

    pendingCount = totalCount;
  } else {
    const anyoneMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'anyone' }
    );

    const othersMetadatFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'others' }
    );

    //Get Files with assigned metadataFilter
    let anyoneFiles =
      anyoneMetadataFilter?.length &&
      (await fileRepo.countFiles({
        projectId,
        status: status,
        isDeleted: false,
        $or: anyoneMetadataFilter,
      }));

    //Get Files with anyone metadataFilter
    let otherFiles =
      othersMetadatFilter?.length &&
      (await fileRepo.countFiles({
        projectId,
        status: status,
        isDeleted: false,
        $or: othersMetadatFilter,
      }));

    anyoneFiles = anyoneFiles ? anyoneFiles : 0;
    otherFiles = otherFiles ? otherFiles : 0;

    const totalCount = anyoneFiles + otherFiles;

    pendingCount = totalCount;
  }

  return pendingCount;
};

const matchFilesByMetadataAssignment = async (
  projectId: string,
  userId: string,
  status: FileStatusT,
  limit?: number
): Promise<{ totalCount: number; files: IFileDoc[] }> => {
  const { isUserAssigned, metadataAssignment } =
    await projectService.checkUserAssignment(projectId, userId);

  if (!metadataAssignment?.length) {
    const files = await fileRepo.queryFile({
      status,
      projectId,
      isDeleted: false,
    });

    return {
      totalCount: files ? files.length : 0,
      files: files ? files : [],
    };
  }

  if (isUserAssigned) {
    const assignedMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned
    );

    const anyoneMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'anyone' }
    );

    //Get Files with assigned metadataFilter
    let assignedFiles =
      assignedMetadataFilter &&
      (await fileRepo.queryFile(
        {
          status,
          projectId,
          isDeleted: false,
          $or: assignedMetadataFilter,
        },
        {
          selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
          ...(limit ? { limit } : {}),
        }
      ));
    let anyoneFiles =
      anyoneMetadataFilter?.length &&
      (await fileRepo.queryFile(
        {
          status,
          projectId,
          isDeleted: false,
          $or: anyoneMetadataFilter,
        },
        {
          selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
          ...(limit ? { limit } : {}),
        }
      ));

    assignedFiles = assignedFiles ? assignedFiles : [];
    anyoneFiles = anyoneFiles ? anyoneFiles : [];

    const totalCount = assignedFiles.length + anyoneFiles.length;

    return {
      totalCount,
      files: [...assignedFiles, ...anyoneFiles],
    };
  } else {
    const anyoneMetadataFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'anyone' }
    );

    const othersMetadatFilter = await projectService.getAssignedMetadata(
      userId,
      projectId,
      isUserAssigned,
      { allocationTypeCheck: 'others' }
    );

    //Get Files with assigned metadataFilter
    let anyoneFiles =
      anyoneMetadataFilter?.length &&
      (await fileRepo.queryFile(
        {
          status,
          projectId,
          isDeleted: false,
          $or: anyoneMetadataFilter,
        },
        {
          sortBy: { createdAt: 'ascending' },
          selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
        }
      ));

    //Get Files with anyone metadataFilter
    let otherFiles =
      othersMetadatFilter?.length &&
      (await fileRepo.queryFile(
        {
          status,
          projectId,
          isDeleted: false,
          $or: othersMetadatFilter,
        },
        {
          sortBy: { createdAt: 'ascending' },
          selectFields: ['status', '_id', 'createdAt', 'updatedAt'],
        }
      ));

    anyoneFiles = anyoneFiles ? anyoneFiles : [];
    otherFiles = otherFiles ? otherFiles : [];

    const totalCount = anyoneFiles.length + otherFiles.length;

    return {
      totalCount: totalCount,
      files: [...otherFiles, ...anyoneFiles],
    };
  }
};

const getReviewFiles = async (
  {
    projectId,
    isConsumed,
    limit,
    page,
    sortBy,
    q: search,
    startDate,
    endDate,
  }: GetReviewFilesParamsSchemaT,
  user: AccessTokenPayload
) => {
  let sort = {};
  if (sortBy) {
    const order = sortBy.includes('-') ? -1 : 1;
    sort = { [sortBy.replace('-', '')]: order };
  }

  let query: Record<string, unknown> = {
    isDeleted: false,
    status: 'mark_for_review',
    projectId: projectId,
  };

  if (startDate && endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      logger.error('Invalid date format');
      throw new AppError(
        'Bad Request',
        'Invalid date format',
        httpStatus.BAD_REQUEST
      );
    }
    query = {
      ...query,
      updatedAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };
  }

  if (isConsumed !== undefined && isConsumed == 'yes') {
    query = {
      ...query,
      isConsumed: true,
    };
  }
  if (isConsumed !== undefined && isConsumed == 'no') {
    query = {
      ...query,
      isConsumed: false,
    };
  }

  if ([ROLES.QC_LEAD].includes(user.role)) {
    const data =
      search && search.length && startDate && endDate
        ? await fileRepo.queryReviewFile(
          {
            ...query,
            $or: [{ name: { $regex: search.trim(), $options: 'i' } }],
          },
          {
            limit,
            page,
            sort,
          }
        )
        : startDate &&
        endDate &&
        (await fileRepo.queryReviewFile(query, {
          limit,
          page,
          sort,
        }));
    return {
      data,
    };
  }
  return null;
};

const getUpdateFileInactivityAction = async ({
  projectId,
  fileId,
  actionType,
  qcStartedTime,
  qcCompletedTime,
  user,
  status,
}: {
  projectId: string;
  fileId: string;
  actionType: 'regular' | 'timeout' | 'skip' | 'back';
  qcCompletedTime: Date;
  qcStartedTime: Date;
  user: AccessTokenPayload;
  status: string;
}) => {
  const getFileDetails = await fileRepo.fileGet({ fileId: fileId });

  if (getFileDetails) {
    const getFileActivityTracker = getFileDetails.activityTracker || [];
    getFileActivityTracker.push({
      activityStartTime: new Date(qcStartedTime),
      activityEndTime: new Date(qcCompletedTime),
      end_type: actionType,
      User: new Types.ObjectId(user._id),
      from_status: getFileDetails.status as string,
      to_status: status as string,
    });

    await fileRepo.fileUpdates(getFileDetails);
    await redis.deleteCache(`viewing_doc_${projectId}_${fileId}`);
    return { message: 'File Inactivity Registered' };
  }

  throw new AppError(
    `File not found`,
    `file not found`,
    httpStatus.NOT_FOUND,
    true
  );
};

const getProcessedDocuments = async (
  projectId: string,
  attributes: Attributes
) => {
  const project = await getProject({ _id: projectId });

  const dictionary: Record<string, string> = {
    comment: 'commentHistory',
    accuracy: 'accuracy',
    efficiency: 'efficiency',
    model_updated_coordinates: 'coordinates',
    qc_updated_coordinates: 'qc_updated_bbox',
    model_extracted_values: 'original_value',
  };

  if (!project) {
    throw new AppError('Not Found', 'Project Not Found', httpStatus.NOT_FOUND);
  }

  let defaultAttribute = {
    name: 1,
    projectId: 1,
    status: 1,
    priority: 1,
    completedAt: 1,
    document: 1,
    type: 1,
    key: 1,
    metadata: 1,
    pageSpecific: 1,
    'single_value.key': 1,
    'single_value.normalized_value': 1,
    'multipart_values.key': 1,
    'multipart_values.normalized_value': 1,
    'collection_values.collection_rows.rowNumber': 1,
    'collection_values.collection_rows.tableRow.key': 1,
    'collection_values.collection_rows.tableRow.normalized_value': 1,
  };

  for (const [key, val] of Object.entries(attributes)) {
    if (!Object.prototype.hasOwnProperty.call(dictionary, key)) {
      throw new AppError(
        'Bad Request',
        `Attribute ${key} doesn't exist`,
        httpStatus.BAD_REQUEST
      );
    }
    const attribute = dictionary[key];

    if (
      key === 'model_updated_coordinates' ||
      key === 'qc_updated_coordinates' ||
      key === 'model_extracted_values' ||
      key === 'efficiency'
    ) {
      if (val)
        defaultAttribute = {
          ...defaultAttribute,
          [`single_value.${attribute}`]: val,
          [`multipart_values.${attribute}`]: val,
          [`collection_values.collection_rows.tableRow.${attribute}`]: val,
        };
    } else {
      if (val) {
        defaultAttribute = {
          ...defaultAttribute,
          [`${attribute}`]: val,
        };
      }
    }
  }

  const data = await fileRepo.getProccessedFile(
    {
      status: 'completed',
      projectId: projectId,
      isDeleted: false,
      isConsumed: false,
    },
    defaultAttribute
  );

  if (data && data.length) {
    const files = [];
    for (const file of data) {
      const document = [];
      for (const doc of file.document) {
        const docId = doc._id;
        // get pages
        const fieldsArray: any[] = [];
        const collectionArray = [];
        const docPages = await pageRepo.getPagesWithDocId(docId);
        for (const page of docPages) {
          const pageId = page.id;
          // get fields
          const fields = await fieldRepo.getFieldsWithPageId(
            pageId,
            defaultAttribute
          );
          for (const field of fields) {
            if (field.type == 'single' && !Array.isArray(field.single_value)) {
              if (field.pageSpecific) {
                const keyName = field.single_value.key;
                const keyIndex = fieldsArray.findIndex(
                  (element) => element.key === keyName
                );
                let pageSpecificValues = [];

                if (keyIndex !== -1) {
                  pageSpecificValues =
                    fieldsArray[keyIndex]?.pageSpecificValues || [];

                  pageSpecificValues.push({
                    normalized_value: field.single_value.normalized_value,
                    original_value: field.single_value.original_value,
                    efficiency: field.single_value.efficiency,
                    coordinates: field.single_value.coordinates,
                    qc_updated_bbox: field.single_value.qc_updated_bbox,
                  });
                  fieldsArray[keyIndex] = {
                    ...fieldsArray[keyIndex],
                    pageSpecificValues: pageSpecificValues,
                  };
                } else {
                  pageSpecificValues.push({
                    normalized_value: field.single_value.normalized_value,
                    original_value: field.single_value.original_value,
                    efficiency: field.single_value.efficiency,
                    coordinates: field.single_value.coordinates,
                    qc_updated_bbox: field.single_value.qc_updated_bbox,
                  });
                  fieldsArray.push({
                    page_number: page.pageNumber,
                    display_order: page.display_order,
                    type: field.type,
                    key: keyName,
                    pageSpecificValues: pageSpecificValues,
                  });
                }
              } else {
                fieldsArray.push({
                  page_number: page.pageNumber,
                  display_order: page.display_order,
                  type: field.type,
                  key: field.single_value.key,
                  normalized_value: field.single_value.normalized_value,
                  original_value: field.single_value.original_value,
                  efficiency: field.single_value.efficiency,
                  coordinates: field.single_value.coordinates,
                  qc_updated_bbox: field.single_value.qc_updated_bbox,
                });
              }
            }
            if (field.type === 'multipart') {
              field.multipart_values.forEach((multipart) => {
                if (field.pageSpecific) {
                  const keyName = multipart.key;
                  const keyIndex = fieldsArray.findIndex(
                    (element) => element.key === keyName
                  );
                  let pageSpecificValues = [];

                  if (keyIndex !== -1) {
                    pageSpecificValues =
                      fieldsArray[keyIndex]?.pageSpecificValues || [];

                    pageSpecificValues.push({
                      normalized_value: multipart.normalized_value,
                      original_value: multipart.original_value,
                      efficiency: multipart.efficiency,
                      coordinates: multipart.coordinates,
                      qc_updated_bbox: multipart.qc_updated_bbox,
                    });
                    fieldsArray[keyIndex] = {
                      ...fieldsArray[keyIndex],
                      pageSpecificValues: pageSpecificValues,
                    };
                  } else {
                    pageSpecificValues.push({
                      normalized_value: multipart.normalized_value,
                      original_value: multipart.original_value,
                      efficiency: multipart.efficiency,
                      coordinates: multipart.coordinates,
                      qc_updated_bbox: multipart.qc_updated_bbox,
                    });
                    fieldsArray.push({
                      page_number: page.pageNumber,
                      display_order: page.display_order,
                      type: field.type,
                      key: keyName,
                      pageSpecificValues: pageSpecificValues,
                    });
                  }
                } else {
                  fieldsArray.push({
                    page_number: page.pageNumber,
                    display_order: page.display_order,
                    type: field.type,
                    multipart_key: field.key,
                    key: multipart.key,
                    normalized_value: multipart.normalized_value,
                    original_value: multipart.original_value,
                    efficiency: multipart.efficiency,
                    coordinates: multipart.coordinates,
                    qc_updated_bbox: multipart.qc_updated_bbox,
                  });
                }
              });
            }
            if (field.type === 'collection') {
              const collection_details: any[] = [];
              field.collection_values.collection_rows.forEach((row) => {
                collection_details.push({
                  record_number: row.rowNumber,
                  field_details: row.tableRow,
                });
              });
              collectionArray.push({
                start_page_number: page.pageNumber,
                display_order: page.display_order,
                key: field.key,
                collection_records: collection_details,
              });
            }
          }
        }
        document.push({
          docType: doc.docType,
          fields: fieldsArray,
          collections: collectionArray,
        });
      }
      files.push({
        name: file.name,
        status: file.status,
        project: file.projectId.name,
        priority: file.priority,
        completedAt: file.completedAt,
        ...(file.metadata && { metadata: file.metadata }),
        ...(file.submitted_by && { submittedBy: file.submitted_by.email }),
        ...(file.accuracy && { accuracy: file.accuracy }),
        ...(file.commentHistory && { comments: file.commentHistory }),
        document: document,
      });
    }
    // bulk update
    await fileRepo.updateProcessedDocumentsStatus(
      data,
      {
        status: 'completed',
        projectId: projectId,
        isDeleted: false,
        isConsumed: false,
      },
      true
    );
    return {
      file: files,
    };
  }

  return {
    file: [],
  };
};

const getFileForViewFromList = async ({
  projectId,
  fileId,
  userId,
}: {
  projectId: string;
  fileId: string;
  userId: string;
}) => {
  const getAllAssignedFiles = await redis.getKeyandValue('viewing_*');

  const getFile = await fileRepo.fileGet({ fileId: fileId });

  if (!getFile) {
    logger.error('File not found');
    throw new AppError('Not Found', 'File Not Found', httpStatus.NOT_FOUND);
  }

  const filterKeyandValue = getAllAssignedFiles.filter(
    (pair) => pair.key.split('_')[3] === fileId
  );

  console.log(filterKeyandValue);
  if (filterKeyandValue.length) {
    logger.error('File Already Assigned');
    return {
      message: 'The file is being viewed by someone.',
      file: null,
    };
  }


  redis.setCache(`viewing_doc_${projectId}_${fileId}`, userId);
  redis.setExpire(`viewing_doc_${projectId}_${fileId}`);

  return {
    message: 'File assigned in view mode',
    file: fileId,
  };
};

const getPendingFiles = async ({ statusQueue, projectId }: GetFilesParamsSchemaT, user: AccessTokenPayload) => {
  try {
    const data = await fileRepo.queryFile(
      {
        status: statusQueue,
        projectId: projectId,
        isDeleted: false,
      },
      {
        selectFields: ['status', '_id', 'createdAt', 'updatedAt', 'name'],
        sortBy: { createdAt: 'ascending' },
      }
    );
    return data || ["1"];
  } catch (error) {
    logger.error('Error fetching pending files:', { error });
    throw error;
  }
};

export {
  matchFilesByMetadataAssignment,
  getFileCountByMetadataAssignment,
  viewFileFromQueue,
  getCompletedFiles,
  getUpdateFileInactivityAction,
  getProcessedDocuments,
  getReviewFiles,
  updateFileConsumedStatus,
  updateFileQueueStatus,
  getFileForViewFromList,
  getPendingFiles,
};
