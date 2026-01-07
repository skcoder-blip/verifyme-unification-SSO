import { Types } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const CreateFileSchema = z.object({
  name: z.string(),
  priority: z.boolean(),
  status: z.string(),
  pdf_path: z.string(),
  projectId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  }),
  metadata: z.object({}),
  document: z.array(z.any()),
});

const UpdateFileSchema = z.object({
  id: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  }),
  priority: z.boolean().optional(),
  status: z.string().optional(),
  document: z.array(z.any()).optional(),
  isDeleted: z.boolean().optional(),
  isConsumed: z.boolean().optional(),
  completedAt: z.date().optional(),
  child_files: z.array(z.any()).optional(),
  commentHistory: z.array(z.any()).optional(),
  activityTracker: z.array(z.any()).optional(),
  latest_status_set_by: z
    .string()
    .refine((val) => Types.ObjectId.isValid(val), {
      message: 'Invalid ObjectId',
    }),
});

const UpdateFileStatusParamSchema = z.object({
  fileId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid File Id',
  }),
  projectId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid Project Id',
  }),
});

const UpdateFileQueueStatusParamSchema = z.object({
  projectId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid Project Id',
  }),
});

const UpdateFileStatusBodySchema = z.object({
  consumedStatus: z.boolean(),
});

const UpdateFileQueueStatusBodySchema = z.object({
  fileIds: z.array(z.string()),
  fromStatus: z.enum(['pending', 'mark_for_review', 'parked', 'completed']),
  toStatus: z.enum(['pending', 'mark_for_review', 'parked', 'completed']),
});

const AddCommentsToFileSchema = z.object({
  name: z.string(),
  role: z.string(),
  comments: z.string(),
  comment_posted: z.date(),
});

const GetProcessedFileParamsSchema = z.object({
  projectId: z.string().refine((val) => Types.ObjectId.isValid(val), {
    message: 'Invalid Project Id',
  }),
});

const GetProcessedFileBodySchema = z.object({
  comment: z.number().optional(),
  accuracy: z.number().optional(),
  model_updated_coordinates: z.number().optional(),
  qc_updated_coordinates: z.number().optional(),
  model_extracted_values: z.number().optional(),
  efficiency: z.number().optional(),
});

export type UpdateFileStatusSchemaT = z.infer<
  typeof UpdateFileStatusParamSchema
>;
export type CreateFileSchemaT = z.infer<typeof CreateFileSchema>;
export type UpdateFileSchemaT = z.infer<typeof UpdateFileSchema>;
export type AddCommentsToFileSchemaT = z.infer<typeof AddCommentsToFileSchema>;
export type GetProcessedFileParamsSchemaT = z.infer<
  typeof GetProcessedFileParamsSchema
>;
export type GetProcessedFileBodySchemaT = z.infer<
  typeof GetProcessedFileBodySchema
>;

export const validateFileUpdateStatus = validateRequest({
  params: UpdateFileStatusParamSchema,
  body: UpdateFileStatusBodySchema,
});

export const validateFileQueueUpdateStatus = validateRequest({
  params: UpdateFileQueueStatusParamSchema,
  body: UpdateFileQueueStatusBodySchema,
});

export const validatePushFile = validateRequest({
  body: CreateFileSchema,
});

export const validateUpdateFile = validateRequest({
  body: UpdateFileSchema,
});

export const validateAddCommentsToFile = validateRequest({
  body: AddCommentsToFileSchema,
});

export const validateProcessedApi = validateRequest({
  params: GetProcessedFileParamsSchema,
  body: GetProcessedFileBodySchema,
});
