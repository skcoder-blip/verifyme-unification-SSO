import mongoose, {
  PopulatedDoc,
  Schema,
  Model,
  model,
  Document,
} from 'mongoose';
import { IOrganizationDoc } from '../organization/organization.model';
import { COLLECTIONS_NAMES } from '../common';
import { IUserDoc } from '../user/user.model';
import paginate from 'mongoose-paginate-v2';
import {
  IDocumentTypeSupport,
  IDocumentTypeSupportDoc,
  IDocumentTypeSuppportModel,
  FieldsConfigurationSchema
} from '../documentType/documentType.model';

interface IMetadataAssignment {
  property: string;
  values: string[];
  users: PopulatedDoc<IUserDoc>[];
  allocationUsers: string;
}

interface IProject {
  name: string;
  description: string;
  organizationId: PopulatedDoc<IOrganizationDoc>;
  isDeleted: boolean;
  isReferenceFileUrl: boolean;
  assignedUsers: PopulatedDoc<IUserDoc>;
  calculatedAggregateDate: Date;
  projectConfiguration: IDocumentTypeSupport[];
  metadataAssignment: IMetadataAssignment[];
}

const MetadataAssignmentSchema = new Schema({
  property: { type: String, required: true },
  values: [{ type: String }],
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }],
  allocationUsers: { type: String },
});

interface IProjectDoc extends IProject, Document {}
interface IProjectModel extends Model<IProjectDoc> {}

export const ProjectDocumentTypeConfigurationSchema = new Schema<
  IDocumentTypeSupportDoc,
  IDocumentTypeSuppportModel
>({
  docType: { type: String, required: true },
  description: { type: String, required: true },
  organization: [
    {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.ORGANIZATION,
      default: [],
    },
  ],
  fieldsConfiguration: { type: [FieldsConfigurationSchema], default: [] },
  isDeleted: { type: Boolean, required: true, default: false },
});

const ProjectSchema = new Schema<IProjectDoc, IProjectModel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isReferenceFileUrl: {
      type: Boolean,
      default: false,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: COLLECTIONS_NAMES.ORGANIZATION,
      required: true,
    },
    assignedUsers: [
      {
        type: Schema.Types.ObjectId,
        ref: COLLECTIONS_NAMES.USER,
      },
    ],
    calculatedAggregateDate: {
      type: Date,
    },
    projectConfiguration: [ProjectDocumentTypeConfigurationSchema],
    metadataAssignment: [MetadataAssignmentSchema],
  },
  {
    timestamps: true,
  }
);

ProjectSchema.plugin(paginate);

ProjectSchema.index({ isDeleted: 1 });

const Project = model<IProjectDoc, mongoose.PaginateModel<IProjectDoc>>(
  COLLECTIONS_NAMES.PROJECT,
  ProjectSchema
);

export { Project, IProjectDoc, IProject };
