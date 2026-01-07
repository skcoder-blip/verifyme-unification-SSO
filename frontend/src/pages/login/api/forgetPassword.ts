import type { AxiosResponse } from 'axios';

import { axiosPrivate } from '../../../lib/axios';
import type { AuthResponse } from '../types';

export const forgetPassword = (data: {
  email: string;
}): Promise<AxiosResponse<AuthResponse>> => {
  return axiosPrivate.post('/auth/forget-password', data);
};
