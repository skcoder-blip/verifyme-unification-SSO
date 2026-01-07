import {
  GetMetadataAvailableReqT,
  GetMetadataAvailableResT,
} from '../types/project';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_DOCUMENT_TYPE = `/projects`;

export const getMetadataAvailable = async ({
  projectId,
}: GetMetadataAvailableReqT) => {
  const response = await axiosPrivate.get<
    GetMetadataAvailableReqT,
    GetMetadataAvailableResT
  >(`${BASE_URL_DOCUMENT_TYPE}/metadata-available/${projectId}`);

  return response;
};
