import { axiosPrivate } from '../../../lib/axios';

export type GetReportsT = {
  orgIds: string;
  limit?: string;
  page?: string;
  startDate?: string;
  endDate?: string;
};

export const getReportsApi = async ({
  orgIds,
  limit,
  page,
  startDate,
  endDate,
}: GetReportsT) => {
  const queryParams = [];
  limit && queryParams.push(`limit=${limit}`);
  page && queryParams.push(`page=${page}`);
  const query = queryParams.join('&');

  let getReportURI =
    orgIds && startDate && endDate && limit && page
      ? `/reports?orgIds=${orgIds}&startDate=${startDate}&endDate=${endDate}`
      : `/reports?orgIds=${orgIds}`;

  if (query.length) {
    getReportURI += `&${query}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await axiosPrivate.get<any, any>(getReportURI);
  return res.docs;
};
