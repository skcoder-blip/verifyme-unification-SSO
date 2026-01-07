import { axiosPrivate } from '../../../lib/axios';
import { MeResponseT } from '../types';

export const MeApi = async () => {
  return await axiosPrivate.get<never, MeResponseT>(`/auth/me`);
};
