import { axiosPrivate } from '../../../lib/axios';
import {
  GetDocumentTypeRequestT,
  GetDocumentTypeResponseT,
} from '../types/documenttype';

const BASE_URL_DOCUMENT_TYPE = `/document-type`;

export const getDocumentType = async ({
  documentTypeId,
}: GetDocumentTypeRequestT) => {
  const response = await axiosPrivate.get<
    GetDocumentTypeRequestT,
    GetDocumentTypeResponseT
  >(`${BASE_URL_DOCUMENT_TYPE}/${documentTypeId}`);
  return response;
};
