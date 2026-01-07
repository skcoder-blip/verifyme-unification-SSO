import { GetDropdownValuesReqT, GetDropdownValuesResT } from '../types/project';
import { axiosPrivate } from '../../../lib/axios';

const BASE_URL = `/projects`;

export const getDropdownValuesApi = async (data: GetDropdownValuesReqT) => {
  const response = await axiosPrivate.post<
    GetDropdownValuesReqT,
    GetDropdownValuesResT
  >(`${BASE_URL}/serve-dependencies-files`, data);
  console.log('response', response);

  return response;
};
