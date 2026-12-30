import { z } from "zod";

/** Egyptian mobiles: 010/011/012/015 + 8 digits, with optional +20/0 prefix. */
export const EG_MOBILE = /^(?:\+?20|0)?1[0125]\d{8}$/;

export const CheckoutItemSchema = z.object({
  productId: z.string().min(1).max(60),
  size: z.string().max(10).optional().default(""),
  color: z.string().max(30).optional().default(""),
  qty: z.coerce.number().int().min(1).max(20),
});

export const CheckoutSchema = z.object({
  submissionId: z.string().uuid(),
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  phone: z.string().trim().regex(EG_MOBILE, "Enter a valid Egyptian mobile number"),
  email: z
    .union([z.string().trim().email("Enter a valid email").max(120), z.literal("")])
    .optional(),
  governorate: z.string().trim().min(2, "Choose a governorate").max(40),
  city: z.string().trim().min(2, "Enter your city or area").max(60),
  address: z.string().trim().min(8, "Enter a full street address").max(240),
  notes: z.string().trim().max(500).optional().default(""),
  paymentMethod: z.literal("cod"),
  honeypot: z.string().max(0, "Unexpected field"),
  openedAt: z.coerce.number(),
  items: z.array(CheckoutItemSchema).min(1, "Your cart is empty").max(30),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;

export type FormFieldErrors = Record<string, string[]>;

export function fieldErrorsFrom(error: z.ZodError): FormFieldErrors {
  const flattened = z.flattenError(error);
  return flattened.fieldErrors as FormFieldErrors;
}
