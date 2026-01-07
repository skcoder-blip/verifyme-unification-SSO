import type { AxiosResponse } from 'axios';

import { axiosPrivate } from '../../../lib/axios';
import type { AuthResponse } from '../types';

export type updatePasswordT = {
  currentPassword: string;
  newPassword: string;
};

export const updatePassword = (
  data: updatePasswordT
): Promise<AxiosResponse<AuthResponse>> => {
  return axiosPrivate.post('/auth/update-password', {
    oldPassword: data.currentPassword,
    newPassword: data.newPassword,
  });
};
