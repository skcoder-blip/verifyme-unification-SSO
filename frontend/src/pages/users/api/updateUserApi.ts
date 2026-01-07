import { axiosPrivate } from '../../../lib/axios';

export type UpdateUserData = {
  name: string;
  role: string;
  orgIds: string[];
};

export const updateUserApi = async (data: UpdateUserData, userId: string) => {
  return await axiosPrivate.put(`/users/update/${userId}`, data);
};
