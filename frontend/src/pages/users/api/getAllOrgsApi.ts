import { axiosPrivate } from '../../../lib/axios';

export const getAllOrgs = async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await axiosPrivate.get<never, any>(`/organizations`);
  return res.docs;
};
