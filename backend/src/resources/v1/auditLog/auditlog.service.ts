/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status';
import { AppError } from '../../../libraries/error-handling';
import { ROLES } from '../common';
import * as auditLogRepo from './auditlog.repo';

type PropsT = {
  user?: string;
  entity?: string;
  orgIds?: string;
  startDate: string;
  endDate: string;
  limit?: string;
  page?: string;
};

export const getAuditLogs = async (query: PropsT, currentUserRole: string) => {
  const { user, entity, orgIds, startDate, endDate, limit, page } = query;

  if (currentUserRole !== ROLES.SUPER_ADMIN && !orgIds) {
    throw new AppError(
      'Bad Request',
      'Organization id is missing',
      httpStatus.BAD_REQUEST
    );
  }

  const usersArr = user ? user.split(',').map((name) => name.trim()) : null;
  const entitiesArr = entity
    ? entity.split(',').map((type) => type.trim())
    : null;
  const orgIdsArr = orgIds ? orgIds.split(',').map((org) => org.trim()) : null;

  let queryCondition: Record<string, unknown> = {
    createdAt: {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    },
  };

  if (orgIdsArr) {
    queryCondition = {
      $or: [
        { organizationIds: { $elemMatch: { $in: orgIdsArr } } },
        { organizationIds: null },
      ],
      ...queryCondition,
    };
  }

  if (entitiesArr) {
    queryCondition.entityType = { $in: entitiesArr };
  }

  const data: any = await auditLogRepo.queryAuditLogs(queryCondition, {
    limit: Number(limit),
    page: Number(page),
    sort: { createdAt: -1 },
    populate: [
      { path: 'organizationIds' },
      { path: 'user', select: 'display_name' },
    ],
  });

  if (usersArr) {
    const set = new Set(usersArr);
    const documnent = data.docs.filter((item: any) => {
      return set.has(item.user.display_name);
    });
    return {
      ...data,
      docs: documnent,
      totalDocs: documnent.length,
    };
  }
  return data;
};
