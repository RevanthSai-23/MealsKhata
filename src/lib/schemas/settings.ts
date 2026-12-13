import { z } from "zod";
import { formatUaePhone, normalizeUaePhone } from "@/lib/phone";

export const settingsSchema = z.object({
  messName: z.string().trim().min(2, "Enter your mess name").max(80, "Keep it under 80 letters"),
  ownerName: z.string().trim().min(2, "Enter your name").max(60, "Keep it under 60 letters"),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || normalizeUaePhone(v) !== null, "Enter a UAE number, like 050 123 4567")
    .transform((v) => (v ? formatUaePhone(v) : null)),
  cutoff: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a time"),
  template: z.string().trim().min(10, "The message is too short").max(500, "Keep the message under 500 letters"),
});
export type SettingsInput = z.input<typeof settingsSchema>;
export type SettingsOutput = z.output<typeof settingsSchema>;
