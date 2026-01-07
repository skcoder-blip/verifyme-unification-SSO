import { FilterQuery, PaginateOptions, UpdateQuery } from 'mongoose';
import { IOrganizationDoc } from '../organization/organization.model';
import { IUser, IUserDoc, User } from './user.model';
import { hashPassword } from './user.helper';
import { v4 as uuidv4 } from 'uuid';

const loginUserByEmail = async (email: string) =>
  await User.findOneAndUpdate(
    { email },
    {
      new: true,
    }
  )
    .populate<{ organizationIds: IOrganizationDoc[] }>('organizationIds')
    .lean()
    .exec();

const getUser = async (filter: FilterQuery<IUserDoc> | undefined) =>
  await User.findOne(filter)
    .select('-password')
    .populate<{ organizationIds: IOrganizationDoc[] }>('organizationIds')
    .exec();

const getUserByEmail = async (email: string) =>
  await User.findOne({ email: email, isDeleted: false }).exec();

const getUserByEmailAndDeleted = async (email: string) =>
  await User.findOne({ email, isDeleted: true }).exec();

const createUser = async (data: {
  name: string;
  email: string;
  role: string;
  orgIds: string[];
}) => {
  const uuid = uuidv4();
  const hashedPassword = await hashPassword(uuid);
  return await User.create({
    display_name: data.name,
    email: data.email,
    password: hashedPassword,
    role: data.role,
    organizationIds: data.orgIds,
  });
};

const verifyUserEmail = async (email: string) =>
  await User.findOneAndUpdate(
    { email },
    { $set: { isEmailVerified: true } },
    { new: true }
  ).exec();

const updateUser = async (
  data: {
    role: string;
    display_name: string;
    organizationIds: string[];
  },
  userId: string
) => await User.findByIdAndUpdate(userId, data).exec();

const deleteUser = async (userId: string) =>
  await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isDeleted: true,
        isEmailVerified: false,
        forcePasswordReset: true,
      },
    },
    { new: true }
  ).exec();

const queryUsers = async (
  filter: FilterQuery<IUser>,
  options: PaginateOptions
) =>
  typeof User.paginate === 'function'
    ? await User.paginate(filter, {
        ...options,
        select: '-password',
      })
    : { results: [], page: 0, limit: 0, totalPages: 0, totalResults: 0 };

const updatePassword = async (
  userId: string,
  update: UpdateQuery<IUserDoc> | undefined
) =>
  await User.findByIdAndUpdate(userId, update, {
    new: true,
  }).exec();

const resetUserPassword = async (
  userId: string,
  update: UpdateQuery<IUserDoc> | undefined
) =>
  await User.findByIdAndUpdate(userId, update, {
    new: true,
  }).exec();

const restoreUser = async (userId: string) =>
  await User.findByIdAndUpdate(userId, { $set: { isDeleted: false } }).exec();

const getUserByIdWithPassword = async (id: string) =>
  await User.findById(id)
    .populate<{ organizationIds: IOrganizationDoc[] }>('organizationIds')
    .lean()
    .exec();

export {
  loginUserByEmail,
  getUserByEmail,
  createUser,
  getUser,
  updateUser,
  deleteUser,
  queryUsers,
  updatePassword,
  restoreUser,
  getUserByIdWithPassword,
  getUserByEmailAndDeleted,
  verifyUserEmail,
  resetUserPassword,
};
