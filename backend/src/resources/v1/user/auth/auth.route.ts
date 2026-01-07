import express, { NextFunction } from 'express';
import {
  LoginUserReq,
  LoginUserRes,
  UpdatePasswordReq,
  UpdatePasswordRes,
} from '../types';
import * as authService from './auth.service';
import httpStatus from 'http-status';
import { auth } from '../../../../middleware';
import {
  validateForgetPassword,
  validateLoginUser,
  validateUpdatePassword,
} from './auth.validators';
import { logger } from '../../../../libraries/logger';

const defineAuthRoutes = (expressApp: express.Application) => {
  const userAuth = express.Router();
  userAuth.post(
    '/login',
    validateLoginUser,
    async (req: LoginUserReq, res: LoginUserRes, next: NextFunction) => {
      try {
        const { email, password } = req.body;
        const user = await authService.loginUser({ email, password });

        res.status(httpStatus.OK).send(user);
      } catch (error) {
        next(error);
      }
    }
  );

  userAuth.get('/me', auth('me'), async (req, res, next) => {
    try {
      const {
        locals: { user },
      } = res;
      const myDetails = await authService.getMe(user.email);
      res.status(200).send(myDetails);
    } catch (error) {
      next(error);
    }
  });

  userAuth.put('/verify-email', auth('verifyEmail'), async (req, res, next) => {
    try {
      const {
        locals: { user },
      } = res;
      const userData = await authService.verifyEmail(user.email);
      logger.info(`${user.email} is verified`);
      res.status(200).send({
        message: `Email: ${user.email} is verified`,
        userData,
      });
    } catch (error) {
      next(error);
    }
  });

  userAuth.post(
    `/update-password`,
    auth('updatePassword'),
    validateUpdatePassword,
    async (
      req: UpdatePasswordReq,
      res: UpdatePasswordRes,
      next: NextFunction
    ) => {
      try {
        const { user } = res.locals;

        const { oldPassword, newPassword } = req.body;
        const updatedUser = await authService.updatePassword({
          userId: user.userId,
          oldPassword,
          newPassword,
        });
        res.status(httpStatus.OK).send(updatedUser);
      } catch (error) {
        next(error);
      }
    }
  );

  userAuth.post(
    '/forget-password',
    validateForgetPassword,
    async (req, res, next) => {
      try {
        const { email } = req.body;
        await authService.requestResetPassword(email);
        res.status(httpStatus.OK).send({
          message: 'Email sent',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  userAuth.put(
    '/change-password',
    auth('changePassword'),
    async (req, res, next) => {
      try {
        const { newPassword, userId } = req.body;

        await authService.changePassword({ newPassword, userId });

        res.status(200).send({
          message: 'Password changed successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/auth', userAuth);
};

export default defineAuthRoutes;
