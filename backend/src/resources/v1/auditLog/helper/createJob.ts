import { addJobToQueue } from '../../../../config/queue/handler';
import { auditLogQueue } from '../../../../config/queue/setup';

type EnqueueJobT = {
  actionType: string;
  timestamp: Date;
  userId: string;
  orgIds: string | null | undefined;
  entityType: string;
  meta?: object;
};

export const enqueueJob = async ({
  actionType,
  timestamp,
  userId,
  orgIds,
  entityType,
  meta,
}: EnqueueJobT) => {
  const jobData = {
    actionType,
    timestamp,
    user: userId,
    organizationIds: orgIds || null,
    entityType,
    entityIds: [userId],
    meta,
  };
  return await addJobToQueue(auditLogQueue, jobData, actionType, {});
};
