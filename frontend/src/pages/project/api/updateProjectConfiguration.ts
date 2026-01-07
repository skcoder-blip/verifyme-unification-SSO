import {
  UpdateProjectConfigurationReqParamsT,
  UpdateProjectConfigurationReqT,
  UpdateProjectConfigurationResT,
} from '../types';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_DOCUMENT_TYPE = `/projects`;

export const updateProjectConfiguration = async (
  { projectId, documentId }: UpdateProjectConfigurationReqParamsT,
  data: UpdateProjectConfigurationReqT
) => {
  const response = await axiosPrivate.put<
    UpdateProjectConfigurationReqT,
    UpdateProjectConfigurationResT
  >(`${BASE_URL_DOCUMENT_TYPE}/${projectId}/document/${documentId}`, data);
  return response;
};
