import z from 'zod';
import { isValidObjectId } from 'mongoose';
import { validateRequest } from 'zod-express-middleware';

export const FieldSchema = z.object({
  key: z.string(),
  type: z.enum([
    'short',
    'long',
    'nonDependencydropdown',
    'date',
    'dependencydropdown',
  ]),
  name: z.string(),
  fieldFormat: z.string().optional(),
  dependencydropdownvaluesetId: z
    .object({
      json_dropdown_value_id: z
        .string()
        .refine(isValidObjectId, () => ({
          message: 'invalid document type id',
        }))
        .optional(),
      path: z.array(z.string()).optional(),
    })
    .optional(),
  nondependencydropdownvaluesetId: z
    .object({
      dropdown_value_id: z
        .string()
        .refine(isValidObjectId, () => ({
          message: 'invalid document type id',
        }))
        .optional(),
    })
    .optional(),
  mandatory: z.boolean(),
  isAIBuildIn: z.boolean(),
  hidden: z.boolean(),
  readOnly: z.boolean(),
  formulaDerived: z.boolean(),
  customValidation: z.string().optional(),
  isDeleted: z.boolean().optional(),
});

export const FieldConfigurationSchema = z.object({
  type: z.enum(['single', 'multipart', 'collection']),
  name: z.string().optional(),
  key: z.string().optional(),
  // groupOfMultipart: z.boolean(),
  pageSpecific: z.boolean().optional(),
  orientation: z.enum(['horizontal', 'vertical']),
  fields: z.array(FieldSchema),
  isDeleted: z.boolean().optional(),
});

export const DocumentTypeSchema = z.object({
  docType: z.string(),
  description: z.string(),
  organization: z.array(z.string()).optional(),
  fieldsConfiguration: z.array(FieldConfigurationSchema),
  isDeleted: z.boolean().optional(),
});

// ----- CREATE DOCUMENT TYPE SUPPORT -----
export const CreateDocumentTypeSchema = DocumentTypeSchema;

// ----- GET DOCUMENT TYPE SUPPORT -----
export const GetDocumentTypeParamsSchema = z.object({
  documentTypeId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid document type id',
  })),
});

//// ----- GET DOCUMENT TYPE SUPPORT PAGINATED -----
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
});

export type GetDocumentTypePaginated = z.infer<
  typeof GetDocumentTypePaginatedSchema
>;
export type CreateDocumentTypeSchemaT = z.infer<
  typeof CreateDocumentTypeSchema
>;
export type GetDocumentTypeParamsSchemaT = z.infer<
  typeof GetDocumentTypeParamsSchema
>;

//// ----- DELETE DOCUMENT TYPE SUPPORT  -----
export type DeleteDocumentTypeParamsSchemaT = z.infer<
  typeof GetDocumentTypeParamsSchema
>;

export const validateGetDocumentType = validateRequest({
  params: GetDocumentTypeParamsSchema,
});

export const validateCreateDocumentType = validateRequest({
  body: CreateDocumentTypeSchema,
});

//// ----- DELETE DOCUMENT TYPE SUPPORT  -----
const UpdateDocumentTypeSupportSchema = z.object({
  docType: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  organization: z.array(z.string()).optional(),
  fieldsConfiguration: z.array(FieldConfigurationSchema).min(1).optional(),
  isDeleted: z.boolean().optional(),
});

export type UpdateDocumentTypeParamsSchemaT = z.infer<
  typeof GetDocumentTypeParamsSchema
>;
export type UpdateDocumentTypeSchemaT = z.infer<
  typeof UpdateDocumentTypeSupportSchema
>;
