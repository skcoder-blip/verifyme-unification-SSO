import { Request, Response } from 'express';
import { GetFileSchemaT, PushFileSchemaT } from '../review.validator';
import { AddCommentsToFileSchemaT } from '../file/file.validator';
import { AccessTokenPayload } from '../../user/types/index';
import { SortOrder, Types } from 'mongoose';
import { IPageEditHistory } from '../page/page.model';
import { IActivityTracker } from '../file/file.model';
import { IFileMetaDetails } from '../file/types';

export interface IPushRequestBodyPage {
  fields: IPushRequestBodyField[];
  page_image_base64: string;
  page_number: number;
  table_fields: Record<string, TableFields>;
}

export interface IPushRequestBodyField {
  co_ordinate: number[];
  confidence_score: number | null;
  field_name: string;
  field_value: string;
}

export interface IPushDocumentRequestBody {
  documents: Document[];
  file_metadata: FileMetadata;
  file_name: string;
  pdf_image_base64: string;
  priority: number;
}

export interface IRequestBodyDocument {
  docType: string;
  pages: IPushRequestBodyPage[];
  id?: string | undefined;
}

export type PushFileReq = Request<
  { projectId: string },
  never,
  PushFileSchemaT,
  never
>;
export type PushFileRes = Response<
  {
    message: string;
  },
  {
    user: AccessTokenPayload;
  }
>;

export type GetFileReq = Request<never, never, never, GetFileSchemaT>;
export type GetFileRes = Response<
  {
    data: unknown;
  },
  {
    user: AccessTokenPayload;
  }
>;

// -- FILE UPDATE ---

export type UpdateFileReq = Request<
  { fileId: string },
  never,
  IFileUpdateApiStructure,
  never
>;
export type UpdateFileRes = Response<
  {
    message: string;
  },
  {
    user: AccessTokenPayload;
  }
>;

export type ViewCommentReq = Request<{ fileId: string }, never, never, never>;

export type ViewCommentRes = Response<
  {
    data: AddCommentsToFileSchemaT[] | null;
  },
  {
    user: AccessTokenPayload;
  }
>;

export type AddCommentReq = Request<
  { fileId: string },
  never,
  AddCommentsToFileSchemaT,
  never
>;
export type AddCommentRes = Response<
  {
    message: string;
  },
  {
    user: AccessTokenPayload;
  }
>;

export type QueryFileOptions = {
  selectFields?: string | string[];
  sortBy?: string | { [key: string]: SortOrder };
  limit?: number;
};

export type GetFilesParamsSchemaT = {
  statusQueue: string;
  projectId: string;
};

export type FileStatusT = 'pending' | 'Mark_for_review' | 'completed';

export interface IPushField {
  co_ordinate: number[];
  confidence_score: number | null;
  field_name: string;
  field_value: string;
}

export type GetReviewFilesParamsSchemaT = {
  projectId: string;
  isConsumed?: string;
  limit?: string;
  page?: string;
  sortBy?: string;
  q?: string;
  startDate?: string;
  endDate?: string;
};

export type GetCompletedFilesParamsSchemaT = {
  projectId: string;
  isConsumed?: string;
  limit?: string;
  page?: string;
  sortBy?: string;
  q?: string;
  startDate?: string;
  endDate?: string;
};

