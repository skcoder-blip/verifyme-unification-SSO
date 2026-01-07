import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
// import storage from '../utils/storage';
import { cookies } from '../utils/cookies';

function authRequest(config: InternalAxiosRequestConfig<unknown>) {
  // const token = storage.getToken();
  const token = cookies.get('token');
  if (token) {
    config.headers!.Authorization = `Bearer ${token}`;
  }
  return config;
}

export const axiosPrivate = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
});

axiosPrivate.interceptors.request.use(authRequest);
axiosPrivate.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<AxiosError>) => {
    if (
      error.response!.data.message === 'Unauthorized' &&
      cookies.remove('token')
    ) {
      cookies.remove('token');
    }
    return Promise.reject(error);
  }
);

export const axiosPublic = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
});
