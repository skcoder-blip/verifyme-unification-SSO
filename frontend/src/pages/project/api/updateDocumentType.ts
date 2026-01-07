import { axiosPrivate } from '../../../lib/axios';
import {
  UpdateDocumentTypeRequestT,
  UpdateDocumentTypeParamsT,
  UpdateDocumentTypeResponseT,
} from '../types/documenttype';

const BASE_URL_DOCUMENT_TYPE = `/document-type`;

export const updateDocumentType = async (
  { documentTypeId }: UpdateDocumentTypeParamsT,
  data: UpdateDocumentTypeRequestT
) => {
  const response = await axiosPrivate.put<
    UpdateDocumentTypeRequestT,
    UpdateDocumentTypeResponseT
  >(`${BASE_URL_DOCUMENT_TYPE}/${documentTypeId}`, data);

  return response;
};
