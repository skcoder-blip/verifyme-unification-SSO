import { Schema, Model, model, Document } from 'mongoose';
import { PaginateModel } from 'mongoose';
import { COLLECTIONS_NAMES } from '../common';
import paginate from 'mongoose-paginate-v2';

interface IFields extends Document {
  _id?: string;
  isDeleted: boolean;
  key: string;
  name: string;
  type: string;
  fieldFormat?: string;
  dependencydropdownvaluesetId: {
    json_dropdown_value_id: string;
    path: string[];
  };
  nondependencydropdownvaluesetId: {
    dropdown_value_id: string;
  };
  value: string[];
  mandatory: boolean;
  multipartName: string;
  hidden: boolean;
  readOnly: boolean;
  formulaDerived: boolean;
  isAIBuildIn: boolean;
  allowAddOption: boolean;
  customValidation: string;
}

interface IFieldsConfiguration extends Document {
  type: 'single' | 'multipart' | 'collection';
  key: string;
  name: string;
  pageSpecific: boolean;
  orientation: 'horizontal' | 'vertical';
  fields: IFields[];
  isDeleted: boolean;
}

interface IDocumentTypeSupport extends Document {
  docType: string;
  description: string;
  organization: string[];
  fieldsConfiguration: IFieldsConfiguration[];
  isDeleted: boolean;
}

const FieldsSchema = new Schema({
  key: { type: String, required: true },
  type: {
    type: String,
    required: true,
    enum: [
      'short',
      'long',
      'nonDependencydropdown',
      'dependencydropdown',
      'date',
      'number',
    ],
  },
  name: { type: String, required: true },
  fieldFormat: { type: String, required: false, default: '' },
  dependencydropdownvaluesetId: {
    type: {
      json_dropdown_value_id: {
        type: Schema.Types.String,
        ref: 'JsonDropdownValue',
        required: false,
        default: '',
      },
      path: [{ type: String }],
    },
    required: false,
    default: {},
  },
  nondependencydropdownvaluesetId: {
    dropdown_value_id: {
      type: Schema.Types.String,
      ref: 'Nondependency_dropdown',
      default: ''
    },
  },
  value: [{ type: Schema.Types.Mixed, default: [] }],
  mandatory: { type: Boolean, required: true, default: false },
  hidden: { type: Boolean, required: true, default: false },
  readOnly: { type: Boolean, required: true, default: false },
  formulaDerived: { type: Boolean, required: true, default: false },
  // pageSpecific: { type: Boolean, required: true, default: false },
  isAIBuildIn: { type: Boolean, required: true, default: false },
  customValidation: { type: String, default: '' },
  isDeleted: { type: Boolean, required: true, default: false },
  allowAddOption: { type: Boolean, required: true, default: false },
});

const FieldsConfigurationSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ['single', 'multipart', 'collection'],
  },
  name: {
    type: String,
    required: function (this: IFieldsConfiguration) {
      return this.type !== 'single';
    },
  },
  key: { type: String, required: true },
  pageSpecific: { type: Boolean, required: true, default: false },
  orientation: {
    type: String,
    enum: ['vertical', 'horizontal'],
    required: true,
  },
  fields: {
    type: [FieldsSchema],
    validate: {
      validator: function (this: IFieldsConfiguration, v: IFields[]) {
        return this.type !== 'single' || (v && v.length === 1);
      },
      message:
        'Fields array must contain exactly one element when type is "single".',
    },
    default: [],
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false,
  },
});

interface IDocumentTypeSupportDoc extends IDocumentTypeSupport, Document { }
interface IDocumentTypeSuppportModel extends Model<IDocumentTypeSupportDoc> { }

export const DocumentTypeConfigurationSchema = new Schema<
  IDocumentTypeSupportDoc,
  IDocumentTypeSuppportModel
>({
  docType: { type: String, required: true, unique: true },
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

DocumentTypeConfigurationSchema.plugin(paginate);

const DocumentTypeSupport: PaginateModel<IDocumentTypeSupport> = model<
  IDocumentTypeSupport,
  PaginateModel<IDocumentTypeSupport>
>(COLLECTIONS_NAMES.SUPPORTED_DOCUMENTTYPE, DocumentTypeConfigurationSchema);

export {
  DocumentTypeSupport,
  IDocumentTypeSupportDoc,
  IDocumentTypeSupport,
  IFieldsConfiguration,
  IFields,
  IDocumentTypeSuppportModel,
  FieldsConfigurationSchema,
};
