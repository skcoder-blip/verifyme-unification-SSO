import { Queue } from 'bullmq';
import { QUEUE_NAME } from '../../resources/v1/common/constant';
import { logger } from '../../libraries/logger';
import config from '../config';
export const auditLogQueue = new Queue(QUEUE_NAME.AUDIT_LOG, {
  connection: {
    host: config.REDIS_HOST,
    password: config.REDIS_PASSWORD,
    port: config.REDIS_PORT,
  },
});

const gracefullyCloseQueues = async () => {
  await auditLogQueue.close();
};

process.on('SIGTERM', async () => {
  logger.error(
    'App received SIGTERM event, try to gracefully close the queues'
  );
  await gracefullyCloseQueues();
});

process.on('SIGINT', async () => {
  logger.error('App received SIGINT event, try to gracefully close the queues');
  await gracefullyCloseQueues();
});
