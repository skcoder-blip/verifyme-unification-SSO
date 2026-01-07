import { FilterQuery } from 'mongoose';
import { AuditLog, IAuditLog } from './auditlog.model';
import { PaginateOptions } from 'mongoose';

export const queryAuditLogs = async (
  filter: FilterQuery<IAuditLog>,
  options: PaginateOptions
) =>
  typeof AuditLog.paginate === 'function'
    ? await AuditLog.paginate(filter, { ...options })
    : { results: [], page: 0, limit: 0, totalPages: 0, totalResults: 0 };

export const addAuditAction = async (data: IAuditLog) =>
  await AuditLog.create(data);
