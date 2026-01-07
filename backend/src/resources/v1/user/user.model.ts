import mongoose, {
  Document,
  model,
  Model,
  PopulatedDoc,
  Schema,
  Types,
} from 'mongoose';
import { COLLECTIONS_NAMES } from '../common';
import { IOrganization } from '../organization/organization.model';
import config from '../../../config/config';
import { ROLES } from '../../../config/roles';
import paginate from 'mongoose-paginate-v2';
import { hashPassword } from './user.helper';

type Role = 'superadmin' | 'org_admin' | 'qc_lead' | 'qc_analyst';
interface IUser {
  email: string;
  display_name: string;
  password: string;
  isDeleted: boolean;
  isEmailVerified: boolean;
  role: Role;
  forcePasswordReset: boolean;
  organizationIds: PopulatedDoc<IOrganization>[];
  lastAccessedAt: Date;
}

interface IUserModel extends Model<IUserDoc> {}

interface IUserDoc extends IUser, Document {}

const userSchema = new Schema<IUserDoc, IUserModel>(
  {
    display_name: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['superadmin', 'org_admin', 'qc_lead', 'qc_analyst'],
      required: true,
      index: true,
    },
    forcePasswordReset: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
    organizationIds: [
      {
        type: Schema.Types.ObjectId,
        ref: COLLECTIONS_NAMES.ORGANIZATION,
        default: [],
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

userSchema.plugin(paginate);

userSchema.static({
  async isEmailTaken(
    email: string,
    excludeUserId?: Types.ObjectId
  ): Promise<boolean> {
    const user = await this.findOne({ email, _id: { $ne: excludeUserId } });
    return !!user;
  },
});

const User = model<IUserDoc, mongoose.PaginateModel<IUserDoc>>(
  COLLECTIONS_NAMES.USER,
  userSchema
);

User.init().then(async () => {
  const isUsersPresent = await User.findOne({}).exec();

  if (!isUsersPresent) {
    const hashedPassword = await hashPassword(config.SUPER_USER_PASSWORD);
    const user = new User({
      email: config.SUPER_USER_EMAIL,
      password: hashedPassword,
      display_name: 'RF Super Admin',
      role: ROLES[0],
      isEmailVerified: true,
    });

    await user.save();
  }
});

export { User, IUserDoc, IUser, Role };
