import { Types } from 'mongoose';
import z from 'zod';
import { validateRequest } from 'zod-express-middleware';

// PUSH FILE VALIDATOR 
const pageSchema = z.object({
    page_number: z.number(),
    fields: z.array(z.record(z.string())),
    table_fields: z.array(z.array(z.record(z.string()))),
    page_image_base64: z.string()
});

const documentSchema = z.object({
    docType: z.string(),
    pages: z.array(pageSchema),
    id: z.optional(
        z.string().refine((val) => Types.ObjectId.isValid(val), {
            message: 'Invalid ObjectId',
        })
    ),
});


const PushFileSchema = z.object({
    file_name: z.string(),
    priority: z.number(),
    file_metadata: z.record(z.string()),
    documents: z.array(documentSchema),
    pdf_image_base64: z.string(),
    review: z.boolean(),
    park: z.boolean(),
});

// GET FILE BY FILE ID

const getFileSchema = z.object({
  fileId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  }),
});


// SUBMIT FILE VALUES
const fileMetaDetailsSchema = z.object({
  fileId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  }),
  pdf: z.string(),
  filename: z.string(),
  parent_document: z.array(z.any()),
  child_documents: z.array(z.any()),
  tags: z.object({}),
  status: z.string(),
  completedAt: z.date().nullable(),
});

const submitFileSchema = z.object({
  file_meta: z.object({ fileMetaDetailsSchema }),
  documenttype_configuration: z.record(z.any()),
  document_pages: z.record(z.any()),
  document_field_values:z.record(z.any()),
  bboxes: z.string(),
  available_doc_types: z.record(z.any())
});

export type PushFileSchemaT = z.infer<typeof PushFileSchema>;
export type pageSchemaT = z.infer<typeof pageSchema>;
export type documentSchemaT = z.infer<typeof documentSchema>;
export type GetFileSchemaT = z.infer<typeof getFileSchema>;
export type submitFileSchemaT = z.infer<typeof submitFileSchema>;


export const validatePushFile = validateRequest({
    body: PushFileSchema,
});

export const validateGetFileId = validateRequest({
  params: getFileSchema
})