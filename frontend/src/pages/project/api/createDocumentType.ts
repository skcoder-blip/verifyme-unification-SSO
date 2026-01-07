import {
  CreateDocumentTypeRequestT,
  CreateDocumentTypeResponseT,
} from '../types';
import { CreateDocumentTypeRequestErrorT } from '../types/documenttype';
import { axiosPrivate } from '../../../lib/axios';
import { AxiosError } from 'axios';

const BASE_URL_DOCUMENT_TYPE = `/document-type`;

export const createDocumentType = async ({
  docType,
  description,
  fieldsConfiguration,
  ...props
}: CreateDocumentTypeRequestT) => {
  try {
    const response = await axiosPrivate.post<
      CreateDocumentTypeRequestT,
      CreateDocumentTypeResponseT
    >(`${BASE_URL_DOCUMENT_TYPE}`, {
      docType,
      description,
      fieldsConfiguration,
      ...props,
    });
    return response;
  } catch (error) {
    throw error as AxiosError<CreateDocumentTypeRequestErrorT>;
  }
};
