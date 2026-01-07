// import { IPageDetails } from '../../../store/Slice/reviewDocumentDetailsSlice';

// //Field Coordinates and Value Structure:
// export interface IFieldsConfiguration {
//   original_value: string;
//   confidence: number | null;
//   normalized_value: string;
//   coordinates: number[];
//   qc_updated_bbox: number[];
//   model_bbox: number[];
//   needs_review: boolean;
//   pageNumber: number;
//   key: string;
//   efficiency: number;
//   _id: string;
// }

// // Multipart Field Configuration:
// export interface IMultipartFieldConfiguration {
//   id: string;
//   docId: string;
//   pageId: string;
//   key: string;
//   type: string;
//   pageNumber: string;
//   field: Record<string, IFieldsConfiguration>;
// }

// export interface FileDetails {
//   file_meta: FileMeta;
//   documenttype_configuration: DocumenttypeConfiguration;
//   document_pages: DocumentPage[];
//   document_field_values: DocumentFieldValues;
//   bboxes: string;
//   available_doc_types: AvailableDocTypes;
// }

// export interface DocumentFieldValues {
//   [key: string]: Record<string, Record<string, unknown>>;
// }

// export interface DocumentPage {
//   doc_id: string;
//   pages: Record<string, IPageDetails>;
// }

// export interface AvailableDocTypes {
//   [key: string]: {
//     doc_type: string;
//     doc_type_title: string;
//   };
// }

// export interface FileMeta {
//   file_id: string;
//   pdf: string;
//   filename: string;
//   parent_document: string[];
//   child_documents: string[];
//   created_at: string;
//   tags: Tags;
//   submitted_by: string;
//   mark_for_review_by: string;
//   status: string;
//   submitted_at: string;
// }

// export interface Tags {
//   [key: string]: number | string;
// }

// export interface DocumenttypeConfiguration {
//   [key: string]: {
//     docType: string;
//     fieldsConfiguration: IFieldsConfiguration;
//     _id: string;
//   };
// }
