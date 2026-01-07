import { axiosPrivate } from '../../../lib/axios';

const BASE_URL_FILES = `/files`;

interface UpdateFileQueueStatus {
  fileIds: string[];
  fromStatus: 'pending' | 'mark_for_review' | 'parked' | 'completed';
  toStatus: 'pending' | 'mark_for_review' | 'parked' | 'completed';
}

interface UpdateFileQueueResponseT {
  message: string;
}

export const updateFileQueueStatus = async ({
  projectId,
  data,
}: {
  projectId: string;
  data: UpdateFileQueueStatus;
}) => {
  const response = await axiosPrivate.put<
    UpdateFileQueueStatus,
    UpdateFileQueueResponseT
  >(`${BASE_URL_FILES}/update-file-queue/${projectId}`, data);

  return response;
};
