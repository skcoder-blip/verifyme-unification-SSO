import { axiosPrivate } from '../../../lib/axios';

export const getAccuracyReports = async ({
  projectId,
  docType,
  startDate,
  endDate,
}: {
  projectId: string;
  docType?: string;
  startDate: string;
  endDate: string;
}) => {
  const getAccuracyReportsURI = docType
    ? `/analytics/get-accuracy-reports?projectId=${projectId}&docType=${docType}&startDate=${startDate}&endDate=${endDate}`
    : `/analytics/get-accuracy-reports?projectId=${projectId}&startDate=${startDate}&endDate=${endDate}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await axiosPrivate.get<any, any>(getAccuracyReportsURI);
  return res.docs;
};
