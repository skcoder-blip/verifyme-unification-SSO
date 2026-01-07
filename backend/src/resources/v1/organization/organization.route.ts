import express, { NextFunction } from 'express';
import * as OrganzationService from './organization.service';
import httpStatus from 'http-status';
import { auth } from '../../../middleware';
import { validateCreateApi } from '../apiKey/apikey.validator';
import { CreateApiKeyReq, CreateApiKeyRes } from './types';
import { createApiKeyForOrg } from '../apiKey/apikey.service';
import { logger } from '../../../libraries/logger';
import util from 'util';

export default function defineOrganizationRoutes(
  expressApp: express.Application
) {
  const organizationRouter = express.Router();

  organizationRouter.get(
    '/',
    auth('organizations'),
    async (req, res, next: NextFunction) => {
      try {
        const data = await OrganzationService.getOrganizations(req.query);
        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  organizationRouter.post(
    '/api-key',
    auth('createApikey'),
    validateCreateApi,
    async (req: CreateApiKeyReq, res: CreateApiKeyRes, next: NextFunction) => {
      try {
        const {
          locals: { user },
        } = res;

        logger.info(
          `api-key create request with data ${util.inspect(
            req.body
          )} by user - ${user.userId}`,
          {
            name: 'Apikey',
          }
        );
        await createApiKeyForOrg(req.body, user);
        logger.info(
          `api-key created with data ${util.inspect(req.body)} by user - ${
            user.userId
          }`,
          {
            name: 'Apikey',
          }
        );

        res.status(httpStatus.CREATED).send({
          statusCode: httpStatus.CREATED,
          message: 'api key created',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/organizations', organizationRouter);
}
