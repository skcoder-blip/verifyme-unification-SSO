import mongoose, { Schema, Document, Model, model, Types } from 'mongoose';
import { COLLECTIONS_NAMES } from '../../common';

interface ISingleValue {
  key: string;
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageSpecific: boolean;
  pageNumber: number;
  efficiency: number;
}

interface IMultipartValue {
  key: string;
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageNumber: number;
  efficiency: number;
}

interface ICollectionValue {
  collection_coordinates: number[];
  collection_rows: {
    rowNumber: number;
    tableRow: IMultipartValue[];
    pageNumber: number;
    row_coordinates: number[];
  }[];
}

interface IRowSchema {
  rowNumber: number;
  tableRow: IMultipartValue[];
  pageNumber: number;
  row_coordinates: number[];
}

interface ICollectionSchema {
  collection_coordinates: number[];
  collection_rows: IRowSchema[];
}

interface IFields {
  pageId: Types.ObjectId | string;
  docId: Types.ObjectId | string;
  type: 'single' | 'multipart' | 'collection';
  key: string;
  pageNumber: number;
  single_value: ISingleValue | [];
  pageSpecific: boolean;
  multipart_values: Map<string, IMultipartValue> | [];
  collection_values: ICollectionSchema | Record<string,never>;
  isUnknown: boolean;
  isDeleted: boolean;
}

const SingleValueSchema: Schema = new Schema({
  key: { type: String },
  original_value: { type: String },
  confidence: { type: Number },
  normalized_value: { type: String },
  coordinates: { type: [Number] },
  qc_updated_bbox: { type: [Number] },
  model_bbox: { type: [Number] },
  needs_review: { type: Boolean },
  efficiency: { type: Number },
});

const MultipartValueSchema: Schema = new Schema({
  original_value: { type: String },
  confidence: { type: Number },
  normalized_value: { type: String },
  coordinates: { type: [Number] },
  qc_updated_bbox: { type: [Number] },
  model_bbox: { type: [Number] },
  needs_review: { type: Boolean },
  pageNumber: { type: Number },
  key: { type: String },
  efficiency: { type: Number },
});

const ColumnValueSchema: Schema = new Schema({
  original_value: { type: String },
  confidence: { type: Number },
  normalized_value: { type: String },
  coordinates: { type: [Number] },
  qc_updated_bbox: { type: [Number] },
  model_bbox: { type: [Number] },
  needs_review: { type: Boolean },
  pageNumber: { type: Number },
  key: { type: String },
  efficiency: { type: Number },
});

const rowSchema: Schema = new Schema({
  rowNumber: { type: Number },
  tableRow: [ColumnValueSchema],
  pageNumber: { type: Number },
  row_coordinates: { type: [[Number]] },
});

const CollectionSchema: Schema = new Schema({
  collection_coordinates: { type: [Number],default: [] },
  collection_rows: [rowSchema],
});

interface IFieldsDoc extends IFields, Document {}
interface IFieldsModel extends Model<IFieldsDoc> {}

const FieldSchema: Schema = new Schema<IFieldsDoc, IFieldsModel>(
  {
    pageId: {
      type: Schema.Types.String,
      ref: 'pages',
      required: false,
      validate: {
        validator: function (v: string | Types.ObjectId) {
          return v === '' || mongoose.isValidObjectId(v);
        },
        message: 'pageId must be a valid ObjectId or an empty string',
      },
    },
    docId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    key: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['single', 'multipart', 'collection'],
      required: true,
    },
    isUnknown: {
      type: Boolean,
      default: false,
    },
    single_value: SingleValueSchema,
    pageNumber: { type: Schema.Types.Mixed },
    multipart_values: [MultipartValueSchema],
    collection_values: { type: CollectionSchema, default: {} },
    pageSpecific: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

FieldSchema.index({ docId: 1 });
FieldSchema.index({ pageId: 1 });
FieldSchema.index({ 'single_value.key': 1 });
FieldSchema.index({ 'multipart_values.key': 1 });
FieldSchema.index({ 'collection_values.collection_rows.tableRow.key': 1 });

const Fields = model<IFieldsDoc, IFieldsModel>(
  COLLECTIONS_NAMES.FIELD,
  FieldSchema
);

export {
  Fields,
  IFieldsDoc,
  IFields,
  IMultipartValue,
  ICollectionValue,
  ISingleValue,
  ICollectionSchema,
  IRowSchema,
};
