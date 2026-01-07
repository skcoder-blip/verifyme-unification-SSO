import { axiosPrivate } from '../../../lib/axios';
import { MeResponseT } from '../types';
import { UpdateUserData } from './updateUserApi';

export const RestoreUserApi = async (
  userId: string,
  userDetails: UpdateUserData
) => {
  return await axiosPrivate.put<never, MeResponseT>(
    `/users/restore-user/${userId}`,
    userDetails
  );
};
