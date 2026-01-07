import { axiosPrivate } from '../../../lib/axios';

export const getAuditLogsApi = async ({
  pageNumber,
  orgIds,
  user,
  entity,
  limit,
  startDate,
  endDate,
}: {
  pageNumber: number;
  orgIds?: string | null;
  user?: string;
  entity?: string;
  limit: number;
  startDate: string;
  endDate: string;
}) => {
  const getAuditLogsURI =
    orgIds && user && entity
      ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&user=${user}&entity=${entity}&startDate=${startDate}&endDate=${endDate}`
      : orgIds && user
        ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&user=${user}&orgIds=${orgIds}&startDate=${startDate}&endDate=${endDate}`
        : orgIds && entity
          ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&entity=${entity}&startDate=${startDate}&endDate=${endDate}`
          : user && entity
            ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&user=${user}&entity=${entity}&startDate=${startDate}&endDate=${endDate}`
            : user
              ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&user=${user}&startDate=${startDate}&endDate=${endDate}`
              : entity
                ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&entity=${entity}&startDate=${startDate}&endDate=${endDate}`
                : orgIds
                  ? `/auditlogs/all?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&startDate=${startDate}&endDate=${endDate}`
                  : `/auditlogs/all?limit=${limit}&page=${pageNumber}&startDate=${startDate}&endDate=${endDate}`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await axiosPrivate.get<any, any>(getAuditLogsURI);
  return res.docs;
};
