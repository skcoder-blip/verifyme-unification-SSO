import { Request, Response } from 'express';
import {
  GetProcessedFileBodySchemaT,
  GetProcessedFileParamsSchemaT,
} from '../file.validator';

export type Attributes = {
  comment?: number;
  accuracy?: number;
  model_updated_coordinates?: number;
  qc_updated_coordinates?: number;
  model_extracted_value?: number;
  efficiency?: number;
};

export type ProcessedFileReq = Request<
  GetProcessedFileParamsSchemaT,
  never,
  GetProcessedFileBodySchemaT,
  never
>;

export type ProcessedFileRes = Response<{
  message?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  file?: any;
  hasMoreDocuments?: boolean;
}>;
// --- GET and UPDATE FILE STRUCTURE ----

export interface IFileMetaDetails {
  _id?: string;
  file_id: string;
  pdf: string;
  filename: string;
  parent_document: unknown;
  child_documents: unknown;
  created_at: string;
  tags: Record<string, string>;
  submitted_by: string;
  mark_for_review_by: string;
  status: 'pending' | 'mark_for_review' | 'parked' | 'completed';
  completedAt: string;
}
