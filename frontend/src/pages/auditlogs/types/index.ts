export type OptionT = {
  id?: string;
  label: string;
  value: string;
  disabled?: boolean;
};

export type AuditT = {
  actionType: string;
  entityType: string;
  timestamp: Date;
  user: { display_name: string };
  organizationIds: { name: string }[];
  meta: {
    description: string;
  };
};
