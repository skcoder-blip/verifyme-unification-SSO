import redisClient from '../../config/redisConfig';
import config from '../../config/config';

const getCache = async (key: string) => {
  const value = await redisClient.get(key);
  return value;
};

const clearCache = (key: string) => {
  redisClient.del(key);
};

const setCache = (key: string, value: string) => {
  redisClient.set(key, value.toString());
};

const GetMultipleCache = async (keys: string[]) => {
  const values = await redisClient.mGet(keys);
  return values;
};

const setExpire = async (key: string) => {
  redisClient.expire(key, config.REDIS_EXPIRE_TIME);
};

const deleteCache = async (key: string) => {
  redisClient.del(key);
};

const getKeyandValue = async (pattern: string) => {
  const results: { key: string; value: string | null }[] = [];

  for await (const key of redisClient.scanIterator({
    MATCH: pattern,
    COUNT: 100,
  })) {
    const value = await redisClient.get(key);
    results.push({ key, value });
  }

  return results;
};

export {
  getCache,
  clearCache,
  setCache,
  getKeyandValue,
  GetMultipleCache,
  setExpire,
  deleteCache,
};
