import cron from 'node-cron';
import { logger } from '../logger';
import { calculateDateLevelAccuracy } from '../../resources/v1/analytics/analytics.service';

cron.schedule(
  '1 0 * * *',
  () => {
    logger.info('Running Accuracy script...');

    calculateDateLevelAccuracy()
      .then(() => {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        logger.info(`Accurary calculated for ${date.toDateString()}`);
      })
      .catch((err) => {
        logger.error('Error in calculating accuracy', err);
      });
  },
  {
    scheduled: true,
    timezone: 'Asia/Kolkata',
  }
);
