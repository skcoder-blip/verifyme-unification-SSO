import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

// -------- CREATE API-KEY ------------------
const CreateApiKeySchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  organizationId: z.string(),
});

export type CreateApiKeySchemaT = z.infer<typeof CreateApiKeySchema>;

export const validateCreateApi = validateRequest({
  body: CreateApiKeySchema,
});
