import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const GetAuditLogSchema = z.object({
  user: z
    .string({
      description: 'search user',
    })
    .optional(),
  entity: z
    .string({
      description: 'search entity',
    })
    .optional(),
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

export type GetAuditLogSchemaT = z.infer<typeof GetAuditLogSchema>;

export const validateAuditLog = validateRequest({
  query: GetAuditLogSchema,
});
