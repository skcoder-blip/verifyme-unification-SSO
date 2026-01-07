import { Request, Response } from 'express';
import { GetAuditLogSchemaT } from '../auditlog.validator';
import { PaginateResult } from 'mongoose';
import { IAuditLogDoc } from '../auditlog.model';

export type GetAuditReq = Request<never, never, never, GetAuditLogSchemaT>;
export type GetAuditRes = Response<
  PaginateResult<IAuditLogDoc> | Record<string, unknown> | null
>;
