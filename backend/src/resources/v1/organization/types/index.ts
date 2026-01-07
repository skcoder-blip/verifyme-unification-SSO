import { Request, Response } from 'express';
import { AccessTokenPayload } from '../../user/types';
import { GetOrgsSchemaT } from '../organization.validator';
import { PaginateResult } from '../../common/plugins/mongoose-paginate';
import { CreateApiKeySchemaT } from '../../apiKey/apikey.validator';

export type GetOrgsReq = Request<never, never, never, GetOrgsSchemaT>;
export type GetOrgsRes = Response<
  PaginateResult<Record<string, never>>,
  {
    user: AccessTokenPayload;
  }
>;


export type CreateApiKeyReq = Request<never, never, CreateApiKeySchemaT, never>;
export type CreateApiKeyRes = Response<
  {
    statusCode: number;
    message: string;
  },
  {
    user: AccessTokenPayload;
  }
>;