import z from 'zod';

// ----- GET ORGS -----
const GetOrgsSchema = z.object({
  q: z
    .string({
      description: 'search query',
    })
    .optional(),
  limit: z.string().optional(),
  page: z.string().optional(),
  sortBy: z.string().optional(),
});


export type GetOrgsSchemaT = z.infer<typeof GetOrgsSchema>;