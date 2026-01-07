import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_DEPENDENCY_DROPDOWN = `upload-dependencies-dropdown`;

type UploadDependencyDropdownT = {
  projectId: string;
  docType: string;
  fileName: string;
  fileData: Record<string, unknown>;
};

type UploadDependencyDropdownResT = {
  error: boolean;
  message: string;
};

export const uploadDependencyDropdownApi = async (
  data: UploadDependencyDropdownT
) => {
  
  const response = await axiosPrivate.post<
    UploadDependencyDropdownT,
    UploadDependencyDropdownResT
  >(`projects/${BASE_URL_DEPENDENCY_DROPDOWN}`, data);

  return response;
};
