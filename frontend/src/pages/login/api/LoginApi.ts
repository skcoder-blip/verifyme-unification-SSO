import type { AxiosResponse } from 'axios';

import { axiosPublic } from '../../../lib/axios';
import type { AuthResponse } from '../types';

export type LoginCredentialsDTO = {
  email: string;
  password: string;
};

export const loginWithEmailAndPassword = (
  data: LoginCredentialsDTO
): Promise<AxiosResponse<AuthResponse>> => {
  return axiosPublic.post('/auth/login', data);
};
