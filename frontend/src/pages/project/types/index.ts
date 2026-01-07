import z from 'zod';
import { OrganizationT, UsersT } from '../../users/types';
import { AxiosError } from 'axios';
import { IMetadataAssignment, IProject } from './project';

export interface FieldsT {
  key: string;
  name: string;
  type: string;
  fieldFormat?: string;
  dependencydropdownvaluesetId?: {
    json_dropdown_value_id: string;
    path?: string[];
  };
  nondependencydropdownvaluesetId?: {
    dropdown_value_id: string;
  };
  value?: string[];
  mandatory: boolean;
  isAIBuildIn: boolean;
  hidden: boolean;
  formulaDerived: boolean;
  readOnly: boolean;
  customValidation: string;
  allowAddOption?: boolean;
  isDeleted?: boolean;
}

export interface FieldsConfigurationT {
  type: string;
  name?: string;
  key?: string;
  // groupOfMultipart: boolean;
  pageSpecific?: boolean;
  orientation: string;
  fields: FieldsT[];
  isDeleted?: boolean;
}

export interface DocumentTypeT {
  _id?: string;
  docType: string;
  description: string;
  organization?: string[];
  fieldsConfiguration: FieldsConfigurationT[];
  isDeleted?: boolean;
}

// ------CREATE PROJECT -----
export interface CreateProjectRequestT {
  name: string;
  description: string;
  organizationId: string;
  assignedUsers?: string[];
  projectConfiguration: DocumentTypeT[];
}

export interface CreateProjectRequestData {
  name: string;
  description: string;
  organizationId: string;
  assignedUsers?: Partial<UsersT>[];
}

export interface CreateProjectResponseT {
  message: string;
  data: Project;
}

export interface CreateProjectRequestErrorT extends AxiosError { }

// -----GET PROJECTS------
export interface GetProjectsRequestT {
  limit: number;
  page: number;
  q?: string;
  organizationId?: string;
  created?: Date;
}

export interface GetCompletedRequestT {
  projectId: string;
  limit: number;
  page: number;
  q?: string;
  created?: Date;
}

