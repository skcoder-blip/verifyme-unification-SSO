import { AppError, errorHandler } from './src/libraries/error-handling';
import { logger } from './src/libraries/logger';
import { startWebServer } from './src/server';
import auditLogWorker from './src/resources/v1/auditLog/worker/auditlog.worker';

async function start() {
  // 🦉 Array of entry point is being used to support more entry-points kinds like message queue, scheduled job,
  return Promise.all([startWebServer()]);
}

start()
  .then((startResponses) => {
    logger.info(
      `The app has started successfully at ${startResponses[0].port}`,
      {
        name: 'verifyme-backend',
      }
    );
    // register message queue workers
    auditLogWorker();
  })
  .catch((error) => {
    errorHandler.handleError(
      new AppError('startup-failure', error.message, 500, false, error)
    );
  });
