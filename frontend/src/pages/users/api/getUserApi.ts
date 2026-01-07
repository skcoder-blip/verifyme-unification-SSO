import { axiosPrivate } from '../../../lib/axios';

export const getUserApi = async ({
  pageNumber,
  orgIds,
  limit,
  searchQuery,
  sortBy,
  isEmailVerified,
  startDate,
  endDate,
}: {
  pageNumber: number;
  orgIds?: string | null;
  limit?: number;
  searchQuery?: string;
  sortBy?: string;
  isEmailVerified?: boolean;
  startDate?: string;
  endDate?: string;
}) => {
  let getUserURI =
    orgIds && searchQuery && sortBy && startDate && endDate
      ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&q=${searchQuery}&sort=${sortBy}&startDate=${startDate}&endDate=${endDate}`
      : orgIds && searchQuery && startDate && endDate
        ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&q=${searchQuery}&startDate=${startDate}&endDate=${endDate}`
        : orgIds && searchQuery
          ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&q=${searchQuery}`
          : orgIds && sortBy
            ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&sort=${sortBy}`
            : orgIds && startDate && endDate
              ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}&startDate=${startDate}&endDate=${endDate}`
              : orgIds
                ? `/users/getAll?limit=${limit}&page=${pageNumber}&orgIds=${orgIds}`
                : searchQuery && sortBy
                  ? `/users/getAll?limit=${limit}&page=${pageNumber}&q=${searchQuery}&sort=${sortBy}`
                  : searchQuery && startDate && endDate
                    ? `/users/getAll?limit=${limit}&page=${pageNumber}&q=${searchQuery}&startDate=${startDate}&endDate=${endDate}`
                    : startDate && endDate
                      ? `/users/getAll?limit=${limit}&page=${pageNumber}&startDate=${startDate}&endDate=${endDate}`
                      : searchQuery
                        ? `/users/getAll?limit=${limit}&page=${pageNumber}&q=${searchQuery}`
                        : sortBy
                          ? `/users/getAll?limit=${limit}&page=${pageNumber}&sort=${sortBy}`
                          : `/users/getAll?limit=${limit}&page=${pageNumber}`;

  if (isEmailVerified !== undefined) {
    getUserURI += `&isEmailVerified=${isEmailVerified}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await axiosPrivate.get<any, any>(getUserURI);
  return res.docs;
};
