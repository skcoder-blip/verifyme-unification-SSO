import { axiosPrivate } from '../../../lib/axios';
import { IFileDetails } from '../../../store/Slice/reviewDocumentDetailsSlice';

const BASE_URL = '/review';

export const getCommentsoffile = async (fileId: string) => {
  return await axiosPrivate.get(`${BASE_URL}/viewComments/${fileId}`);
};

export const addCommentsOffile = async ({
  fileId,
  comments,
}: {
  fileId: string;
  comments: string;
}) => {
  return await axiosPrivate.post(`${BASE_URL}/addComments/${fileId}`, {
    comments: comments,
  });
};

export const getFile = async (fileId: string) => {
  return await axiosPrivate.get(`${BASE_URL}/${fileId}`);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateFile = async (fileId: string, fileData: any) => {
  return await axiosPrivate.put(`${BASE_URL}/update-file/${fileId}`, fileData);
};

export const autosave = async ({
  fileId,
  fileData,
}: {
  fileId: string;
  fileData: IFileDetails;
}) => {
  return await axiosPrivate.put(
    `${BASE_URL}/autosave-file/${fileId}`,
    fileData
  );
};

export const updateFileStatus = async (
  fileId: string,
  projectId: string,
  consumedStatus: boolean
) => {
  return await axiosPrivate.put(`files/update-status/${fileId}/${projectId}`, {
    consumedStatus,
  });
};

export const getFileActive = async (projectId: string, fileId: string) => {
  return await axiosPrivate.get(
    `${BASE_URL}/${projectId}/accessValidator/${fileId}`
  );
};

export const getFileHistoryList = async (projectId: string, fileId: string) => {
  return await axiosPrivate.get(
    `${BASE_URL}/${projectId}/file-activity-history/${fileId}`
  );
};

export const postFileInactivity = async ({
  projectId,
  actionType,
  fileId,
  data,
}: {
  projectId: string;
  actionType: string;
  fileId: string;
  data: {
    status: string;
    qcStartedTime: string;
    qcCompletedTime: string;
  };
}) => {
  return await axiosPrivate.post(
    `${BASE_URL}/${projectId}/${actionType}/${fileId}`,
    data
  );
};
