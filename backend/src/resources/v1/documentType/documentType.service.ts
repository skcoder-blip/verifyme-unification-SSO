import {
  CreateDocumentTypeSchemaT,
  GetDocumentTypeParamsSchemaT,
  GetDocumentTypePaginated,
  DeleteDocumentTypeParamsSchemaT,
  UpdateDocumentTypeParamsSchemaT,
  UpdateDocumentTypeSchemaT,
} from './documentType.validator';
import * as documentTypeRepo from './documentType.repo';
import { AppError } from '../../../libraries/error-handling';
import httpStatus from 'http-status';
import { logger } from '../../../libraries/logger';
import { enqueueJob } from '../auditLog/helper/createJob';
import { getChanges } from './documentType.helper';
import { Project } from '../project/project.model';

const createDocumentType = async (
  data: CreateDocumentTypeSchemaT,
  userId: string
) => {
  const isDocumentExists = await documentTypeRepo.getDocumentType({
    docType: data.docType,
  });

  if (isDocumentExists) {
    throw new AppError(
      `Create Document type error`,
      `Document type ${data.docType} already exists`,
      httpStatus.NOT_FOUND,
      true
    );
  } else {
    await enqueueJob({
      actionType: 'CREATE',
      timestamp: new Date(),
      userId: userId,
      orgIds: null,
      entityType: 'Document Type',
      meta: {
        name: data.docType,
      },
    });
    return documentTypeRepo.createDocumentType(data);
  }
};

const getDocumentType = async ({
  documentTypeId,
}: GetDocumentTypeParamsSchemaT) => {
  const data = await documentTypeRepo.getDocumentType({ _id: documentTypeId });

  if (!data) {
    logger.error(`Document type ${documentTypeId} is not found`);
    throw new AppError(
      'Get document type error',
      `document type ${documentTypeId} does not exists`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  return data;
};

const getAllDocumentTypes = async () =>
  documentTypeRepo.getAllDocumentType({ isDeleted: false });

const getAllDocumentTypePaginated = async ({
  limit,
  page,
  sortBy,
  q: search,
}: GetDocumentTypePaginated) => {
  const data =
    search && search.length
      ? await documentTypeRepo.getAllDocumentTypePaginated(
        {
          isDeleted: false,
          $or: [{ docType: { $regex: search.trim(), $options: 'i' } }],
        },
        { limit, page, sortBy }
      )
      : await documentTypeRepo.getAllDocumentTypePaginated(
        {
          isDeleted: false,
        },
        { limit, page, sortBy }
      );
  return data;
};

const deleteDocumentType = async (
  { documentTypeId }: DeleteDocumentTypeParamsSchemaT,
  userId: string
) => {
  const documentExists = await documentTypeRepo.getDocumentType({
    _id: documentTypeId,
    isDeleted: false,
  });

  if (!documentExists) {
    logger.error(`document type ${documentTypeId} is not found to delete it`);
    throw new AppError(
      'document type delete error',
      `document type ${documentTypeId} does not exists`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  const data = await documentTypeRepo.updateDocumentType(
    { _id: documentTypeId },
    { $set: { isDeleted: true } }
  );

  logger.error(`document type ${documentTypeId} deleted`);

  await enqueueJob({
    actionType: 'DELETE',
    timestamp: new Date(),
    userId: userId,
    orgIds: null,
    entityType: 'Document Type',
    meta: {
      name: documentExists.docType,
    },
  });

  // Sync the deletion to all projects using this document type
  const updatedDoctype = await documentTypeRepo.getDocumentType({
    _id: documentTypeId,
  });
  if (updatedDoctype) {
    await syncDocumentTypeToProjects(documentTypeId, updatedDoctype);
  }

  return data;
};


const syncDocumentTypeToProjects = async (
  documentTypeId: string,
  updatedDoctype: any
) => {
  try {
    const projects = await Project.find({
      'projectConfiguration._id': documentTypeId,
      isDeleted: false,
    }).exec();

    if (projects.length === 0) {
      logger.info(
        `No projects found with document type ${documentTypeId} to sync`,
        { name: 'documenttype sync' }
      );
      return;
    }

    logger.info(
      `Syncing document type ${documentTypeId} to ${projects.length} projects`,
      { name: 'documenttype sync' }
    );
    const updatePromises = projects.map(async (project) => {
      const updatedProjectConfig = project.projectConfiguration.map((config) => {
        if (config._id?.toString() === documentTypeId) {
          return {
            ...config.toObject(),
            docType: updatedDoctype.docType,
            description: updatedDoctype.description,
            organization: updatedDoctype.organization,
            fieldsConfiguration: updatedDoctype.fieldsConfiguration,
            isDeleted: updatedDoctype.isDeleted,
          };
        }
        return config;
      });
      project.projectConfiguration = updatedProjectConfig as any;
      return project.save();
    });

    await Promise.all(updatePromises);

    logger.info(
      `Successfully synced document type ${documentTypeId} to ${projects.length} projects`,
      { name: 'documenttype sync' }
    );
  } catch (error) {
    logger.error(
      `Error syncing document type ${documentTypeId} to projects: ${error}`,
      { name: 'documenttype sync' }
    );
    // Don't throw error to prevent update rollback, but log it
  }
};

const updateDocumentType = async (
  { documentTypeId }: UpdateDocumentTypeParamsSchemaT,
  data: UpdateDocumentTypeSchemaT,
  userId: string
) => {
  const prevDoctype = await documentTypeRepo.getDocumentType({
    _id: documentTypeId,
  });

  const response = await documentTypeRepo.updateDocumentType(
    { _id: documentTypeId },
    { $set: data }
  );

  const { matchedCount: isMatched } = response;

  if (!isMatched) {
    logger.error(
      `Document type id ${documentTypeId}  update failed, project not found`,
      { name: 'documenttypeId support' }
    );

    throw new AppError(
      `document type error`,
      `document not found`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  logger.info(`document type support ${documentTypeId} updated successfully,`, {
    name: 'documenttype support',
  });

  const updatedDoctype = await documentTypeRepo.getDocumentType({
    _id: documentTypeId,
  });

  if (prevDoctype && updatedDoctype) {
    const changes = getChanges(prevDoctype, updatedDoctype);

    await enqueueJob({
      actionType: 'UPDATE',
      timestamp: new Date(),
      userId: userId,
      orgIds: null,
      entityType: 'Document Type',
      meta: {
        name: prevDoctype.docType,
        fieldsConfiguration: prevDoctype.fieldsConfiguration,
        changes,
      },
    });

    // Sync changes to all projects using this document type
    await syncDocumentTypeToProjects(documentTypeId, updatedDoctype);
  }

  return response;
};

export {
  createDocumentType,
  getDocumentType,
  getAllDocumentTypes,
  getAllDocumentTypePaginated,
  deleteDocumentType,
  updateDocumentType,
  syncDocumentTypeToProjects,
};
