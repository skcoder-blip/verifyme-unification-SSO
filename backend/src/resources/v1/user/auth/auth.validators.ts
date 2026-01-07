import { z } from 'zod';
import { validateRequest } from 'zod-express-middleware';

const LoginUserSchema = z.object({
  email: z.string({
    required_error: 'Email is required',
  }),
  password: z.string({
    required_error: 'Password is required',
  }),
});

const UpdatePasswordSchema = z.object({
  newPassword: z.string({
    required_error: 'password is required',
  }),
  oldPassword: z.string({
    required_error: 'password is required',
  }),
});

const ForgetPasswordSchema = z.object({
  email: z.string({ required_error: 'email is required' }).email(),
});

export type LoginUserSchemaT = z.infer<typeof LoginUserSchema>;
export type UpdatePasswordSchemaT = z.infer<typeof UpdatePasswordSchema>;

export const validateLoginUser = validateRequest({
  body: LoginUserSchema,
});
export const validateUpdatePassword = validateRequest({
  body: UpdatePasswordSchema,
});
export const validateForgetPassword = validateRequest({
  body: ForgetPasswordSchema,
});