export interface IPages {
  _id: string;
  main_image: MainImage;
  preview_image: PreviewImage;
  rotation_deg: number;
  docId: string | Types.ObjectId;
  fileId: string | Types.ObjectId;
  display_order: number;
  page_edit_history: string[];
  pageNumber: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface MainImage {
  url_path: string;
  height: string;
  width: string;
  _id: string;
}

export interface PreviewImage {
  url_path: string;
  height: string;
  width: string;
  _id: string;
}

export interface IUpdatePages {
  id: string;
  rotation_deg: number;
  docId: string;
  fileId: string;
  display_order: number;
  page_edit_history: IPageEditHistory[];
}

export interface TableFields {
  table_data: IPushRequestBodyField[][];
  table_row_coordinate: number[];
}

export interface FileMetadata {
  bank_name: string;
}

// --- FILE INACTIVITY ---
export type FileActivityValidatorReq = Request<
  { projectId: string; fileId: string },
  never,
  never,
  never
>;

export type FileActivityValidatorRes = Response<{
  message: string;
}>;

// --FILE INACTIVITY ACTION

export type FileInactivityActionReq = Request<
  {
    projectId: string;
    actionType: 'regular' | 'timeout' | 'skip';
    fileId: string;
  },
  never,
  never,
  never
>;

export type FileInactivityActionRes = Response<{
  message: string;
}>;

// --- File History
export type FileGetHistoryReq = Request<
  {
    projectId: string;
    fileId: string;
  },
  never,
  never,
  never
>;

export type FileGetHistoryRes = Response<{
  data: IActivityTracker[];
}>;

// Get and Update File Structure

export interface IFields {
  _id?: string;
  isDeleted: boolean;
  key: string;
  name: string;
  type: string;
  dependencydropdownvaluesetId: {
    json_dropdown_value_id: string;
    path: string[];
  };
  nondependencydropdownvaluesetId: {
    dropdown_value_id: string;
  };
  mandatory: boolean;
  multipartName: string;
  hidden: boolean;
  readOnly: boolean;
  formulaDerived: boolean;
  isAIBuildIn: boolean;
  customValidation: string;
  allowAddOption: boolean;
  value: string[];
}

export interface IFieldsConfiguration {
  type: 'single' | 'multipart' | 'collection';
  key: string;
  name: string;
  pageSpecific: boolean;
  orientation: 'horizontal' | 'vertical';
  fields: {[key:string] : IFields} ;
  isDeleted: boolean;
}

export interface IAvailableDocTypes {
  doc_id: string;
  doc_type: string;
  doc_type_title: string;
}

export interface IDependencyDropdownJson {
  path: Record<string, string[]>;
  dependencydropdown_json_value_id: string;
  value: unknown;
}

export interface IDocumentTypeProjectConfiguration {
  fieldsConfiguration: Record<string,{[key:string] : IFieldsConfiguration}>;
  dependencyDropdown_json_value: IDependencyDropdownJson;
  nonDependencyDropdown: Record<string, string[]>
}

export interface IDocumentPages {
  doc_id: string;
  doctype_id:string;
  pages: Record<string,IPages>
  isDeleted: boolean;
}

export interface IFileUpdateWithActivityTime extends IFileMetaDetails {
  qcStartedTime: Date;
  qcCompletedTime: Date;
}

export interface ISingleValueField {
  key: string;
  original_value: string;
  confidence: null | number;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  _id: string;
}

export interface ICollectionField{
  rowNumber: number
  tableRow: ISingleValueField[]
  pageNumber: number
  row_coordinates: number[]
  _id: string
}

export interface IDocumentFieldValues {
  id: string;
  type: string;
  docId: string;
  pageId: string;
  key: string;
  isDeleted: boolean;
  isUnknown: boolean;
  field:
    | ISingleValueField
    | { [key: string]: ISingleValueField }
    | ICollectionField;
  pageNumber: number;
  pageSpecific: boolean;
}

export interface IFileUpdateApiStructure {
  file_meta: IFileUpdateWithActivityTime;
  documenttype_configuration: Record<string, IDocumentTypeProjectConfiguration>;
  document_pages: IDocumentPages[];
  document_field_values: Record<
    string,
    { [key: string]: IDocumentFieldValues }
  >;
  bboxes: string;
  available_doc_types: Record<string, IAvailableDocTypes>;
  document_verified: Record<string, boolean>;
}

export interface IFileApiStructure {
  file_meta: IFileMetaDetails;
  documenttype_configuration: Record<string, IDocumentTypeProjectConfiguration>;
  document_pages: IDocumentPages[];
  document_field_values: {[key:string] : IDocumentFieldValues};
  bboxes: string;
  available_doc_types: Record<string, IAvailableDocTypes>;
  document_verified: Record<string, boolean>;
}
