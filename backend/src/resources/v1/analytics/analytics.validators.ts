import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const GetAccuracyReportsSchema = z.object({
  projectId: z
    .string({
      required_error: 'projectId is required',
    })
    .refine(isValidObjectId, () => ({
      message: 'projectId is invalid',
    })),
  docType: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  limit: z.string().optional(),
  page: z.string().optional(),
});

export type GetAccuracyReportsSchemaT = z.infer<
  typeof GetAccuracyReportsSchema
>;

export const validateGetReports = validateRequest({
  query: GetAccuracyReportsSchema,
});
