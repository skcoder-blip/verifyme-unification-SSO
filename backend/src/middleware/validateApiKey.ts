import { Request, Response, NextFunction } from 'express';
import { logger } from '../libraries/logger';
import { AppError } from '../libraries/error-handling';
import httpStatus from 'http-status';
import { getProject } from '../resources/v1/project/project.repo';
import { getAPIKey } from '../resources/v1/apiKey/apiKey.repo';
import { IOrganization } from '../resources/v1/organization/organization.model';

export const validateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { projectId } = req.params;

    if (projectId) {
      if (!req.headers['x-api-key']) {
        logger.error('Header missing api-key');
        throw new AppError(
          'Forbidden',
          'Forbidden, Api Key is missing',
          httpStatus.FORBIDDEN
        );
      }

      const project = await getProject({ _id: projectId });

      if (!project) {
        logger.error(`Project not found, Invalid project Id ${projectId}`);
        throw new AppError(
          'Not Found',
          `Project not found, Invalid Project Id ${projectId}`,
          httpStatus.NOT_FOUND
        );
      }
      let isAllowedOrg = false;
      const organization: IOrganization & { _id: string } =
        project.organizationId;

      const apiKeyDetails = await getAPIKey({ key: req.headers['x-api-key'] });

      organization.allowedOrgs.forEach((orgId) => {
        if (orgId.toString() === apiKeyDetails?.organizationId?.toString()) {
          isAllowedOrg = true;
        }
      });

      if (
        !isAllowedOrg &&
        organization._id.toString() !==
          apiKeyDetails?.organizationId?.toString()
      ) {
        logger.error('Api key mismatched');
        throw new AppError(
          'Forbidden',
          'Mismatched Api Key',
          httpStatus.FORBIDDEN
        );
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};
