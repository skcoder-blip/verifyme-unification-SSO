// ---- UPDATE AND GET FILE FIELD TYPES ----

import { Types } from "mongoose";

export interface IExtractedFieldDetails{
    key?:string ;
    original_value: string;
    confidence: string | null;
    normalized_value: string;
    coordinates: number[];
    qc_updated_bbox: number[];
    model_bbox: number[];
    needs_review: boolean;
    pageNumber: number;
    efficiency: number;
    _id?: string;
    pageSpecific?: boolean //temporary type defined // remove once confirmed
}

export interface IFieldRow {
  rowNumber: number;
  tableRow: IExtractedFieldDetails[] | [];
  pageNumber: number;
  row_coordinates: number[];
  _id?:string;
}


export interface ICollectionFieldDetails {
  collection_coordinates: number[];
  _id?: string[];
  collection_rows: IFieldRow[];
}

interface ISingleValue {
  original_value: string;
  confidence: number | null;
  normalized_value: string;
  coordinates: number[];
  qc_updated_bbox: number[];
  model_bbox: number[];
  needs_review: boolean;
  pageSpecific: boolean;
  pageNumber: number;
  key: string;
  efficiency: number;
}

export interface IFieldAssociation {
  id?: string;
  _id?: string;
  pageId: string | Types.ObjectId;
  docId: string | Types.ObjectId;
  key?: string;
  type?: string;
  isUnknown?: boolean;
  pageNumber?: number;
  pageSpecific?: boolean;
  single_value: IExtractedFieldDetails | Record<string, never> | ISingleValue;
  multipart_values: IExtractedFieldDetails[] | [];
  collection_values: ICollectionFieldDetails | Record<string, never>;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}


export interface IDocumentFieldValues {
  id: string;
  type: string;
  docId: string;
  pageId: string;
  key: string;
  pageSpecific: boolean;
  field: unknown;
}