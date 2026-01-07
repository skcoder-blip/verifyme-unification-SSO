import { z } from 'zod';

// move this type to organization page
export type OrganizationT = {
  _id: string;
  allowedOrgs: string[];
  description: string;
  knownRapflowIntances: string[];
  name: string;
  settings: Record<string, number>;
};

export type MeResponseT = {
  display_name: string;
  email: string;
  isDeleted: boolean;
  role: string;
  forcePasswordReset: boolean;
  organizationIds: OrganizationT[];
};

export type UsersT = {
  _id: string;
  display_name: string;
  email: string;
  role: 'qc_lead' | 'org_admin' | 'qc_analyst' | 'superadmin';
  isEmailVerified: boolean;
  organizationIds: OrganizationT[];
  createdAt: string;
};

export const CreateUserSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .superRefine((val, ctx) => {
      if (/^[a-zA-Z_ ]*$/.test(val)) {
        return true;
      } else {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            'Display name must contain only alphabets and hyphens, no other special characters allowed.',
        });
      }
    }),
  email: z.string().email({ message: 'Email is required' }).optional(),
  role: z.string().min(1, 'Role is required'),
});

export const UploadDepedencyDropdownSchema = z.object({
  docType: z.string().min(1, 'Doctype is required'),
});

export type UploadDepedencyDropdownSchemaT = z.infer<
  typeof UploadDepedencyDropdownSchema
>;
export type CreateUserSchemaT = z.infer<typeof CreateUserSchema>;
export type Role = 'superadmin' | 'org_admin' | 'qc_lead' | 'qc_analyst';
