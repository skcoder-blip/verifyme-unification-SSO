import { NextFunction, Request, RequestHandler, Response } from 'express';
import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import config from '../config/config';
import { ROLE_RIGHTS } from '../config/roles';
import { AppError } from '../libraries/error-handling';
// import { commonConstant } from '../resources/v1/common';
import { AccessTokenPayload } from '../resources/v1/user/types';
import { User } from '../resources/v1/user/user.model';

// export function addRequestId(req: Request, res: Response, next: NextFunction) {
//   const id =
//     req.get(commonConstant.HUSSMANN_CORRELATION_ID) || (rTracer.id() as string);
//   res.set(commonConstant.HUSSMANN_CORRELATION_ID, id);
//   next();
// }

export const auth =
  (...requiredRights: string[]): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> =>
    // eslint-disable-next-line no-async-promise-executor
    new Promise<void>(async (resolve, reject) => {
      try {
        const hasBearerHeader = Object.prototype.hasOwnProperty.call(
          req.headers,
          'authorization'
        );

        if (hasBearerHeader) {
          const authHeader = req.headers.authorization as string;
          const token = authHeader.split(' ')[1];

          const payload = jwt.verify(token, config.JWT_ACCESS_TOKEN_SECRET);
          res.locals.user = payload;
          const userId = res.locals.user.userId;
          if (userId) {
            const user = await User.findOne({
              _id: userId,
              isDeleted: false,
            });
            if (!user) {
              reject(
                new AppError(
                  'not found',
                  'User Deleted',
                  httpStatus.NOT_FOUND,
                  true
                )
              );
            }
          }
          if (requiredRights.length && payload) {
            const userRights = ROLE_RIGHTS.get(
              (payload as AccessTokenPayload).role
            );

            if (userRights && userRights.length) {
              const hasRequiredRights = requiredRights.every((requiredRight) =>
                (userRights as string[]).includes(requiredRight)
              );
              if (!hasRequiredRights) {
                reject(
                  new AppError(
                    'forbidden',
                    'Forbidden',
                    httpStatus.FORBIDDEN,
                    true
                  )
                );
              }
              resolve();
            } else {
              reject(
                new AppError(
                  'forbidden',
                  'Forbidden',
                  httpStatus.FORBIDDEN,
                  true
                )
              );
            }
          }
        } else {
          reject(
            new AppError(
              'unauthorized',
              'Unauthorized',
              httpStatus.UNAUTHORIZED,
              true
            )
          );
        }
      } catch (error) {
        reject(
          new AppError('forbidden', 'Forbidden', httpStatus.FORBIDDEN, true)
        );
      }
    })
      .then(() => next())
      .catch((err) => next(err));
