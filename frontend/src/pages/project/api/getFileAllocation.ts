import { GetFileAllocationReqT, GetFileAllocationResT } from '../types/project';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL = `/projects`;

export const getFileAllocation = async ({
  projectId,
  queuename,
}: GetFileAllocationReqT) => {
  const response = await axiosPrivate.get<
    GetFileAllocationReqT,
    GetFileAllocationResT
  >(`${BASE_URL}/getfiles/${queuename}/${projectId}`);

  return response;
};
