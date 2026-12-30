import { z } from "zod";
import { EG_MOBILE } from './checkout.js';

export const OrderLookupSchema = z.object({
  orderId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^ZA-[0-9A-HJKMNP-TV-Z]{8}$/, "Enter a valid order ID (e.g. ZA-7K2M9Q4T)"),
  phone: z.string().trim().regex(EG_MOBILE, "Enter the mobile number used for the order"),
});

export type OrderLookupInput = z.infer<typeof OrderLookupSchema>;
