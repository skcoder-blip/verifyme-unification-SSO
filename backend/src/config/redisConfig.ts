import { createClient} from 'redis';
import config from './config';
import { logger } from '../libraries/logger';

const REDIS_HOST = config.REDIS_HOST;
const REDIS_PORT = config.REDIS_PORT || 6379;
const REDIS_PASSWORD = config.REDIS_PASSWORD;

const redisClient = createClient({
  url: `redis://${REDIS_HOST}:${REDIS_PORT}`,
  password: REDIS_PASSWORD,
});

(async () => {
  try {
    await redisClient.connect();
    logger.info('Connected to Redis');
  } catch (error) {
    logger.error('Redis connection error:', error as object);
  }
})();

export default redisClient;
