import { Role } from '../../users/types';

type SettingT = {
  retentionPeriod: number;
};

export interface IOrganization {
  _id: string;
  name: string;
  description: string;
  allowedOrgs: string[];
  isDeleted: boolean;
  createdAt: Date;
  settings: SettingT;
  updatedAt: Date;
}

export type userAuth = {
  email: string;
  role: Role;
  display_name: string;
  forcePasswordReset: boolean;
  organizationIds: IOrganization[];
  lastAccessedAt: Date;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  _id: string;
};

export type AuthResponse = {
  accessToken: string;
  user: userAuth;
};
