import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../../config/config';
import { AccessTokenPayload } from './types';
import { LENGTH, CHARACTER } from '../common/constant';

export const comparePassword = async (
  password: string,
  hashedPassword: string
) => await bcrypt.compare(password, hashedPassword);

export function signAccessToken(payload: AccessTokenPayload) {
  return jwt.sign(payload, config.JWT_ACCESS_TOKEN_SECRET, {
    // 86400 is 1 day in seconds
    expiresIn: config.JWT_ACCESS_TOKEN_EXPIRY * 86400,
  });
}

export const hashPassword = async (password: string) =>
  await bcrypt.hash(password, 8);

export const generateRandomString = () => {
  let password = '';

  for (let i = 0; i < LENGTH; i++) {
    password += CHARACTER.charAt(Math.floor(Math.random() * CHARACTER.length));
  }

  return password;
};