export interface GetProjectsResponseT {
  docs: ProjectDashboard[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface GetCompletedResponseT {
  data: {
    docs: CompletedDashboard[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
  };
}

// -----GET PROJECT------
export interface GetProjectRequestT {
  projectId: string;
  organizationId: string;
}

export interface GetProjectResponseT {
  _id: string;
  name: string;
  description: string;
  assignedUsers: UsersT[];
  organizationId: OrganizationT;
  projectConfiguration: [];
  createdAt: Date;
  updatedAt: string;
  metadataAssignment: [];
}

export interface ReviewDashboard {
  _id: string;
  name: string;
  latest_status_set_by: UsersT | null;
  isConsumed: boolean;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetReviewRequestT {
  projectId: string;
  limit: number;
  page: number;
  q?: string;
  created?: Date;
}

export interface GetReviewResponseT {
  data: {
    docs: ReviewDashboard[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
  };
}
// -----GET PENDING FILES------
export interface PendingDashboard {
  _id: string;
  name: string;
  isConsumed: boolean;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
export interface GetPendingFilesRequestT {
  projectId: string;
  limit: number;
  page: number;
  q?: string;
  created?: Date;
}

export interface GetPendingFilesResponseT {
  data: {
    docs: PendingDashboard[];
    totalDocs: number;
    limit: number;
  };
}

// ----DELETE PROJECT-----
export interface DeleteProjectRequestT {
  organizationId: string;
  projectId: string;
}

export interface DeleteProjectResponseT {
  message: string;
}

// ----UPDATE PROJECT-----
export interface UpdateProjectRequestT {
  organizationId: string;
  projectId: string;
  data: Partial<IProject>;
}

// -----GET USER-------
export interface GetUserDetailsResponseT {
  _id: string;
  display_name: string;
  email: string;
  role: string;
  organizationIds: OrganizationT[];
}

export interface fetchProjectsParam {
  pageParam?: number;
}

export interface OptionT {
  label: string;
  value: string;
  disabled?: boolean;
  id?: string;
  dropdownOptions?: string[];
  selectedDropdownOption?: string;
}

// -----GET DOCUMENT TYPES PAGINATED ------
export interface GetDocumentTypesPaginatedReqT {
  limit: number;
  page: number;
  q?: string;
  created?: Date;
}

export interface GetDocumentTypesPaginatedResT {
  docs: DocumentTypeT[];
  totalResults: number;
  limit: number;
  totalPages: number;
  page: number;
}

export interface fetchDocumentsParam {
  pageParam?: number;
}
// export interface UserT {
//   name: string;
//   role: string;
// }

// export interface OrganizationT {
//   _id: string;
//   name: string;
//   description: string;
//   isDeleted: boolean;
// }

//FORM CREATE DOCUMENT TYPE CONFIGURATION

export const FieldsSchema = z.object({
  key: z.string().min(1, 'Required'),
  name: z.string().min(1, 'Required'),
  type: z.string().min(1, 'Required'),
  fieldFormat: z.string().optional(),
  dependencydropdownvaluesetId: z
    .object({
      json_dropdown_value_id: z.string(),
      path: z.array(z.string()).optional(),
    })
    .optional(),
  nondependencydropdownvaluesetId: z
    .object({
      dropdown_value_id: z.string(),
    })
    .optional(),
  value: z.array(z.string()).optional(),
  mandatory: z.boolean().default(false),
  isAIBuildIn: z.boolean().default(false),
  hidden: z.boolean().default(false),
  formulaDerived: z.boolean().default(false),
  allowAddOption: z.boolean().default(false).optional(),
  readOnly: z.boolean().default(false),
  customValidation: z.string().default(''),
  isDeleted: z.boolean().optional(),
});

export const FieldsConfigurationSchema = z
  .object({
    _id: z.string().optional(),
    type: z.string().min(1, 'required'),
    name: z.string().optional(),
    key: z.string().optional(),
    // groupOfMultipart: z.boolean().default(false),
    pageSpecific: z.boolean().optional(),
    orientation: z.string().min(1),
    fields: z.array(FieldsSchema).min(1),
    isDeleted: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (
        data.type !== 'single' &&
        (data.name === undefined || data.name.length === 0)
      ) {
        return false;
      } else {
        return true;
      }
    },
    {
      message: 'Required',
      path: ['name'],
    }
  )
  .refine(
    (data) => {
      if (
        data.type !== 'single' &&
        (data.key === undefined || data.key?.length === 0)
      ) {
        return false;
      } else {
        return true;
      }
    },
    {
      message: 'Required',
      path: ['key'],
    }
  )
  .refine(
    (data) => {
      if (data.type !== 'single' && data.pageSpecific === undefined) {
        return false;
      } else {
        return true;
      }
    },
    {
      message: 'Required',
      path: ['pageSpecific'],
    }
  )
  .superRefine((data, control) => {
    if (data.type === 'single' && data.fields.length !== 1) {
      for (let i = 1; i < data.fields.length; i++) {
        control.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Multiple fields recognized for type single',
          path: ['fields', i, 'key'],
        });
        control.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Multiple fields recognized for type single',
          path: ['fields', i, 'name'],
        });
        control.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Multiple fields recognized for type single',
          path: ['fields', i, 'type'],
        });
      }
    }
  });

