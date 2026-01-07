import { axiosPrivate } from '../../../lib/axios';

type ResetPasswordResetT = {
  statusCode: number;
  password: string;
  message: string;
};

export const ResetPassword = async ({
  _id,
  orgId,
}: {
  _id: string;
  orgId: string;
}) => {
  return await axiosPrivate.post<never, ResetPasswordResetT>(
    `/users/reset-password?_id=${_id}&orgId=${orgId}`
  );
};
