import { z } from 'zod';
import { REQUESTABLE_ROLES } from '../auth/permissions.js';
import { EG_MOBILE } from '../common/validation/checkout.js';

export const AccountRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(120),
  phone: z.string().trim().regex(EG_MOBILE, 'Enter a valid Egyptian mobile number'),
  requestedRole: z.enum(REQUESTABLE_ROLES, { message: 'Choose a valid role' }),
  organization: z.string().trim().max(120).optional().default(''),
  reason: z
    .string()
    .trim()
    .min(10, 'Tell us a little more about your request (at least 10 characters)')
    .max(800),
});

export const RejectAccountRequestSchema = z.object({
  note: z.string().trim().max(500, 'Keep the note under 500 characters').optional().default(''),
});

export type AccountRequestInput = z.infer<typeof AccountRequestSchema>;
