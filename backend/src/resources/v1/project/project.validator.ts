import { isValidObjectId } from 'mongoose';
import z from 'zod';
import { validateRequest } from 'zod-express-middleware';

const MultipartSchema = z.object({
  name: z.string(),
  groupofMultipart: z.boolean(),
  orientation: z.enum(['vertical', 'horizontal']),
});

const FieldSchema = z.object({
  key: z.string(),
  name: z.string(),
  type: z.string(),
  dependencydropdownvaluesetId: z
    .string()
    .refine(isValidObjectId, () => ({
      message: 'Invalid dependency dropdown value Id',
    }))
    .optional(),
  nondependencydropdownvaluesetId: z
    .string()
    .refine(isValidObjectId, () => ({
      message: 'Invalid non dependency dropdown value Id',
    }))
    .optional(),
  multipartName: z.string(),
  section: z.string(),
  mandatory: z.boolean(),
  AIsupportedField: z.boolean(),
  customValidation: z.string().optional(),
});

const DocumentSchema = z.object({
  docType: z.string(),
  multipart: z.array(FieldSchema).optional(),
  fields: z.array(MultipartSchema).optional(),
  customValidation: z.string().optional(),
});

const MetadataAssignmentSchema = z.object({
  property: z.string(),
  values: z.array(z.string()),
  users: z.array(z.string()),
  allocationUsers: z.string().optional().default(''),
});

// ----- GET PROJECTS -----
const GetProjectsSchema = z.object({
  q: z
    .string({
      description: 'search query',
    })
    .optional(),
  limit: z.string().optional(),
  page: z.string().optional(),
  sortBy: z.string().optional(),
  created: z.string().optional(),
  organizationId: z.string().optional(),
});

// ----- CREATE PROJECT -----
const CreateProjectsSchema = z
  .object({
    name: z.string(),
    description: z.string(),
    isDeleted: z.boolean().optional(),
    isReferenceFileUrl: z.boolean().optional(),
    organizationId: z.string(),
    assignedUsers: z.array(
      z.string().refine(isValidObjectId, () => ({
        message: 'Org Id not valid',
      }))
    ),
    projectConfiguration: z.array(DocumentSchema).optional(),
    metadataAssignment: MetadataAssignmentSchema.optional(),
  })
  .strict();

// ----- DELETE PROJECT -----
const DeleteProjectParamsSchema = z.object({
  orgId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid org Id',
  })),
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  userId: z
    .string()
    .refine(isValidObjectId, () => ({
      message: 'Invalid user id',
    }))
    .optional(),
});

// ----- UPDATE PROJECT ----

const UpdateProjectSchema = z
  .object({
    name: z.string().optional(),
    description: z.string().optional(),
    organizationId: z
      .string()
      .refine(isValidObjectId, () => ({
        message: 'Org Id not valid',
      }))
      .optional(),
    assignedUsers: z
      .array(
        z.string().refine(isValidObjectId, () => ({
          message: 'Org Id not valid',
        }))
      )
      .optional(),
    projectConfiguration: z.array(DocumentSchema).optional(),
    metadataAssignment: z.array(MetadataAssignmentSchema).optional(),
  })
  .strict();

const UpdateProjectParamsSchema = z.object({
  orgId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  userId: z
    .string()
    .refine(isValidObjectId, () => ({
      message: 'Invalid user id',
    }))
    .optional(),
});

// ----- UPDATE PROJECT ----
const GetProjectParamsSchema = z.object({
  orgId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
});

// ----- UPDATE PROJECT CONFIGURATION----
const UpdateProjectConfigurationParamsSchema = z.object({
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  documentId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
});

const UpdateProjectConfigurationSchema = DocumentSchema;

// ----- GET PROJECT CONFIGURATION ----
const GetProjectConfigurationParamsSchema = z.object({
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
  documentId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
});

// ----- GET METADATA AVAILABLE----
const GetMetadataAvailanbleParamsSchema = z.object({
  projectId: z.string().refine(isValidObjectId, () => ({
    message: 'invalid project Id',
  })),
});

export type MetadatAssignmentT = z.infer<typeof MetadataAssignmentSchema>;

export type GetProjectsSchemaT = z.infer<typeof GetProjectsSchema>;
export type CreateProjectsSchemaT = z.infer<typeof CreateProjectsSchema>;
export type DeleteProjectParamsSchemaT = z.infer<
  typeof DeleteProjectParamsSchema
>;
export type UpdateProjectParamsSchemaT = z.infer<
  typeof UpdateProjectParamsSchema
>;
export type UpdateProjectSchemaT = z.infer<typeof UpdateProjectSchema>;
export type GetProjectParamsSchemaT = z.infer<typeof GetProjectParamsSchema>;
export type GetProjectConfigurationParamsSchemaT = z.infer<
  typeof GetProjectConfigurationParamsSchema
>;
export type UpdateProjectConfigurationParamsSchemaT = z.infer<
  typeof UpdateProjectConfigurationParamsSchema
>;
export type UpdateProjectConfigurationSchemaT = z.infer<
  typeof UpdateProjectConfigurationSchema
>;
export type GetMetadataAvailableParamsSchemaT = z.infer<
  typeof GetMetadataAvailanbleParamsSchema
>;

export const validateGetProjects = validateRequest({
  query: GetProjectsSchema,
});

export const validateCreateProject = validateRequest({
  body: CreateProjectsSchema,
});

export const validateDeleteProject = validateRequest({
  params: DeleteProjectParamsSchema,
});

export const validateUpdateProject = validateRequest({
  params: UpdateProjectParamsSchema,
  body: UpdateProjectSchema,
});

export const validateGetProject = validateRequest({
  params: GetProjectParamsSchema,
});

export const validateGetProjectConfiguration = validateRequest({
  params: GetProjectConfigurationParamsSchema,
});

export const validateUpdateProjectConfiguration = validateRequest({
  params: UpdateProjectConfigurationParamsSchema,
});

export const validateGetAvailableMetadata = validateRequest({
  params: GetMetadataAvailanbleParamsSchema,
});
