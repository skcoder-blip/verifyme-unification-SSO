import { Request, Response } from 'express';
import {
  CreateDocumentTypeSchemaT,
  DeleteDocumentTypeParamsSchemaT,
  GetDocumentTypeParamsSchemaT,
} from '../documentType.validator';
import { IDocumentTypeSupportDoc } from '../documentType.model';
import z from 'zod';

export interface IFields {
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
  multipartName: string;
  mandatory: boolean;
  hidden: boolean;
  readOnly: boolean;
  formulaDerived: boolean;
  // pageSpecific: boolean;
  isAIBuildIn: boolean;
  customValidation: string;
  value: string[];
  allowAddOption: boolean;
}

export interface IFieldsConfiguration {
  type: 'single' | 'multipart' | 'collection';
  name: string;
  // groupOfMultipart: boolean,
  key: string;
  pageSpecific: boolean;
  orientation: 'horizontal' | 'vertical';
  fields: IFields[];
  isDeleted: boolean;
}

export interface IDocumentTypeSupport {
  docType: string;
  description: string;
  organization: string[];
  fieldsConfiguration: IFieldsConfiguration[];
  isDeleted: boolean;
}

export type GetAllDocumentTypeReq = Request<never, never, never, never>;
export type GetAllDocumentTypeRes = Response<IDocumentTypeSupportDoc[] | null>;

export type GetDocumentTypeReq = Request<
  never,
  never,
  GetDocumentTypeParamsSchemaT,
  never
>;
export type GetDocumentTypeRes = Response<IDocumentTypeSupportDoc | null>;

export type CreateDocumentTypeReq = Request<
  never,
  never,
  CreateDocumentTypeSchemaT,
  never
>;
export type CreateDocumentTypreRes = Response<IDocumentTypeSupportDoc>;

export type DeleteDocumentTypeReq = Request<
  never,
  never,
  DeleteDocumentTypeParamsSchemaT,
  never
>;
export type DeleteDocumentTypeRes = Response<{ message: string } | null>;

//GET DOcument TYpe PAGINATED
const GetDocumentTypePaginatedSchema = z.object({
  q: z
    .string({
      description: 'search query',
    })
    .optional(),
  limit: z.string().optional(),
  page: z.string().optional(),
  sortBy: z.string().optional(),
  created: z.string().optional(),
  organizationId: z.string().optional(),
});

export type GetDocumentTypePaginatedSchemaT = z.infer<
  typeof GetDocumentTypePaginatedSchema
>;
