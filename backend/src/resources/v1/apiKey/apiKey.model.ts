import { Document, model, Model, PopulatedDoc, Schema } from 'mongoose';
import { COLLECTIONS_NAMES } from '../common/constant';
import paginate from 'mongoose-paginate-v2';
import { IUser } from '../user/user.model';
import { IOrganization } from '../organization/organization.model';

interface IApikey {
  name: string;
  key: string;
  description: string;
  organizationId: PopulatedDoc<IOrganization>;
  createdBy: PopulatedDoc<IUser>;
  isDeleted: boolean;
}

interface IApikeyModel extends Model<IApikeyDoc> {}
interface IApikeyDoc extends IApikey, Document {}

const apikeySchema = new Schema<IApikeyDoc, IApikeyModel>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.ORGANIZATION,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.USER,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

apikeySchema.plugin(paginate);

const Apikey = model<IApikeyDoc, IApikeyModel>(
  COLLECTIONS_NAMES.API_KEY,
  apikeySchema
);

export { Apikey, IApikeyDoc, IApikey };
