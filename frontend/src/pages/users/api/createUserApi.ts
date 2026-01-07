import { axiosPrivate } from '../../../lib/axios';

export type CreateUserT = {
  name: string;
  email?: string;
  role: string;
  orgIds: string[];
};

export const createUserApi = async (data: CreateUserT) => {
  return await axiosPrivate.post('/users/create', data);
};
