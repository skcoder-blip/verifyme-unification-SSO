import {
  GetProjectConfigurationReqT,
  GetProjectConfigurationResT,
} from '../types';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_DOCUMENT_TYPE = `/projects`;

export const getProjectConfiguration = async ({
  projectId,
  documentId,
}: GetProjectConfigurationReqT) => {
  const response = await axiosPrivate.get<
    GetProjectConfigurationReqT,
    GetProjectConfigurationResT
  >(`${BASE_URL_DOCUMENT_TYPE}/${projectId}/document/${documentId}`);
  return response;
};
