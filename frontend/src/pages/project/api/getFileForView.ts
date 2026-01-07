import { axiosPrivate } from '../../../lib/axios';

const BASE_URL = `/review`;

interface GetFileReqT {
  projectId: string;
  fileId: string;
}

export const getFileForView = async ({ projectId, fileId }: GetFileReqT) => {
  const response = await axiosPrivate.get(
    `${BASE_URL}/${projectId}/view-file-from-list/${fileId}`
  );

  return response;
};
