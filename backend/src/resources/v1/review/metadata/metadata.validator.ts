import z from "zod";

const CreateProjectMetadataSchema = z.object({
    projectId: z.string(),
    metadata: z.record(z.string(), z.array(z.string()))
});

export type CreateProjectMetadataSchemaT = z.infer<typeof CreateProjectMetadataSchema>;