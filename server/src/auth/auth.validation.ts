import { z } from 'zod';
import { PasswordSchema } from '../common/validation/password.js';

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(120),
  password: z.string().min(1, 'Enter your password').max(128),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(128),
  newPassword: PasswordSchema,
});
