import { Request, Response } from 'express';
import { IUserDoc, Role } from '../user.model';
import {
  CreateUserSchemaT,
  DeleteUserSchemaParamsT,
  GetUsersSchemaT,
  UpdateUserSchemaParamsT,
  UpdateUserSchemaBodyT,
  RestoreUserSchemaT,
} from '../user.validator';
import { LeanDocument, Types, PaginateResult } from 'mongoose';
import { IOrganizationDoc } from '../../organization/organization.model';
import {
  LoginUserSchemaT,
  UpdatePasswordSchemaT,
} from '../auth/auth.validators';

export type TOKEN_TYPE = 'RESET_PASSWORD' | 'ACCESS_TOKEN';

export interface AccessTokenPayload {
  type: TOKEN_TYPE;
  userId: string;
  email: string;
  display_name: string;
  isEmailVerified?: boolean;
  organizationIds: LeanDocument<IOrganizationDoc>[] | string[];
  lastAccessedAt?: Date;
  role: string;
  _id?:string;
}

export type CreateUserReq = Request<never, never, CreateUserSchemaT, never>;
export type CreateUserRes = Response<
  {
    statusCode: number;
    message: string;
  },
  {
    user: AccessTokenPayload;
  }
>;

export type LoginUserReq = Request<never, never, LoginUserSchemaT, never>;
export type LoginUserRes = Response<{
  accessToken: string;
  user: {
    email: string;
    role: Role;
    display_name: string;
    forcePasswordReset: boolean;
    organizationIds: LeanDocument<IOrganizationDoc>[];
    lastAccessedAt: Date;
  };
}>;

export type UpdateUserReq = Request<
  UpdateUserSchemaParamsT,
  never,
  UpdateUserSchemaBodyT,
  never
>;
export type UpdateUserRes = Response<{
  message: string;
}>;

export type DeleteUserReq = Request<
  DeleteUserSchemaParamsT,
  never,
  never,
  never
>;
export type DeleteUserRes = Response<{
  message: string;
}>;

export type GetUserReq = Request<never, never, never, GetUsersSchemaT>;
export type GetUserRes = Response<
  PaginateResult<IUserDoc> | Record<string, unknown>,
  { user: AccessTokenPayload }
>;

export type UpdatePasswordReq = Request<
  never,
  never,
  UpdatePasswordSchemaT,
  never
>;
export type UpdatePasswordRes = Response<{
  accessToken: string;
  user:
    | (IUserDoc & {
        _id: Types.ObjectId;
      })
    | null;
}>;

export type RestoreUserReq = Request<
  RestoreUserSchemaT,
  never,
  UpdateUserSchemaBodyT,
  never
>;
export type RestoreUserRes = Response<{
  message: string;
}>;
