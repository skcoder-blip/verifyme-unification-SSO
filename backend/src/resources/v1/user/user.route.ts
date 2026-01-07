import express, { NextFunction } from 'express';
import {
  validateCreateUser,
  validateDeleteUser,
  validateGetUsers,
  validateResetPassword,
  validateRestoreUser,
  validateUpdateUser,
} from './user.validator';
import {
  CreateUserReq,
  CreateUserRes,
  DeleteUserReq,
  DeleteUserRes,
  GetUserReq,
  GetUserRes,
  RestoreUserReq,
  RestoreUserRes,
  UpdateUserReq,
  UpdateUserRes,
} from './types';
import * as userService from './user.service';
import httpStatus from 'http-status';
import { auth } from '../../../middleware';
import { logger } from '../../../libraries/logger';
import { AppError } from '../../../libraries/error-handling';

const defineUserRoutes = (expressApp: express.Application) => {
  const userRouter = express.Router();

  userRouter.get(
    '/getAll',
    auth('getUsers'),
    validateGetUsers,
    async (req: GetUserReq, res: GetUserRes, next: NextFunction) => {
      try {
        const {
          locals: {
            user: { role, userId },
          },
        } = res;
        const data = await userService.getUsers(req.query, role);

        if (!data) {
          logger.warning(
            `user: ${userId} tried to access get all users with no privileges`,
            {
              name: 'User',
            }
          );
          throw new AppError(
            'forbidden',
            'Forbidden',
            httpStatus.FORBIDDEN,
            true
          );
        }
        res.status(httpStatus.OK).send(data);
      } catch (error) {
        next(error);
      }
    }
  );

  userRouter.post(
    '/create',
    auth('createUser'),
    validateCreateUser,
    async (req: CreateUserReq, res: CreateUserRes, next: NextFunction) => {
      try {
        const {
          locals: { user },
        } = res;

        await userService.createUser(req.body, user);

        res.status(201).send({
          statusCode: 201,
          message: 'User created',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  userRouter.put(
    '/update/:userId',
    auth('updateUser'),
    validateUpdateUser,
    async (req: UpdateUserReq, res: UpdateUserRes, next: NextFunction) => {
      try {
        const { userId } = req.params;
        const {
          locals: { user },
        } = res;
        await userService.updateUser(req.body, userId, user);
        res.status(202).send({
          message: 'User updated successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  userRouter.delete(
    '/delete/:userId/:orgId',
    auth('deleteUser'),
    validateDeleteUser,
    async (req: DeleteUserReq, res: DeleteUserRes, next: NextFunction) => {
      try {
        const { userId, orgId } = req.params;
        const {
          locals: { user },
        } = res;
        await userService.deleteUser(userId, orgId, user);
        res.status(200).send({
          message: 'User deleted successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  userRouter.post(
    '/reset-password',
    auth('resetPassword'),
    validateResetPassword,
    async (req, res, next: NextFunction) => {
      try {
        const { _id, orgId } = req.query;

        const {
          locals: { user },
        } = res;

        await userService.resetUserPassword({ _id, user, orgId });

        res.status(httpStatus.OK).send({
          statusCode: httpStatus.OK,
          message: 'Email sent for reset password request',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  userRouter.put(
    '/restore-user/:userId',
    auth('restoreUser'),
    validateRestoreUser,
    validateUpdateUser,
    async (req: RestoreUserReq, res: RestoreUserRes, next: NextFunction) => {
      try {
        const { userId } = req.params;

        const {
          locals: { user },
        } = res;

        await userService.restoreUser(userId, req.body, user);

        res.status(200).send({
          message: 'User restored successfully',
        });
      } catch (error) {
        next(error);
      }
    }
  );

  expressApp.use('/verifyme-api/v1/users', userRouter);
};

export default defineUserRoutes;
