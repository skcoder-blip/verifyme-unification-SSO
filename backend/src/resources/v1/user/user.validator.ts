import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const CreateUserSchema = z.object({
  email: z
    .string({
      required_error: 'email is required',
    })
    .email({
      message: 'email should be in valid format',
    }),
  role: z.enum(['superadmin', 'org_admin', 'qc_lead', 'qc_analyst'], {
    required_error: 'role is required',
  }),

  orgIds: z.array(
    z.string().refine(isValidObjectId, () => ({
      message: 'orgId not valid',
    }))
  ),
  name: z.string({
    required_error: 'name is required',
  }),
});

const UpdateUserSchemaBody = z.object({
  name: z.string({
    required_error: 'name is required',
  }),
  role: z.enum(['superadmin', 'org_admin', 'qc_lead', 'qc_analyst'], {
    required_error: 'role is required',
  }),
  orgIds: z.array(
    z.string().refine(isValidObjectId, () => ({
      message: 'orgId not valid',
    }))
  ),
});

const UserIDSchemaParams = z.object({
  userId: z.string().refine(isValidObjectId, () => ({
    message: 'userId is invalid',
  })),
});

const DeleteUserSchemaParams = z.object({
  userId: z.string().refine(isValidObjectId, () => ({
    message: 'userId is invalid',
  })),
  orgId: z.string().refine(isValidObjectId, () => ({
    message: 'Org id is invalid',
  })),
});

const GetUsersSchema = z.object({
  q: z
    .string({
      description: 'search query',
    })
    .optional(),
  orgIds: z
    .string({
      required_error: 'orgId is required',
    })
    .refine(
      (msg) => {
        const orgIds = msg.split(',');
        return orgIds.some((orgId) => isValidObjectId(orgId));
      },
      () => ({
        message: 'orgIds are invalid',
      })
    )
    .optional(),
  limit: z.string().optional(),
  page: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sort: z.string().optional(),
  isEmailVerified: z.boolean().optional(),
});

const ResetPasswordSchema = z.object({
  _id: z.string().refine(isValidObjectId, () => ({
    message: 'User Id is invalid',
  })),

  orgId: z.string().refine(isValidObjectId, () => ({
    message: 'OrgId is not valid',
  })),
});

const RestoreUserSchema = z.object({
  userId: z
    .string({
      message: 'UserId is missing',
    })
    .refine(isValidObjectId, {
      message: 'UserId is invalid',
    }),
});

export type CreateUserSchemaT = z.infer<typeof CreateUserSchema>;
export type UpdateUserSchemaBodyT = z.infer<typeof UpdateUserSchemaBody>;
export type UpdateUserSchemaParamsT = z.infer<typeof UserIDSchemaParams>;
export type DeleteUserSchemaParamsT = z.infer<typeof DeleteUserSchemaParams>;
export type GetUsersSchemaT = z.infer<typeof GetUsersSchema>;
export type ResetPasswordSchemaT = z.infer<typeof ResetPasswordSchema>;
export type RestoreUserSchemaT = z.infer<typeof RestoreUserSchema>;

export const validateCreateUser = validateRequest({
  body: CreateUserSchema,
});
export const validateUpdateUser = validateRequest({
  body: UpdateUserSchemaBody,
  params: UserIDSchemaParams,
});
export const validateDeleteUser = validateRequest({
  params: DeleteUserSchemaParams,
});
export const validateGetUsers = validateRequest({
  query: GetUsersSchema,
});
export const validateResetPassword = validateRequest({
  query: ResetPasswordSchema,
});
export const validateRestoreUser = validateRequest({
  params: RestoreUserSchema,
});
