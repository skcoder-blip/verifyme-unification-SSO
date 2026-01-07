import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

if (process.env.NODE_ENV === 'development') {
  dotenv.config({ path: path.join(__dirname, '../../.env') });
}

const envSchema = z.object({
  NODE_ENV: z.union([
    z.literal('production'),
    z.literal('development'),
    z.literal('test'),
  ]),
  JWT_SECRET: z.string(),
  JWT_ACCESS_TOKEN_SECRET: z.string(),
  JWT_ACCESS_TOKEN_EXPIRY: z
    .string()
    .default('30')
    .transform((str) => parseInt(str, 10)),
  PORT: z
    .string()
    .default('3000')
    .transform((str) => parseInt(str, 10)),
  LOGGER_LEVEL: z.union([
    z.literal('debug'),
    z.literal('info'),
    z.literal('warn'),
    z.literal('error'),
    z.literal('critical'),
  ]),
  PRETTY_PRINT_LOG: z
    .string()
    .transform((str) => (str === 'true' ? Boolean(str) : false)),
  LOGGER_DEST: z.string(),
  DATABASE_URL: z.string().describe('mongo db url'),
  CLIENT_URL: z.string().describe('verify me client url'),
  MAIL_PORT: z.string().describe('email port for smtp service'),
  MAIL_HOST: z.string().describe('smtp mail host'),
  EMAIL: z.string().describe('from user email'),
  PASSWORD: z.string().describe('smtp mail password'),
  SUPER_USER_EMAIL: z.string().describe('super user email'),
  SUPER_USER_PASSWORD: z.string().describe('superuser password'),
  REDIS_HOST: z.string(),
  REDIS_PORT: z
    .string()
    .default('1123')
    .transform((str) => parseInt(str, 10)),
  REDIS_PASSWORD: z.string(),
  REDIS_EXPIRE_TIME: z
    .string()
    .transform((str) => parseInt(str, 10))
    .describe('set redis key expire time'),
  FILEIMAGE_ROOTPATH: z.string(),

  PROCESSED_FILE_COUNT: z.string(),
  FILE_PATH: z.string(),
});

const envVars = envSchema.parse(process.env);

const config = {
  NODE_ENV: envVars.NODE_ENV,
  PORT: envVars.PORT,
  JWT_SECRET: envVars.JWT_SECRET,
  JWT_ACCESS_TOKEN_SECRET: envVars.JWT_ACCESS_TOKEN_SECRET,
  JWT_ACCESS_TOKEN_EXPIRY: envVars.JWT_ACCESS_TOKEN_EXPIRY,
  LOGGER_LEVEL: envVars.LOGGER_LEVEL,
  PRETTY_PRINT_LOG: envVars.PRETTY_PRINT_LOG,
  LOGGER_DEST: envVars.LOGGER_DEST,
  DATABASE_URL: envVars.DATABASE_URL,
  CLIENT_URL: envVars.CLIENT_URL,
  MAIL_PORT: envVars.MAIL_PORT,
  MAIL_HOST: envVars.MAIL_HOST,
  FROM_EMAIL: envVars.EMAIL,
  MAIL_PASS: envVars.PASSWORD,
  SUPER_USER_EMAIL: envVars.SUPER_USER_EMAIL,
  SUPER_USER_PASSWORD: envVars.SUPER_USER_PASSWORD,
  REDIS_HOST: envVars.REDIS_HOST,
  REDIS_PORT: envVars.REDIS_PORT,
  REDIS_PASSWORD: envVars.REDIS_PASSWORD,
  REDIS_EXPIRE_TIME: envVars.REDIS_EXPIRE_TIME,
  FILEIMAGE_ROOTPATH: envVars.FILEIMAGE_ROOTPATH,
  PROCESSED_FILE_COUNT: envVars.PROCESSED_FILE_COUNT,
  FILE_PATH: envVars.FILE_PATH,
};

export default config;
