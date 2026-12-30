import { z } from 'zod';
import { EG_MOBILE } from '../common/validation/checkout.js';
import { PasswordSchema } from '../common/validation/password.js';
import { REQUESTABLE_ROLES } from '../auth/permissions.js';

const OptionalPhoneSchema = z
  .union([
    z.string().trim().regex(EG_MOBILE, 'Enter a valid Egyptian mobile number'),
    z.literal(''),
  ])
  .optional()
  .default('');

export const CreateUserSchema = z.object({
  name: z.string().trim().min(2, 'Please enter the full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(120),
  phone: OptionalPhoneSchema,
  role: z.enum(REQUESTABLE_ROLES, { message: 'Choose a valid role' }),
  password: PasswordSchema,
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

export const UpdateUserStatusSchema = z.object({
  status: z.enum(['active', 'suspended'], { message: 'Choose a valid account status' }),
});

export type UpdateUserStatusInput = z.infer<typeof UpdateUserStatusSchema>;
