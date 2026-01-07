import express, { NextFunction } from 'express';
import { auth } from '../../../middleware';
import { GetAuditReq, GetAuditRes } from './types';
import { validateAuditLog } from './auditlog.validator';
import * as auditLogService from './auditlog.service';

const defineAuditRoutes = (expressApp: express.Application) => {
  const auditRouter = express.Router();

  auditRouter.get(
    '/all',
    auth('getAuditLogs'),
    validateAuditLog,
    async (req: GetAuditReq, res: GetAuditRes, next: NextFunction) => {
      try {
        const {
          locals: {
            user: { role },
          },
        } = res;

        const result = await auditLogService.getAuditLogs(req.query, role);

        res.status(200).send(result);
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/auditlogs', auditRouter);
};

export default defineAuditRoutes;
