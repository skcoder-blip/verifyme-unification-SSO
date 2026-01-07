import mongoose, { Model, Document, Schema } from 'mongoose';
import { COLLECTIONS_NAMES } from '../common';
import paginate from 'mongoose-paginate-v2';

interface IOrganization {
  name: string;
  description: string;
  allowedOrgs: string[];
  isDeleted: boolean;
}

interface IOrganizationModel extends Model<IOrganizationDoc> {}
interface IOrganizationDoc extends IOrganization, Document {}

const organizationSchema = new Schema<IOrganizationDoc, IOrganizationModel>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
      index: true,
    },
    allowedOrgs: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        default: [],
      },
    ],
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

organizationSchema.plugin(paginate);

const Organization = mongoose.model<
  IOrganizationDoc,
  mongoose.PaginateModel<IOrganizationDoc>
>(COLLECTIONS_NAMES.ORGANIZATION, organizationSchema);

export { Organization, IOrganization, IOrganizationDoc };
