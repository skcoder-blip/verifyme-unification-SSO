import { AxiosError } from 'axios';
import { axiosPrivate } from '../../../lib/axios';
import {
  CreateProjectRequestT,
  CreateProjectResponseT,
  CreateProjectRequestErrorT,
  DeleteProjectRequestT,
  DeleteProjectResponseT,
  GetProjectsRequestT,
  GetProjectsResponseT,
  GetProjectRequestT,
  GetUserDetailsResponseT,
  UpdateProjectRequestT,
  GetCompletedRequestT,
  GetCompletedResponseT,
  GetReviewRequestT,
  GetReviewResponseT,
} from '../types';

import { GetProjectResponseT } from '../types/project';

const BASE_URL_PROJECTS = `/projects`;
const BASE_URL_AUTH = `/auth`;

export const getProjects = async (
  limit: number,
  page: number,
  q?: string,
  organizationId?: string,
  sortBy?: string,
  created?: string
) => {
  const queryParams = [];
  limit && queryParams.push(`limit=${limit}`);
  page && queryParams.push(`page=${page}`);
  q && q.length && queryParams.push(`q=${q}`);
  organizationId &&
    organizationId.length &&
    queryParams.push(`organizationId=${organizationId}`);
  created && queryParams.push(`created=${created}`);
  sortBy && queryParams.push(`sortBy=${sortBy}`);

  const query = queryParams.join('&');

  const response = await axiosPrivate.get<
    GetProjectsRequestT,
    GetProjectsResponseT
  >(`${BASE_URL_PROJECTS}/?${query}`);

  return response.docs;
};

export const getCompletedFiles = async (
  projectId: string,
  limit: number,
  page: number,
  q?: string,
  sortBy?: string,
  startDate?: string,
  endDate?: string,
  isConsumed?: string,
  created?: string
) => {
  const queryParams = [];
  limit && queryParams.push(`limit=${limit}`);
  page && queryParams.push(`page=${page}`);
  q && q.length && queryParams.push(`q=${q}`);
  created && queryParams.push(`created=${created}`);
  sortBy && queryParams.push(`sortBy=${sortBy}`);
  startDate && queryParams.push(`startDate=${startDate}`);
  endDate && queryParams.push(`endDate=${endDate}`);
  isConsumed && queryParams.push(`isConsumed=${isConsumed}`);

  const query = queryParams.join('&');

  const response = await axiosPrivate.get<
    GetCompletedRequestT,
    GetCompletedResponseT
  >(`${BASE_URL_PROJECTS}/getCompletedFiles/${projectId}?${query}`);

  return response.data.docs;
};

export const createProject = async ({
  name,
  description,
  organizationId,
  ...props
}: CreateProjectRequestT) => {
  try {
    const response = await axiosPrivate.post<
      CreateProjectRequestT,
      CreateProjectResponseT
    >(`${BASE_URL_PROJECTS}`, {
      name,
      description,
      organizationId,
      ...props,
    });
    return response;
  } catch (error) {
    throw error as AxiosError<CreateProjectRequestErrorT>;
  }
};

export const getReviewFiles = async (
  projectId: string,
  limit: number,
  page: number,
  q?: string,
  startDate?: string,
  endDate?: string,
  created?: string
) => {
  const queryParams = [];
  limit && queryParams.push(`limit=${limit}`);
  page && queryParams.push(`page=${page}`);
  q && q.length && queryParams.push(`q=${q}`);
  created && queryParams.push(`created=${created}`);
  startDate && queryParams.push(`startDate=${startDate}`);
  endDate && queryParams.push(`endDate=${endDate}`);

  const query = queryParams.join('&');

  const response = await axiosPrivate.get<
    GetReviewRequestT,
    GetReviewResponseT
  >(`${BASE_URL_PROJECTS}/getReviewFiles/${projectId}?${query}`);

  return response.data.docs;
};



export const getUserDetails = async () => {
  const response = await axiosPrivate.get<never, GetUserDetailsResponseT>(
    `${BASE_URL_AUTH}/me`
  );
  return response;
};

export const deleteProject = async ({
  organizationId,
  projectId,
}: DeleteProjectRequestT) => {
  const response = await axiosPrivate.delete<never, DeleteProjectResponseT>(
    `${BASE_URL_PROJECTS}/org/${organizationId}/${projectId}`
  );
  return response;
};

export const updateProject = async ({
  organizationId,
  projectId,
  data,
}: UpdateProjectRequestT) => {
  const response = await axiosPrivate.put(
    `${BASE_URL_PROJECTS}/org/${organizationId}/${projectId}`,
    data
  );

  return response;
};

export const getProject = async ({
  organizationId,
  projectId,
}: GetProjectRequestT) => {
  const response = await axiosPrivate.get<never, GetProjectResponseT>(
    `${BASE_URL_PROJECTS}/org/${organizationId}/${projectId}`
  );

  return response;
};
