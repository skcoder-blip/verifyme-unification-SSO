import express, { NextFunction } from 'express';
import * as projectService from './project.service';
import * as fileService from '../review/file/file.service';
import httpStatus from 'http-status';
import {
  CreateProjectReq,
  CreateProjectRes,
  DeleteProjectReq,
  DeleteProjectRes,
  GetProjectsRes,
  GetProjectsReq,
  UpdateProjectReq,
  UpdateProjectRes,
  GetProjectReq,
  GetProjectRes,
  GetProjectConfigurationReq,
  GetProjectConfigurationRes,
  UpdateProjectConfigurationReq,
  UpdateProjectConfigurationRes,
} from './types';
import { auth } from '../../../middleware';
import {
  validateCreateProject,
  validateDeleteProject,
  validateGetProject,
  validateGetProjectConfiguration,
  validateUpdateProjectConfiguration,
  validateGetProjects,
  validateUpdateProject,
  validateGetAvailableMetadata,
} from './project.validator';
import { AppError } from '../../../libraries/error-handling';
import * as projectMetadataService from '../review/metadata/metadata.service';
import { getPendingFiles } from '../review/file/file.service';

export default function defineProjectRoutes(expressApp: express.Application) {
  const projectRouter = express.Router();

  projectRouter.get(
    '/getfiles/:queueName/:projectId',
    auth('viewFile'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (req: any, res, next) => {
      try {
        const { projectId, queueName } = req.params;

        const data = await fileService.viewFileFromQueue(
          { statusQueue: queueName, projectId: projectId },
          res.locals.user
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/getCompletedFiles/:projectId',
    auth('viewCompletedFiles'),
    async (req, res, next) => {
      try {
        const { projectId } = req.params;

        const data = await fileService.getCompletedFiles(
          { projectId, ...req.query },
          res.locals.user
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/',
    auth('getProjects'),
    validateGetProjects,
    async (req: GetProjectsReq, res: GetProjectsRes, next: NextFunction) => {
      try {
        const data = await projectService.getProjects(
          res.locals.user,
          req.query
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/getReviewFiles/:projectId',
    auth('viewReviewFiles'),
    async (req, res, next) => {
      try {
        const { projectId } = req.params;

        const data = await fileService.getReviewFiles(
          { projectId, ...req.query },
          res.locals.user
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.post(
    '/',
    auth('createProject'),
    validateCreateProject,
    async (
      req: CreateProjectReq,
      res: CreateProjectRes,
      next: NextFunction
    ) => {
      try {
        const data = await projectService.createProject(
          res.locals.user,
          req.body
        );

        res.status(httpStatus.OK).send({
          message: `Project ${data.name} created successfully`,
          data: data,
        });
      } catch (error) {
        console.log(error);
        next(error);
      }
    }
  );

  projectRouter.delete(
    '/org/:orgId/:projectId',
    auth('deleteProject'),
    validateDeleteProject,
    async (
      req: DeleteProjectReq,
      res: DeleteProjectRes,
      next: NextFunction
    ) => {
      try {
        const { orgId, projectId } = req.params;

        const {
          locals: {
            user: { userId },
          },
        } = res;

        await projectService.deleteProject({ orgId, projectId, userId });

        res.status(httpStatus.OK).send({
          message: 'project deleted successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.put(
    '/org/:orgId/:projectId',
    auth('updateProject'),
    validateUpdateProject,
    async (
      req: UpdateProjectReq,
      res: UpdateProjectRes,
      next: NextFunction
    ) => {
      try {
        const { orgId, projectId } = req.params;

        const {
          locals: {
            user: { userId },
          },
        } = res;

        await projectService.updateProject(
          { orgId, projectId, userId },
          req.body
        );

        res.status(httpStatus.OK).send({
          message: 'project updated successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/org/:orgId/:projectId',
    auth('getProject'),
    validateGetProject,
    async (req: GetProjectReq, res: GetProjectRes, next: NextFunction) => {
      try {
        const { orgId, projectId } = req.params;

        const data = await projectService.getProject({ orgId, projectId });

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/:projectId/document/:documentId',
    auth('updateProjectConfiguration'),
    validateGetProjectConfiguration,
    async (
      req: GetProjectConfigurationReq,
      res: GetProjectConfigurationRes,
      next: NextFunction
    ) => {
      try {
        const { projectId, documentId } = req.params;

        const data = await projectService.getProjectConfiguration({
          projectId,
          documentId,
        });

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.put(
    '/:projectId/document/:documentId',
    auth('updateProjectConfiguration'),
    validateUpdateProjectConfiguration,
    async (
      req: UpdateProjectConfigurationReq,
      res: UpdateProjectConfigurationRes,
      next: NextFunction
    ) => {
      try {
        const { projectId, documentId } = req.params;
        const {
          user: { userId },
        } = res.locals;

        const data = await projectService.updateProjectConfiguration(
          { projectId, documentId },
          req.body,
          userId
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.get(
    '/metadata-available/:projectId',
    auth('getAvailableMetadata'),
    validateGetAvailableMetadata,
    async (req, res, next) => {
      try {
        const { projectId } = req.params;

        const data = await projectMetadataService.getProjectMetadata(projectId);

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.post(
    '/upload-dependencies-dropdown',
    auth('uploadDependencyValue'),
    async (req, res, next) => {
      try {
        const { projectId, docType, fileName, fileData } = req.body;

        const message = await projectService.jsonDropdownValueService(
          projectId,
          docType,
          fileName,
          fileData
        );

        res.status(201).send(message);
      } catch (error) {
        next(error);
      }
    }
  );

  projectRouter.post('/serve-dependencies-files', auth('serveDependencyFile'), async (req, res, next) => {
    try {
      const { projectId, docType } = req.body;

      const message = await projectService.serveDropdownValues(
        projectId,
        docType
      );

      res.status(201).send(message);
    } catch (error) {
      next(error);
    }
  });

  projectRouter.post('/get-non-dependencies-dropdown', auth('serveDependencyFile'), async (req, res, next) => {
    try {
      const { projectId, docType, fieldKey } = req.body;
      console.log(projectId + " " + docType + " " + fieldKey);
      if (!projectId || typeof projectId !== 'string') {
        throw new AppError('Bad request', 'projectId is required', httpStatus.BAD_REQUEST);
      }

      if (!docType || typeof docType !== 'string') {
        throw new AppError('Bad request', 'docType is required', httpStatus.BAD_REQUEST);
      }

      const data = await projectService.getNonDependencyDropdownValuesService(
        projectId,
        docType,
        fieldKey as string | undefined
      );

      res.status(httpStatus.OK).send(data);
    } catch (error) {
      next(error);
    }
  });
  projectRouter.post(
    '/upload-non-dependencies-dropdown',
    auth('uploadDependencyValue'),
    async (req, res, next) => {
      try {
        const {
          projectId,
          docType,
          fieldKey,
          fieldName,
          dropdownValues,
          projectDocumentTypeId
        } = req.body;

        if (!docType) {
          throw new AppError('Bad request', 'docType is required', httpStatus.BAD_REQUEST);
        }
        if (!fieldKey) {
          throw new AppError('Bad request', 'fieldKey is required', httpStatus.BAD_REQUEST);
        }
        if (!Array.isArray(dropdownValues) || dropdownValues.length === 0) {
          throw new AppError('Bad request', 'dropdownValues must be a non-empty array', httpStatus.BAD_REQUEST);
        }

        const message = await projectService.uploadNonDependencyDropdownService(
          projectId,
          docType,
          fieldKey,
          fieldName,
          dropdownValues,
          projectDocumentTypeId
        );

        res.status(201).send(message);
      } catch (error) {
        next(error);
      }
    }
  );
  projectRouter.get(
    '/get-pending-files/:projectId/:queueName',
    auth('viewFile'),
    async (req, res, next) => {
      try {
        const { projectId, queueName } = req.params;
        console.log("Route params:", { projectId, queueName });
        console.log("User:", res.locals.user);

        const data = await getPendingFiles({ statusQueue: queueName, projectId: projectId }, res.locals.user);
        console.log("data", data);

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        console.error("Route error:", error);
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/projects', projectRouter);
}
