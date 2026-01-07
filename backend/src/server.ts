import rTracer from 'cls-rtracer';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express'; 
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import boolParser from 'express-query-boolean';
import helmet from 'helmet';
import { Server } from 'http';
import httpStatus from 'http-status';
import mongoose from 'mongoose';
import { AddressInfo } from 'net';
import { inspect } from 'util';

import pinoHttp from 'pino-http';
import config from './config/config';
import { AppError, errorHandler } from './libraries/error-handling';
import { logger } from './libraries/logger';
// import { addRequestId } from './middleware';
import defineOrganizationRoutes from './resources/v1/organization/organization.route';
import defineProjectRoutes from './resources/v1/project/project.route';
import defineUserRoutes from './resources/v1/user/user.route';
import defineAnalyticsRoute from './resources/v1/analytics/analytics.route';
import defineAuthRoutes from './resources/v1/user/auth/auth.route';
import defineReportRoutes from './resources/v1/report/report.route';
import defineReviewRoute from './resources/v1/review/review.route';
import defineDocumentTypeRoutes from './resources/v1/documentType/documentType.route';
import defineAuditRoutes from './resources/v1/auditLog/auditlog.route';
import defineFileRoutes from './resources/v1/review/file/file.route';
import './libraries/cron/index';

let connection: Server;
// API exposes a start/stop function to allow testing control WHEN this should happen
async function startWebServer(): Promise<AddressInfo> {
  logger.configureLogger(
    {
      prettyPrint: config.PRETTY_PRINT_LOG,
      level: config.LOGGER_LEVEL,
    },
    true
  );
  const expressApp = express();
  // We still don't get the real user IP address because
  // Express doesn't trust information forwarded from a reverse proxy
  expressApp.set('trust proxy', true);
  expressApp.use(helmet());
  expressApp.use(express.urlencoded({ extended: true, limit: '50mb' }));
  expressApp.use(express.json({ limit: '50mb' }));
  expressApp.use(boolParser());
  expressApp.use(cookieParser());
  expressApp.use(rTracer.expressMiddleware());
  // expressApp.use(addRequestId);
  expressApp.use(
    cors({
      credentials: true,
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'OPTIONS', 'DELETE', 'PATCH'],
    })
  );
  expressApp.use(
    pinoHttp({
      autoLogging: true,
      depthLimit: 1,
      transport: config.PRETTY_PRINT_LOG
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              sync: true,
            },
          }
        : undefined,
    })
  );

  // routes
  defineOrganizationRoutes(expressApp);
  defineProjectRoutes(expressApp);
  defineUserRoutes(expressApp);
  defineAuthRoutes(expressApp);
  defineReportRoutes(expressApp);
  defineReviewRoute(expressApp);
  defineDocumentTypeRoutes(expressApp);
  defineAnalyticsRoute(expressApp);
  defineAuditRoutes(expressApp);
  defineFileRoutes(expressApp);

  // send back a 404 error for any unknown api request
  expressApp.use((_req, _res, next) => {
    try {
      throw new AppError(
        'not-found',
        'route not found',
        httpStatus.NOT_FOUND,
        true
      );
    } catch (error) {
      next(error);
    }
  });

  handleRouteErrors(expressApp);
  const APIAddress = await openConnection(expressApp);
  return APIAddress;
}

async function stopWebServer() {
  return new Promise<void>((resolve) => {
    if (connection !== undefined) {
      connection.close(() => {
        resolve();
      });
    }
  });
}

async function openConnection(
  expressApp: express.Application
): Promise<AddressInfo> {
  return new Promise((resolve) => {
    // Allow a dynamic port (port 0 = ephemeral) so multiple webservers can be used in multi-process testing
    const portToListenTo = config.PORT;
    const webServerPort = portToListenTo || 0;
    logger.info(`Server is about to listen to port ${webServerPort}`, {
      name: 'verifyme-backend',
    });
    connection = expressApp.listen(webServerPort, () => {
      errorHandler.listenToErrorEvents(connection);
      mongoose.set('strictQuery', true);
      mongoose
        .connect(config.DATABASE_URL, {
          autoCreate: true,
        })
        .then(() => {
          logger.info('Mongodb connected', {
            name: 'MongoDB',
          });
          resolve(connection.address() as AddressInfo);
        })
        .catch((error) => {
          errorHandler.handleError(
            new AppError(
              'startup-error',
              inspect(error),
              httpStatus.SERVICE_UNAVAILABLE,
              false
            )
          );
        });
    });
  });
}

function handleRouteErrors(expressApp: express.Application) {
  expressApp.use(
    async (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      error: any,
      req: express.Request,
      res: express.Response,
      // Express requires next function in default error handlers
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      next: express.NextFunction
    ) => {
      if (error && typeof error === 'object') {
        if (error.isTrusted === undefined || error.isTrusted === null) {
          error.isTrusted = true; // Error during a specific request is usually not fatal and should not lead to process exit
        }
      }
      // Pass all error to a centralized error handler so they get treated equally
      // errorHandler.handleError(error, res.get(commonConstant.HUSSMANN_CORRELATION_ID));

      res
        .status(error?.HTTPStatus || 500)
        .send(
          error instanceof AppError
            ? {
                error: true,
                errorType: error.name,
                statusCode: error?.HTTPStatus || 500,
                message: error.message,
              }
            : {
                error: true,
                errorType: 'internal-server-err',
                message: 'internal server error',
                statusCode: 500,
              }
        )
        .end();
    }
  );
}

export { startWebServer, stopWebServer };
