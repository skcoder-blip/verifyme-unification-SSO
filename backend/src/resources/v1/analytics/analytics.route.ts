import express from 'express';
import * as analyticService from './analytics.service';
import { auth } from '../../../middleware';
import { validateGetReports } from './analytics.validators';

const defineAnalyticsRoute = (expressApp: express.Application) => {
  const analyticRouter = express.Router();

  analyticRouter.post('/calculate-accuracy', async (req, res, next) => {
    try {
      await analyticService.calculateDateLevelAccuracy();
      res.status(200).send('ok');
    } catch (error) {
      next(error);
    }
  });

  analyticRouter.get(
    '/get-accuracy-reports',
    auth('getAccuracyReport'),
    validateGetReports,
    async (req, res, next) => {
      try {
        const {
          locals: { user },
        } = res;

        const {
          filesCompleted,
          file,
          doctype,
          dateLevelAccuracy,
          calculatedDate,
        } = await analyticService.getAccuracyReports(req.query, user);

        res.status(200).send({
          docs: {
            file,
            doctype,
            dateLevelAccuracy,
            filesCompleted,
            calculatedDate,
          },
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/analytics', analyticRouter);
};

export default defineAnalyticsRoute;
