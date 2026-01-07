import {
  GetAllDocumentTypesRequestT,
  GetAllDocumentTypesResponseT,
  GetDocumentTypesPaginatedReqT,
  GetDocumentTypesPaginatedResT,
} from '../types';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_DOCUMENT_TYPE = `/document-type`;

export const getAllDocumentType = async () => {
  const response = await axiosPrivate.get<
    GetAllDocumentTypesRequestT,
    GetAllDocumentTypesResponseT
  >(`${BASE_URL_DOCUMENT_TYPE}`);

  return response;
};

export const getAllDocumentTypePaginated = async (
  limit: number,
  page: number,
  q?: string,
  sortBy?: string,
  created?: string
) => {
  const queryParams = [];
  limit && queryParams.push(`limit=${limit}`);
  page && queryParams.push(`page=${page}`);
  q && q.length && queryParams.push(`q=${q}`);
  created && queryParams.push(`created=${created}`);
  sortBy && queryParams.push(`sortBy=${sortBy}`);

  const query = queryParams.join('&');

  const response = await axiosPrivate.get<
    GetDocumentTypesPaginatedReqT,
    GetDocumentTypesPaginatedResT
  >(`${BASE_URL_DOCUMENT_TYPE}/all-doctype/paginated?${query}`);

  return response.docs;
};
