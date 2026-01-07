import httpStatus from 'http-status';
import { AppError } from '../../../libraries/error-handling';
import { logger } from '../../../libraries/logger';
import util from 'util';
import * as userRepo from './user.repo';
import * as orgRepo from '../organization/organization.repo';
import { signAccessToken } from './user.helper';
import { AccessTokenPayload } from './types';
import { ROLES } from '../common';
import { GetUsersSchemaT } from './user.validator';
import { sendMail } from '../../../config/mail';
import config from '../../../config/config';
import { enqueueJob } from '../auditLog/helper/createJob';

const hasOrgAccess = async (userId: string, orgId: string) => {
  const user = await userRepo.getUser({
    _id: userId,
    organizationIds: { $in: orgId },
  });

  if (!user) {
    logger.info(
      `org - ${util.inspect({
        orgId,
      })} doesnt exists or user - ${userId} doesnt have permission to access org`,
      {
        name: 'User',
      }
    );
    return false;
  }
  return !!user.organizationIds?.find(
    (org) => org.id === orgId && !org.isDeleted
  );
};

const createUser = async (
  data: {
    name: string;
    email: string;
    role: string;
    orgIds: string[];
  },
  user: AccessTokenPayload
) => {
  const existUser = await userRepo.getUserByEmail(data.email);

  if (existUser) {
    logger.error('user already exist');
    throw new AppError(
      'Bad Request',
      `User already exist with email ${data.email}`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  const isUserDeleted = await userRepo.getUserByEmailAndDeleted(data.email);

  if (isUserDeleted) {
    logger.info(`User with ${data.email} already exist but deleted`);
    throw new AppError(
      'Conflict Error',
      `User with ${data.email} already exist but deleted-${isUserDeleted._id}`,
      httpStatus.CONFLICT,
      true
    );
  }

  if (user.role === data.role) {
    logger.error('Cannot create user of same role');
    throw new AppError(
      'Bad Request',
      'Cannot create user of same role',
      httpStatus.BAD_REQUEST
    );
  }

  if (user.role === 'superadmin') {
    if (data.role === 'qc_lead') {
      logger.error('Super Admin cannot create QC Lead');
      throw new AppError(
        'Bad Request',
        'Super Admin cannot create QC Lead',
        httpStatus.BAD_REQUEST,
        true
      );
    }
    if (data.role === 'qc_analyst') {
      logger.error('Super admin cannot create QC Analyst');
      throw new AppError(
        'Bad Request',
        'Super Admin cannot QC Analyst',
        httpStatus.BAD_REQUEST,
        true
      );
    }
  }

  if (user.role === 'org_admin' && data.role === 'superadmin') {
    logger.error('Org admin cannot create super admin');
    throw new AppError(
      'Bad Request',
      'Org Admin cannot create super admin',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (user.role === 'qc_lead') {
    logger.error('Qc Lead cannot create user');
    throw new AppError(
      'Bad Request',
      'Qc Lead cannot create user',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (user.role === 'qc_analyst') {
    logger.error('Qc Analyst cannot create user');
    throw new AppError(
      'Bad Request',
      'Qc Analyst cannot create user',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (data.orgIds) {
    await Promise.all(
      data.orgIds.map(async (orgId) => {
        if (
          user.role !== 'superadmin' &&
          !(await hasOrgAccess(user.userId, orgId))
        ) {
          throw new AppError(
            'Bad Request',
            `user do not have access to the given organization`,
            httpStatus.BAD_REQUEST,
            true
          );
        }
        const isOrgExists = await orgRepo.getOrgById(orgId as string);

        if (!isOrgExists) {
          logger.error(
            `trying to create user where org does not exists | orgId - ${orgId} | user - ${user.userId}`,
            {
              name: 'User',
            }
          );
          throw new AppError(
            'not-found',
            'organization not found',
            httpStatus.NOT_FOUND,
            true
          );
        }
        if (isOrgExists.isDeleted) {
          logger.error(
            `trying to create user in deactivated org | orgId - ${orgId} | user - ${user.userId}`,
            {
              name: 'User',
            }
          );

          throw new AppError(
            'not-found',
            'organization not found',
            httpStatus.NOT_FOUND,
            true
          );
        }
      })
    );
  }

  const res = await userRepo.createUser(data);

  if (!res) {
    logger.error("can't create user");
    throw new AppError(
      'Bad Request',
      'Cant create user',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  const newUser = await userRepo.getUser({
    email: data.email,
    isDeleted: false,
  });

  const accessToken = signAccessToken({
    type: 'ACCESS_TOKEN',
    userId: newUser?.id,
    display_name: data.name,
    email: data.email,
    role: data.role,
    organizationIds: data.orgIds,
    isEmailVerified: false,
  });

  sendMail({
    to: data.email,
    subject: 'Welcome to verifyMe! Please verify your email',
    html: `<div>Dear ${
      data.name[0].toUpperCase() + data.name.slice(1)
    },<br /> Welcome to VerifyMe.<br>
      To get started, we need to verify your email address. This simple step ensures the security of your account and unlocks access to our suite of development tools.<br> <a href="${
        config.CLIENT_URL
      }/new-password/${accessToken}">Verify Your Email Now.</a><br><br>
      <b>Please be aware that the verification link will remain active for up to 48 hours. If it expires, please contact our support team to request a new link.</b> <br><br>
      Upon verification, you'll be prompted to set your personal password, marking the completion of your initial setup. Afterward, you'll gain immediate access to verifyme application,  your gateway to a world of development possibilities.
      <br><br>Should you have any questions or need assistance, our dedicated support team is here to help. Reach out to us at ashik@rap.ventures.<br><br>
      <br>Warmest welcome,<br />VerifyMe Team</div>`,
  });

  await enqueueJob({
    actionType: 'CREATE',
    timestamp: new Date(),
    userId: user.userId,
    orgIds: data.orgIds[0],
    entityType: 'User',
    meta: {
      userName: data.name,
      role: data.role,
      orgIds: data.orgIds,
    },
  });
};

const updateUser = async (
  data: {
    role: string;
    name: string;
    orgIds: string[];
  },
  userId: string,
  currentUser: AccessTokenPayload,
  isRestore?: boolean
) => {
  const existUser = await userRepo.getUser({
    _id: userId,
    isDeleted: isRestore ? true : false,
  });

  if (!existUser) {
    logger.error(`User not found with id ${userId}`, { name: 'User' });
    throw new AppError(
      'Bad Request',
      'User not found',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (existUser && existUser.role === 'superadmin') {
    logger.error(`User do not have privilege to update super admin`);
    throw new AppError(
      'Bad Request',
      'User do not have privilege to update super admin',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (currentUser.role === 'qc_lead') {
    logger.error('Qc Lead doesnt have the priviledge to update user');
    throw new AppError(
      'Bad Request',
      'Qc Lead dont have the priviledge to update user',
      httpStatus.BAD_REQUEST
    );
  }

  if (currentUser.role === 'qc_analyst') {
    logger.error('Qc Analyst doesnt have the priviledge to update user');
    throw new AppError(
      'Bad Request',
      'Qc Analyst dont have the priviledge to update user',
      httpStatus.BAD_REQUEST
    );
  }

  if (currentUser.role === 'org_admin' && data.role === 'org_admin') {
    logger.error('Org Admin cannot update user to Org Admin');
    throw new AppError(
      'Bad Request',
      'Org Admin cannot update user to Org Admin',
      httpStatus.BAD_REQUEST
    );
  }

  if (!data.orgIds.length) {
    logger.error('Organization cannot be empty');
    throw new AppError(
      'Bad Request',
      `${data.role} must be assign to an organization`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (data.orgIds) {
    await Promise.all(
      data.orgIds.map(async (orgId) => {
        if (
          currentUser.role === 'org_admin' &&
          !(await hasOrgAccess(currentUser.userId, orgId))
        ) {
          throw new AppError(
            'Bad Request',
            `user do not have access to the given organization`,
            httpStatus.BAD_REQUEST,
            true
          );
        }
        const isOrgExists = await orgRepo.getOrgById(orgId as string);

        if (!isOrgExists) {
          logger.error(
            `trying to update user where org does not exists | orgId - ${orgId} | user - ${currentUser.userId}`,
            {
              name: 'User',
            }
          );
          throw new AppError(
            'not-found',
            'organization not found',
            httpStatus.NOT_FOUND,
            true
          );
        }
        if (isOrgExists.isDeleted) {
          logger.error(
            `trying to create user in deactivated org | orgId - ${orgId} | user - ${currentUser.userId}`,
            {
              name: 'User',
            }
          );

          throw new AppError(
            'not-found',
            'organization not found',
            httpStatus.NOT_FOUND,
            true
          );
        }
      })
    );
  }
  await userRepo.updateUser(
    { ...data, display_name: data.name, organizationIds: data.orgIds },
    userId
  );
  const updatedUser = await userRepo.getUser({ _id: userId, isDeleted: false });

  await enqueueJob({
    actionType: 'UPDATE',
    timestamp: new Date(),
    userId: currentUser.userId,
    orgIds: data.orgIds[0],
    entityType: 'User',
    meta: {
      prevUserDetails: {
        name: existUser.display_name,
        role: existUser.role,
        orgs: existUser.organizationIds.map((org) => org.name),
      },
      updatedUserDetails: {
        name: updatedUser?.display_name || '',
        role: updatedUser?.role || '',
        orgs: updatedUser?.organizationIds.map((org) => org.name) || [],
      },
    },
  });
};

const deleteUser = async (
  userId: string,
  orgId: string,
  currentUser: AccessTokenPayload
) => {
  const existUser = await userRepo.getUser({ _id: userId, isDeleted: false });
  if (!existUser) {
    logger.error('User not found');
    throw new AppError(
      'Bad Request',
      'User not found',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (existUser && existUser.role === 'superadmin') {
    logger.error('User do not have the privileged to delete super admin');
    throw new AppError(
      'Bad Request',
      'User do not have the privileged to delete super admin',
      httpStatus.BAD_REQUEST,
      true
    );
  }
  if (currentUser.role === 'qc_lead' && existUser.role === 'org_admin') {
    logger.error('Qc Lead cannot delete org admin user');
    throw new AppError(
      'Bad Request',
      'Qc Lead cannot delete org admin user',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  if (
    currentUser.role === 'org_admin' &&
    !(await hasOrgAccess(currentUser.userId, orgId))
  ) {
    logger.error('User cannot delete user of another organization');
    throw new AppError(
      'Bad Request',
      'User cannot delete user of another organization'
    );
  }
  await userRepo.deleteUser(userId);
  await enqueueJob({
    actionType: 'DELETE',
    timestamp: new Date(),
    userId: currentUser.userId,
    orgIds: orgId,
    entityType: 'User',
    meta: {
      userId,
      orgIds: [orgId],
    },
  });
};

const getUsers = async (
  {
    limit,
    orgIds,
    page,
    sort,
    q: search,
    startDate,
    endDate,
    isEmailVerified,
  }: GetUsersSchemaT,
  currentUserRole: string
) => {
  if (currentUserRole === ROLES.SUPER_ADMIN && !orgIds) {
    if (search && search.length) {
      const data = await userRepo.queryUsers(
        {
          isDeleted: false,
          role: { $ne: 'developer' },
          $or: [
            { display_name: { $regex: search, $options: 'i' } },
            {
              email: { $regex: search, $options: 'i' },
            },
            { role: { $regex: search, $options: 'i' } },
          ],
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
    if (search && search.length && isEmailVerified !== undefined) {
      const data = await userRepo.queryUsers(
        {
          isDeleted: false,
          isEmailVerified,
          role: { $ne: 'developer' },
          $or: [
            { display_name: { $regex: search, $options: 'i' } },
            {
              email: { $regex: search, $options: 'i' },
            },
            { role: { $regex: search, $options: 'i' } },
          ],
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
    if (startDate && endDate) {
      const data = await userRepo.queryUsers(
        {
          isDeleted: false,
          isEmailVerified,
          role: { $ne: 'developer' },
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
    if (isEmailVerified !== undefined) {
      const data = await userRepo.queryUsers(
        {
          isDeleted: false,
          isEmailVerified,
          role: { $ne: 'developer' },
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
    const data = await userRepo.queryUsers(
      {
        isDeleted: false,
        role: { $ne: 'developer' },
      },
      {
        limit: Number(limit),
        page: Number(page),
        sort,
        populate: 'organizationIds',
      }
    );
    return data;
  }
  if (currentUserRole === ROLES.SUPER_ADMIN) {
    if (orgIds && orgIds.length) {
      const orgIdsArr = orgIds.split(',');
      if (search && search.length) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isDeleted: false,
            role: { $ne: 'developer' },
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (search && search.length && isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isDeleted: false,
            isEmailVerified,
            role: { $ne: 'developer' },
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (startDate && endDate) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isDeleted: false,
            isEmailVerified,
            role: { $ne: 'developer' },
            createdAt: {
              $gte: new Date(startDate),
              $lte: new Date(endDate),
            },
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isDeleted: false,
            isEmailVerified,
            role: { $ne: 'developer' },
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      const data = await userRepo.queryUsers(
        {
          organizationIds: { $elemMatch: { $in: orgIdsArr } },
          isDeleted: false,
          role: { $ne: 'developer' },
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
  }
  if (currentUserRole === ROLES.ORG_ADMIN) {
    if (orgIds && orgIds.length) {
      const orgIdsArr = orgIds.split(',');
      if (search && search.length) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
            ],
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (search && search.length && isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isEmailVerified,
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
            ],
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (startDate && endDate) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isEmailVerified,
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
            ],
            createdAt: {
              $gte: new Date(startDate),
              $lte: new Date(endDate),
            },
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isEmailVerified,
            isDeleted: false,
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
            ],
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      const data = await userRepo.queryUsers(
        {
          organizationIds: { $elemMatch: { $in: orgIdsArr } },
          isDeleted: false,
          $and: [
            { role: { $ne: 'superadmin' } },
            { role: { $ne: 'developer' } },
          ],
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
  }
  if (currentUserRole === ROLES.QC_LEAD) {
    if (orgIds && orgIds.length) {
      const orgIdsArr = orgIds.split(',');
      if (search && search.length) {
        const data = await userRepo.queryUsers(
          {
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
              { role: { $ne: 'org_admin' } },
            ],
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (search && search.length && isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            isEmailVerified,
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
              { role: { $ne: 'org_admin' } },
            ],
            $or: [
              { display_name: { $regex: search, $options: 'i' } },
              {
                email: { $regex: search, $options: 'i' },
              },
              { role: { $regex: search, $options: 'i' } },
            ],
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (startDate && endDate) {
        const data = await userRepo.queryUsers(
          {
            isEmailVerified,
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
              { role: { $ne: 'org_admin' } },
            ],
            createdAt: {
              $gte: new Date(startDate),
              $lte: new Date(endDate),
            },
            isDeleted: false,
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      if (isEmailVerified !== undefined) {
        const data = await userRepo.queryUsers(
          {
            isEmailVerified,
            organizationIds: { $elemMatch: { $in: orgIdsArr } },
            isDeleted: false,
            $and: [
              { role: { $ne: 'superadmin' } },
              { role: { $ne: 'developer' } },
              { role: { $ne: 'org_admin' } },
            ],
          },
          {
            limit: Number(limit),
            page: Number(page),
            sort,
            populate: 'organizationIds',
          }
        );
        return data;
      }
      const data = await userRepo.queryUsers(
        {
          organizationIds: { $elemMatch: { $in: orgIdsArr } },
          isDeleted: false,
          $and: [
            { role: { $ne: 'superadmin' } },
            { role: { $ne: 'developer' } },
            { role: { $ne: 'org_admin' } },
          ],
        },
        {
          limit: Number(limit),
          page: Number(page),
          sort,
          populate: 'organizationIds',
        }
      );
      return data;
    }
  }
  return null;
};

const resetUserPassword = async (data: {
  _id: string;
  orgId: string;
  user: AccessTokenPayload;
}) => {
  if (
    data.user &&
    data.user.role !== 'superadmin' &&
    !(await hasOrgAccess(data.user?._id || '', data.orgId))
  ) {
    throw new AppError(
      'Bad Request',
      `user do not have access to the given organization`,
      httpStatus.BAD_REQUEST,
      true
    );
  }

  const userExist = await userRepo.getUserByIdWithPassword(data._id);

  if (!userExist) {
    throw new AppError(
      'not found',
      'user not found',
      httpStatus.NOT_FOUND,
      true
    );
  }

  await userRepo.resetUserPassword(data._id, {
    $set: {
      forcePasswordReset: true,
      isEmailVerified: true,
    },
  });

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
    subject: 'Reset Your Password - Action Required',
    html: `<div>Hi ${
      userExist.display_name[0].toUpperCase() + userExist.display_name.slice(1)
    },<br /> We received a request to reset the password for your account associated with this email address. If you did not make this request, please ignore this email.<br /><br>To reset your password, please follow these simple steps: <br>Tap on the link below to initiate the password reset process: <a href="${
      config.CLIENT_URL
    }/reset-password/${accessToken}">Reset you password</a><br /><br>
      <b>Once verified, you'll be prompted to create and confirm your new password.<br>Please note, for your security, the above link will expire in 48 hours. Be aware that the verification link will remain active for up to 48 hours. If it expires, please contact our support team to request a new link.</b> <br><br>We recommend creating a unique password that you don't use for any other online account. If you have any issues or did not request a password reset, please contact our support team for assistance.
      Reach out to us at ashik@rap.ventures.<br><br>Thank you for taking immediate action to secure your account.<br> <br> Best Regards, <br /> VerifyMe Team </div>`,
  });

  await enqueueJob({
    actionType: 'RESET PASSWORD',
    timestamp: new Date(),
    userId: data.user._id || '',
    orgIds: data.orgId,
    entityType: 'User',
    meta: {
      userName: userExist.display_name,
    },
  });
};

const restoreUser = async (
  userId: string,
  data: {
    role: string;
    name: string;
    orgIds: string[];
  },
  currentUser: AccessTokenPayload
) => {
  const userExist = await userRepo.getUser({ _id: userId, isDeleted: true });
  if (!userExist) {
    logger.error('User does not exist');
    throw new AppError(
      'Bad Request',
      'User does not exist',
      httpStatus.BAD_REQUEST,
      true
    );
  }

  await updateUser(data, userId, currentUser, true);

  await userRepo.restoreUser(userId);

  const accessToken = signAccessToken({
    type: 'ACCESS_TOKEN',
    userId: userId,
    display_name: userExist.display_name,
    role: userExist.role,
    email: userExist.email,
    isEmailVerified: false,
    organizationIds: userExist.organizationIds,
  });

  sendMail({
    to: userExist.email,
    subject: 'Email Restored',
    html: `<div>Dear ${
      userExist.display_name[0].toUpperCase() + userExist.display_name.slice(1)
    },<br /> Welcome to VerifyMe.<br>
      Your email has been restored,to get started, we need to verify your email address. This simple step ensures the security of your account and unlocks access to our suite of development tools.<br> <a href="${
        config.CLIENT_URL
      }/new-password/${accessToken}">Verify Your Email Now</a><br><br>
      <b>Please be aware that the verification link will remain active for up to 48 hours. If it expires, please contact our support team to request a new link.</b> <br><br>
      Upon verification, you'll be prompted to set your personal password, marking the completion of your initial setup. Afterward, you'll gain immediate access to verifyme application,  your gateway to a world of development possibilities.
      <br><br>Should you have any questions or need assistance, our dedicated support team is here to help. Reach out to us at ashik@rap.ventures.<br><br>
      <br>Warmest welcome,<br />VerifyMe Team</div>`,
  });

  await enqueueJob({
    actionType: 'RESTORE',
    timestamp: new Date(),
    userId: currentUser.userId,
    orgIds: userExist.organizationIds[0].id,
    entityType: 'User',
    meta: {
      userName: userExist.display_name,
    },
  });
};

export {
  hasOrgAccess,
  createUser,
  updateUser,
  deleteUser,
  getUsers,
  restoreUser,
  resetUserPassword,
};
