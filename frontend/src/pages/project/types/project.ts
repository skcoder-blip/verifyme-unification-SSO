import { OrganizationT, UsersT } from '../../users/types';
import { DocumentTypeSchema, DocumentTypeSchemaT } from './documenttype';
import { CreateDocumentTypeSchemaT, DocumentTypeT } from './documenttype';
import { AxiosError } from 'axios';
import z from 'zod';

export interface IProject {
  _id: string;
  name: string;
  description: string;
  organizationId: string;
  assignedUsers: string[];
  metadataAssignment: IMetadataAssignment[];
  projectConfiguration: DocumentTypeT[];
}

export interface ProjectT {
  _id: string;
  name: string;
  description: string;
  pending: string;
  inReview: string;
  completed: string;
  assignedUsers: string[];
  organizationId: OrganizationT;
  createdAt: Date;
}

export interface IMetadataAssignment {
  _id?: string;
  property: string;
  values: string[];
  users: string[];
  allocationUsers: string;
}

export const ProjectSchema = z.object({
  _id: z.string().optional(),
  name: z.string().min(1),
  description: z.string().min(1),
  organizationId: z.string().min(1),
  assignedUsers: z.array(z.string()).optional(),
  projectConfiguration: z.array(DocumentTypeSchema).min(1),
});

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
  data?: ProjectT;
}

export interface CreateProjectRequestErrorT extends AxiosError {}

// -----GET PROJECTS------
export interface GetProjectsRequestT {
  limit: number;
  page: number;
  q?: string;
  organizationId?: string;
  created?: Date;
}

export interface GetProjectsResponseT {
  docs: ProjectT[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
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
  projectConfiguration: DocumentTypeT[];
  createdAt: Date;
  updatedAt: string;
  metadataAssignment: [];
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
  data: {
    name: string;
    description: string;
    assignedUsers?: string[];
    organizationId: string;
  };
}

// ----GET PROJECT CONFIGURATION-----
export interface GetProjectConfigurationReqT {
  projectId: string;
  documentId: string;
}

export interface GetProjectConfigurationResT
  extends Omit<ProjectSchemaT, 'projectConfiguration'> {
  _id: string;
  projectConfiguration: DocumentTypeSchemaT;
}

// ----UPDATE PROJECT CONFIGURATION-----
export interface UpdateProjectConfigurationReqParamsT {
  projectId: string;
  documentId: string;
}

export interface UpdateProjectConfigurationReqT
  extends Partial<CreateDocumentTypeSchemaT> {}

export interface UpdateProjectConfigurationResT {
  message: string;
}

// ----GET METADATA AVAILABLE-----
export interface GetMetadataAvailableReqT {
  projectId: string;
}

export interface GetMetadataAvailableResT {
  message: string;
  data: Record<string, string[]>;
}

// --GET FILEID METAALLOCATION -----
export interface GetFileAllocationReqT {
  projectId: string;
  queuename: string;
}

export interface GetFileAllocationResT {
  message: string;
  fileId: string | null;
}

export interface GetDropdownValuesReqT {
  projectId: string;
  docType: string;
}

export interface GetDropdownValuesResT {
  fileName: string;
  content: string | null;
}
export type ProjectSchemaT = z.infer<typeof ProjectSchema>;
