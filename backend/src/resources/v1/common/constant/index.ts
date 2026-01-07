export const COLLECTIONS_NAMES = {
  ORGANIZATION: 'organization',
  USER: 'users',
  PROJECT: 'verifyme_projects',
  PAGE: 'pages',
  FILE: 'files',
  FIELD: 'fields',
  AUDITLOG: 'verifyme_auditLogs',
  REPORT: 'Report',
  API_KEY: 'ApiKey',
  ANALYTIC: 'verifyme_analytics',
  FILE_ACCURACY: 'verifyme_FileAccuracy',
  DOCTYPE_ACCURACY: 'verifyme_DoctypeAccuracy',
  FIELD_ACCURACY: 'verifyme_FieldAccuracy',
  SUPPORTED_DOCUMENTTYPE: 'supported_DocumentType',
  DEPENDENCY_DROPDOWN: 'dependency_Dropdown',
  NONDEPENDENCY_DROPDOWN: 'nondependency_Dropdown',
  PROJECT_METADATA: 'project_Metadata',
};

export const ROLES = {
  SUPER_ADMIN: 'superadmin',
  ORG_ADMIN: 'org_admin',
  QC_LEAD: 'qc_lead',
  QC_ANALYST: 'qc_analyst',
};

export const QUEUE_STATUS = {
  pending: 'pending',
  review: 'mark_for_review',
  completed: 'completed',
  parked: 'parked',
};

export const QUEUE_NAME = {
  AUDIT_LOG: 'audit_log_queue',
};

export const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  SUBMITTED: 'SUBMITTED',
  MARKED_FOR_REVIEW: 'MARKED FOR REVIEW',
  ADD: 'ADD',
  VERIFY_EMAIL: 'VERIFY EMAIL',
  RESET_PASSWORD: 'RESET PASSWORD',
  RESTORE: 'RESTORE',
  ASSIGNED: 'ASSIGNED',
  UNASSIGNED: 'UNASSIGNED',
  TIMEOUT: 'TIMEOUT',
  OTHER: 'OTHER',
};

export const ENTITY = {
  PROJECT: 'Project',
  PROJECT_DOCUMENT_TYPE: 'Project Document Type',
  USER: 'User',
  AUTH: 'Auth',
  DOCUMENT_TYPE: 'Document Type',
  QC_SCREEN: 'Qc Screen',
};

export const LENGTH = 20;
export const CHARACTER =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890';
