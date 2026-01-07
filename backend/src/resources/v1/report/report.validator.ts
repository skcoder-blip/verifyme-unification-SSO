import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const ReportSchema = z.object({
  orgIds: z
    .string({
      required_error: 'orgId is required',
    })
    .refine(
      (msg) => {
        const orgIds = msg.split(',');
        return orgIds.some((orgId) => isValidObjectId(orgId));
      },
      () => ({
        message: 'orgIds are invalid',
      })
    )
    .optional(),
  limit: z.string().optional(),
  page: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
});

export type ReportSchemaT = z.infer<typeof ReportSchema>;

export const validateReportRequest = validateRequest({
  query: ReportSchema,
});
