import httpStatus from 'http-status';
import { AppError } from '../../../../libraries/error-handling';
import * as userRepo from '../user.repo';
import { comparePassword, hashPassword, signAccessToken } from '../user.helper';
import { logger } from '../../../../libraries/logger';
import { sendMail } from '../../../../config/mail';
import config from '../../../../config/config';
import { ROLES } from '../../common';
import { enqueueJob } from '../../auditLog/helper/createJob';

const loginUser = async (data: { email: string; password: string }) => {
  const userExists = await userRepo.loginUserByEmail(data.email);

  if (!userExists) {
    throw new AppError(
      'unauthorized',
      'invalid email or password',
      httpStatus.UNAUTHORIZED,
      true
    );
  }

  if (!userExists.isEmailVerified) {
    logger.error('user email not verified');
    throw new AppError(
      'Forbidden',
      'Email not verified. Please check your inbox.',
      httpStatus.FORBIDDEN
    );
  }

  if (
    userExists.role !== ROLES.SUPER_ADMIN &&
    userExists.role !== ROLES.ORG_ADMIN &&
    userExists.role !== ROLES.QC_LEAD &&
    userExists.role !== ROLES.QC_ANALYST
  ) {
    logger.error('Not a valid user');
    throw new AppError(
      'Fobidden',
      'Cannot login this user',
      httpStatus.FORBIDDEN,
      true
    );
  }

  const { password, isDeleted, ...user } = userExists;

  const isPasswordValid = await comparePassword(data.password, password);

  if (!isPasswordValid || isDeleted) {
    if (isDeleted) {
      logger.warning(`Deactivated user: ${user.display_name} tried to login`, {
        name: 'User',
      });
    }
    throw new AppError('unauthorized', 'invalid email or password');
  }

  const accessToken = signAccessToken({
    type: 'ACCESS_TOKEN',
    userId: user._id,
    ...user,
  });

  logger.info(`${user.display_name} has logged in`, {
    name: 'User',
  });

  await enqueueJob({
    actionType: 'OTHER',
    timestamp: new Date(),
    userId: user._id,
    orgIds: user.role !== 'superadmin' ? user.organizationIds[0]._id : '',
    entityType: 'Auth',
  });

  return {
    accessToken,
    user,
  };
};

const getMe = async (email: string) => await userRepo.getUser({ email: email });

const verifyEmail = async (email: string) => {
  const userExist = await userRepo.getUser({
    email: email,
    isDeleted: false,
  });
  if (!userExist) {
    logger.error('User doesnot exist');
    throw new AppError(
      'Not Found',
      'User not found',
      httpStatus.NOT_FOUND,
      true
    );
  }

  await enqueueJob({
    actionType: 'VERIFY EMAIL',
    timestamp: new Date(),
    userId: userExist.id,
    orgIds: userExist.organizationIds[0].id,
    entityType: 'Auth',
  });

  return await userRepo.verifyUserEmail(email);
};

const updatePassword = async (data: {
  userId: string;
  oldPassword: string;
  newPassword: string;
}) => {
  const userExists = await userRepo.getUserByIdWithPassword(data.userId);

  if (!userExists) {
    throw new AppError(
      'unauthorized',
      'invalid user Id',
      httpStatus.UNAUTHORIZED,
      true
    );
  }

  const { password, isDeleted, ...userDetails } = userExists;

  const isPasswordValid = await comparePassword(data.oldPassword, password);

  if (!isPasswordValid) {
    throw new AppError(
      'unauthorized',
      'password mismatch',
      httpStatus.UNAUTHORIZED,
      true
    );
  }

  if (isDeleted) {
    logger.warning(
      `Deactivated user: ${userExists.display_name} tried to login`,
      {
        name: 'User',
      }
    );
    throw new AppError(
      'bad request',
      'Bad Request',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  const hashedPassword = await hashPassword(data.newPassword);

  const updatedUser = await userRepo.updatePassword(data.userId, {
    $set: { forcePasswordReset: false, password: hashedPassword },
  });

  const accessToken = signAccessToken({
    type: 'ACCESS_TOKEN',
    userId: userDetails.id,
    ...userDetails,
  });

  logger.info(`${userExists.display_name} has logged in`, {
    name: 'User',
  });

  return {
    accessToken,
    user: updatedUser,
  };
};

const requestResetPassword = async (email: string) => {
  const userExist = await userRepo.getUser({ email: email, isDeleted: false });
  if (!userExist) {
    logger.error('User not found');
    throw new AppError(
      'Not found',
      `User not found with the following email ${email}`,
      httpStatus.NOT_FOUND,
      true
    );
  }

  const accessToken = signAccessToken({
    type: 'ACCESS_TOKEN',
    userId: userExist.id,
    display_name: userExist.display_name,
    email: userExist.email,
    role: userExist.role,
    isEmailVerified: false,
    organizationIds: userExist.organizationIds,
  });

  sendMail({
    to: userExist.email,
    subject: 'Forget Password - Action Required',
    html: `<div>Hi ${
      userExist.display_name[0].toUpperCase() + userExist.display_name.slice(1)
    },<br /> We received a request to reset the password for your account associated with this email address. If you did not make this request, please ignore this email.<br /><br>To reset your password, please follow these simple steps: <br>Tap on the link below to initiate the password reset process: <a href="${
      config.CLIENT_URL
    }/reset-password/${accessToken}">Reset your password</a><br /><br>
      <b>Once verified, you'll be prompted to create and confirm your new password.<br>Please note, for your security, the above link will expire in 48 hours. Be aware that the verification link will remain active for up to 48 hours. If it expires, please contact our support team to request a new link.</b> <br><br>We recommend creating a unique password that you don't use for any other online account. If you have any issues or did not request a password reset, please contact our support team for assistance.
      Reach out to us at ashik@rap.ventures.<br><br>Thank you for taking immediate action to secure your account.<br> <br> Best Regards, <br /> VerifyMe Team </div>`,
  });
};

const changePassword = async (data: {
  newPassword: string;
  userId: string;
}) => {
  const hashedPassword = await hashPassword(data.newPassword);

  await userRepo.updatePassword(data.userId, {
    $set: { forcePasswordReset: false, password: hashedPassword },
  });
  logger.info(`User with ${data.userId} password changed`);
};

export {
  loginUser,
  updatePassword,
  getMe,
  requestResetPassword,
  changePassword,
  verifyEmail,
};
