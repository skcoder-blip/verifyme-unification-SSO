import type { AxiosResponse } from 'axios';

import { axiosPrivate } from '../../../lib/axios';
import type { AuthResponse } from '../types';

export type updatePasswordT = {
  newPassword: string;
};

export const newPasswordApi = (
  data: updatePasswordT
): Promise<AxiosResponse<AuthResponse>> => {
  return axiosPrivate.put('/auth/change-password', data);
};