export const DocumentTypeSchema = z
  .object({
    _id: z.string().optional(),
    docType: z.string().min(1, 'This field is required'),
    description: z.string().min(1, 'This field is required'),
    organization: z.array(z.string()).optional(),
    fieldsConfiguration: z
      .array(FieldsConfigurationSchema)
      .min(1, 'Requires atleast one field configuration'),
  })
  .superRefine((data, control) => {
    const allKeys: Map<string, (string | number)[]> = new Map();
    const duplicateKeysPath: { path: (string | number)[]; key: string }[] = [];
    const duplicateKeys: Set<string> = new Set();

    data.fieldsConfiguration.forEach((fieldsConfiguration, configIndex) => {
      if (
        fieldsConfiguration.type === 'multipart' ||
        fieldsConfiguration.type === 'collection'
      ) {
        if (fieldsConfiguration.key) {
          if (allKeys.has(fieldsConfiguration.key)) {
            duplicateKeysPath.push({
              path: ['fieldsConfiguration', configIndex, 'key'],
              key: fieldsConfiguration.key,
            });
            duplicateKeys.add(fieldsConfiguration.key);
          } else {
            //allKeys.add(fieldsConfiguration.key);
            allKeys.set(fieldsConfiguration.key, [
              'fieldsConfiguration',
              configIndex,
              'key',
            ]);
          }
        }
      }

      fieldsConfiguration.fields.forEach((field, fieldIndex) => {
        if (allKeys.has(field.key)) {
          duplicateKeysPath.push({
            path: [
              'fieldsConfiguration',
              configIndex,
              'fields',
              fieldIndex,
              'key',
            ],
            key: field.key,
          });
          duplicateKeys.add(field.key);
        } else {
          //allKeys.add(field.key);
          allKeys.set(field.key, [
            'fieldsConfiguration',
            configIndex,
            'fields',
            fieldIndex,
            'key',
          ]);
        }
      });
    });

    if (duplicateKeys.size) {
      duplicateKeys.forEach((key) => {
        const dupPath = allKeys.get(key);
        control.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate key ${key}`,
          path: dupPath,
        });
      });
    }

    duplicateKeysPath.forEach((dup) => {
      control.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate key ${dup.key}`,
        path: dup.path,
      });
    });
  });

//CREATE DOCUMENT TYPE
export interface CreateDocumentTypeRequestT extends DocumentTypeT { }
export interface CreateDocumentTypeResponseT extends DocumentTypeT {
  _id: string;
}

export type CreateDocumentTypeSchemaT = z.infer<typeof DocumentTypeSchema>;

export const CreateDocumentTypeSchema = DocumentTypeSchema;

//GET DOCUMENT TYPE
export interface GetAllDocumentTypesRequestT extends Request { }
export type GetAllDocumentTypesResponseT = DocumentTypeT[];

export interface ProjectConfigurationT {
  _id: string;
  docType: string;
  description: string;
  organization: OrganizationT[];
  fieldConfiguration: unknown[];
  isDeleted: boolean;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  pending: string;
  inReview: string;
  completed: string;
  assignedUsers: string[];
  projectConfiguration: ProjectConfigurationT[];
  organizationId: OrganizationT;
  createdAt: Date;
}

export interface ProjectDashboard {
  _id: string;
  name: string;
  description: string;
  pending: string;
  inReview: string;
  completed: string;
  assignedUsers: UsersT[];
  organizationId: OrganizationT;
  createdAt: Date;
  fileCount: {
    pending: number;
    inreview: number;
    completed: number;
  };
  metadataAssignment: IMetadataAssignment[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  projectConfiguration: any;
  live_users: number;
}

export interface CompletedDashboard {
  _id: string;
  name: string;
  latest_status_set_by: UsersT | null;
  isConsumed: boolean;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

//FORM CREATE PROJECT SCHEMA
export const ProjectSchema = z.object({
  _id: z.string().optional(),
  name: z.string().min(1),
  description: z.string().min(1),
  organizationId: z.string().min(1),
  assignedUsers: z.array(z.string()).optional(),
  // projectConfiguration: z.array(DocumentTypeSchema).min(1),
  projectConfiguration: z.array(z.any()).optional(),
});

export const ImportProjectSchema = z
  .object({
    name: z.string().min(1),
    description: z.string().min(1),
    projectConfiguration: z.array(DocumentTypeSchema).min(1),
  })
  .strict();

//

export type ProjectSchemaT = z.infer<typeof ProjectSchema>;

export type DocumentTypeSchemaT = z.infer<typeof DocumentTypeSchema>;

export interface GetProjectConfigurationReqT {
  projectId: string;
  documentId: string;
}

export interface GetProjectConfigurationResT
  extends Omit<ProjectSchemaT, 'projectConfiguration'> {
  _id: string;
  projectConfiguration: DocumentTypeSchemaT;
}

export interface UpdateProjectConfigurationReqParamsT {
  projectId: string;
  documentId: string;
}

export interface UpdateProjectConfigurationReqT
  extends Partial<CreateDocumentTypeSchemaT> { }

export interface UpdateProjectConfigurationResT {
  message: string;
}
