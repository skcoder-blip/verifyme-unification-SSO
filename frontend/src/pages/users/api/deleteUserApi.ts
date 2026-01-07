import { axiosPrivate } from '../../../lib/axios';

type DeleteUserResT = {
  message: string;
};

export const DeleteUser = async ({
  userId,
  orgId,
}: {
  userId: string;
  orgId: string;
}) => {
  return await axiosPrivate.delete<never, DeleteUserResT>(
    `/users/delete/${userId}/${orgId}`
  );
};
