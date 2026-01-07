import { AppConfig } from './appConfig';

const storage = {
  getToken: () => {
    return localStorage.getItem(`${AppConfig.storagePrefix}token`) as string;
  },
  setToken: (token: string) => {
    localStorage.setItem(`${AppConfig.storagePrefix}token`, token);
  },
  clearToken: () => {
    localStorage.removeItem(`${AppConfig.storagePrefix}token`);
  },
};

export default storage;
