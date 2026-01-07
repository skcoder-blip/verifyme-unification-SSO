import express, { NextFunction } from 'express';
import { auth } from '../../../middleware';
import { validateReportRequest } from './report.validator';
import * as reportService from './report.service';
import { GetReportReq, GetReportRes } from './types';
import httpStatus from 'http-status';

const defineReportRoutes = (expressApp: express.Application) => {
  const reportRouter = express.Router();

  reportRouter.get(
    '/',
    auth('reports'),
    validateReportRequest,
    async (req: GetReportReq, res: GetReportRes, next: NextFunction) => {
      try {
        const {
          locals: {
            user: { userId },
          },
        } = res;

        const reports = await reportService.getProjectReports(
          req.query,
          userId
        );
        res.status(httpStatus.OK).send({
          message: 'Reports generated successfully',
          docs: reports,
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/reports', reportRouter);
};

export default defineReportRoutes;
