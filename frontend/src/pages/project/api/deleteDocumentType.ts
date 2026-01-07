import { axiosPrivate } from '../../../lib/axios';
import {
  DeleteDocumentTypeRequestT,
  DeleteDocumentTypeResponseT,
} from '../types/documenttype';

const BASE_URL_DOCUMENT_TYPE = `/document-type`;

export const deleteDocumentType = async ({
  documentTypeId,
}: DeleteDocumentTypeRequestT) => {
  const response = await axiosPrivate.delete<
    DeleteDocumentTypeRequestT,
    DeleteDocumentTypeResponseT
  >(`${BASE_URL_DOCUMENT_TYPE}/${documentTypeId}`);
  return response;
};
