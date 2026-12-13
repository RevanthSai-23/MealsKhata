import { z } from "zod";
import { Constants } from "@/lib/database.types";

export const paymentSchema = z.object({
  customerId: z.uuid(),
  forMonth: z.string().regex(/^\d{4}-\d{2}-01$/, "Pick a month"),
  amount: z
    .string()
    .trim()
    .min(1, "Enter the amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a number, like 450")
    .transform(Number)
    .refine((n) => n > 0, "Amount must be more than 0")
    .refine((n) => n <= 100000, "That amount looks too high"),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the date"),
  method: z.enum(Constants.public.Enums.payment_method, { error: "Choose how they paid" }),
  notes: z.string().trim().max(200, "Keep the note under 200 letters").optional().transform((v) => v || null),
});
export type PaymentFormInput = z.input<typeof paymentSchema>;
export type PaymentFormOutput = z.output<typeof paymentSchema>;
