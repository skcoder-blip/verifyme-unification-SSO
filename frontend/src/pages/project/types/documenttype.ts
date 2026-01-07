import z from 'zod';
import { OrganizationT } from '../../users/types';
import { AxiosError } from 'axios';

export interface FieldsT {
  key: string;
  name: string;
  type: string;
  fieldFormat?: string;
  dependencydropdownvaluesetId?: {
    json_dropdown_value_id: string;
    path?: string[];
  };
  nondependencydropdownvaluesetId?: {
    dropdown_value_id: string;
  };
  mandatory: boolean;
  isAIBuildIn: boolean;
  hidden: boolean;
  formulaDerived: boolean;
  readOnly: boolean;
  customValidation: string;
  isDeleted?: boolean;
}

export interface FieldsConfigurationT {
  type: string;
  name?: string;
  key?: string;
  // groupOfMultipart: boolean;
  pageSpecific?: boolean;
  orientation: string;
  fields: FieldsT[];
  isDeleted?: boolean;
}

export interface DocumentTypeT {
  _id?: string;
  docType: string;
  description: string;
  organization?: string[];
  fieldsConfiguration: FieldsConfigurationT[];
  isDeleted?: boolean;
}

// -----GET DOCUMENT TYPES PAGINATED ------
export interface GetDocumentTypesPaginatedReqT {
  limit: number;
  page: number;
  q?: string;
  created?: Date;
}

export interface GetDocumentTypesPaginatedResT {
  results: DocumentTypeT[];
  totalResults: number;
  limit: number;
  totalPages: number;
  page: number;
}

export interface fetchDocumentsParam {
  pageParam?: number;
}

export const FieldsSchema = z.object({
  key: z.string().min(1, 'required'),
  name: z.string().min(1, 'required'),
  type: z.string().min(1, 'required'),
  dateFormat: z.string().optional(),
  dependencydropdownvaluesetId: z
    .object({
      json_dropdown_value_id: z.string(),
      path: z.array(z.string()).optional(),
    })
    .optional(),
  nondependencydropdownvaluesetId: z
    .object({
      dropdown_value_id: z.string(),
    })
    .optional(),
  mandatory: z.boolean(),
  isAIBuildIn: z.boolean(),
  customValidation: z.string(),
  isDeleted: z.boolean().optional(),
});

export const FieldsConfigurationSchema = z
  .object({
    _id: z.string().optional(),
    type: z.string().min(1, 'required'),
    name: z.string().optional(),
    // groupOfMultipart: z.boolean(),
    orientation: z.string().min(1),
    fields: z.array(FieldsSchema).min(1),
    isDeleted: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (
        data.type !== 'single' &&
        (data.name === undefined || data.name.length === 0)
      ) {
        return false;
      } else {
        return true;
      }
    },
    {
      message: 'Name is required',
      path: ['name'],
    }
  );

export const DocumentTypeSchema = z.object({
  _id: z.string().optional(),
  docType: z.string().min(1, 'This field is required'),
  description: z.string().min(1, 'This field is required'),
  organization: z.array(z.string()).optional(),
  fieldsConfiguration: z.array(FieldsConfigurationSchema).min(1),
});

export const InitializeNonDependencySchema = z.object({
  name: z.string().min(1, 'Requred'),
});

export type InitializeNonDependencySchemaT = z.infer<
  typeof InitializeNonDependencySchema
>;

//CREATE DOCUMENT TYPE
export interface CreateDocumentTypeRequestT extends DocumentTypeT { }
export interface CreateDocumentTypeResponseT extends DocumentTypeT {
  _id: string;
}
export interface CreateDocumentTypeRequestErrorT extends AxiosError { }

export type CreateDocumentTypeSchemaT = z.infer<typeof DocumentTypeSchema>;

export const CreateDocumentTypeSchema = DocumentTypeSchema;

//GET DOCUMENT TYPES
export interface GetAllDocumentTypesRequestT extends Request { }
export type GetAllDocumentTypesResponseT = DocumentTypeT[];

export interface Project {
  _id: string;
  name: string;
  description: string;
  pending: string;
  inReview: string;
  completed: string;
  assignedUsers: string[];
  organizationId: OrganizationT;
  createdAt: Date;
}

//DELETE DOCUMENT TYPE
export interface DeleteDocumentTypeRequestT {
  documentTypeId: string;
}
export interface DeleteDocumentTypeResponseT {
  message: string;
}

//GET DOCUMENT TYPE
export interface GetDocumentTypeRequestT {
  documentTypeId: string;
}
export type GetDocumentTypeResponseT = DocumentTypeT;

//UPDATE DOCUMENT TYPE
export interface UpdateDocumentTypeParamsT {
  documentTypeId: string;
}

export type UpdateDocumentTypeRequestT = z.infer<typeof DocumentTypeSchema>;

export interface UpdateDocumentTypeResponseT {
  message: string;
}

//UPDATE PROJECT METADATA ASSIGMENT
export interface UpdateMetadataAssignmentRequestT { }

export type DocumentTypeSchemaT = z.infer<typeof DocumentTypeSchema>;
