import { z } from "zod";
import { EG_MOBILE } from './checkout.js';

export const ServiceRequestSchema = z.object({
  submissionId: z.string().uuid(),
  serviceId: z.string().min(1).max(60),
  requestType: z.enum(["service", "custom_order"]).default("service"),
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().regex(EG_MOBILE, "Enter a valid Egyptian mobile number"),
  email: z
    .union([z.string().trim().email("Enter a valid email").max(120), z.literal("")])
    .optional(),
  quantity: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().int().min(1).max(100000).optional(),
  ),
  description: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters)")
    .max(1000),
  honeypot: z.string().max(0, "Unexpected field"),
  openedAt: z.coerce.number(),
});

export type ServiceRequestInput = z.infer<typeof ServiceRequestSchema>;
