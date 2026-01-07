import { Types } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const CreatePageSchema = z.object({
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

export type CreatePageSchemaT = z.infer<typeof CreatePageSchema>;

export const validatePushFile = validateRequest({
  body: CreatePageSchema,
});
