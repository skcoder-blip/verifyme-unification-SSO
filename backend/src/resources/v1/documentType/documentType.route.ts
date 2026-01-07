import express, { NextFunction } from 'express';
import httpStatus from 'http-status';
import { auth } from '../../../middleware';
import {
  validateGetDocumentType,
  validateCreateDocumentType,
} from './documentType.validator';
import * as documentTypeService from './documentType.service';
import {
  CreateDocumentTypeReq,
  CreateDocumentTypreRes,
  DeleteDocumentTypeReq,
  DeleteDocumentTypeRes,
  GetAllDocumentTypeReq,
  GetAllDocumentTypeRes,
  GetDocumentTypeReq,
  GetDocumentTypeRes,
} from './types';

export default function defineDocumentTypeRoutes(
  expressApp: express.Application
) {
  const documentTypeRouter = express.Router();

  documentTypeRouter.get(
    '/:documentTypeId',
    auth('getDocumentType'),
    validateGetDocumentType,
    async (
      req: GetDocumentTypeReq,
      res: GetDocumentTypeRes,
      next: NextFunction
    ) => {
      try {
        const { documentTypeId } = req.params;

        const data = await documentTypeService.getDocumentType({
          documentTypeId,
        });

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  documentTypeRouter.get(
    '/',
    auth('getAllDocumentTypes'),
    async (
      req: GetAllDocumentTypeReq,
      res: GetAllDocumentTypeRes,
      next: NextFunction
    ) => {
      try {
        const data = await documentTypeService.getAllDocumentTypes();

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  documentTypeRouter.post(
    '/',
    auth('createDocumentType'),
    validateCreateDocumentType,
    async (
      req: CreateDocumentTypeReq,
      res: CreateDocumentTypreRes,
      next: NextFunction
    ) => {
      try {
        const {
          locals: {
            user: { userId },
          },
        } = res;
        const data = await documentTypeService.createDocumentType(
          req.body,
          userId
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  documentTypeRouter.delete(
    '/:documentTypeId',
    auth('deleteDocumentType'),
    async (
      req: DeleteDocumentTypeReq,
      res: DeleteDocumentTypeRes,
      next: NextFunction
    ) => {
      try {
        const { documentTypeId } = req.params;
        const {
          locals: {
            user: { userId },
          },
        } = res;
        await documentTypeService.deleteDocumentType(
          { documentTypeId },
          userId
        );

        res.status(httpStatus.OK).send({
          message: `Document type ${documentTypeId} deleted successfully`,
        });
      } catch (error) {
        next(error);
      }
    }
  );

  documentTypeRouter.get(
    '/all-doctype/paginated',
    auth('getAllDocumentTypes'),
    async (req, res, next) => {
      try {
        const data = await documentTypeService.getAllDocumentTypePaginated(
          req.query
        );

        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  documentTypeRouter.put(
    '/:documentTypeId',
    auth('updateDocumentType'),
    async (req, res, next) => {
      try {
        const { documentTypeId } = req.params;

        const {
          locals: {
            user: { userId },
          },
        } = res;

        const data = await documentTypeService.updateDocumentType(
          { documentTypeId },
          req.body,
          userId
        );

        if (!data.modifiedCount && !data.matchedCount) {
          res.status(httpStatus.EXPECTATION_FAILED).send({
            message: `Document update for record ${documentTypeId} failed`,
          });
        }

        res.status(httpStatus.OK).send({
          message: `Document ${documentTypeId} updated successfully`,
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/document-type', documentTypeRouter);
}
