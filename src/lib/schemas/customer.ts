import { z } from "zod";
import { Constants } from "@/lib/database.types";
import { formatUaePhone, normalizeUaePhone } from "@/lib/phone";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");

export const AREAS = [
  "Hamdan Street",
  "Electra Street",
  "Khalidiyah",
  "Al Najda",
  "Tourist Club Area",
  "Al Wahda",
  "Mussafah",
  "Al Reem Island",
] as const;

export const customerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the customer's name").max(80, "Keep it under 80 letters"),
    phone: z
      .string()
      .trim()
      .min(1, "Enter a phone number")
      .refine((v) => normalizeUaePhone(v) !== null, "Enter a UAE number, like 050 123 4567")
      .transform((v) => formatUaePhone(v)),
    area: z.string().trim().min(2, "Enter the area").max(60, "Keep it under 60 letters"),
    building_or_address: z.string().trim().max(120, "Keep it under 120 letters").optional().transform((v) => v || null),
    food_type: z.enum(Constants.public.Enums.food_type, { error: "Choose veg or non-veg" }),
    meal_plan: z.enum(Constants.public.Enums.meal_plan, { error: "Choose a meal plan" }),
    monthly_price: z
      .string()
      .trim()
      .min(1, "Enter the monthly price")
      .regex(/^\d+(\.\d{1,2})?$/, "Enter a number, like 450")
      .transform(Number)
      .refine((n) => n <= 100000, "That price looks too high"),
    start_date: isoDate,
    end_date: z.union([isoDate, z.literal("")]).optional().transform((v) => v || null),
    notes: z.string().trim().max(500, "Keep notes under 500 letters").optional().transform((v) => v || null),
  })
  .refine((v) => !v.end_date || v.end_date >= v.start_date, { path: ["end_date"], message: "End date must be after the start date" });

export type CustomerFormInput = z.input<typeof customerSchema>;
export type CustomerFormOutput = z.output<typeof customerSchema>;

export const pauseSchema = z.object({
  customerId: z.uuid(),
  dates: z.array(isoDate).min(1, "Pick at least one day").max(31, "Pick 31 days or fewer"),
  meal: z.enum(Constants.public.Enums.pause_meal),
});
export type PauseInput = z.infer<typeof pauseSchema>;

export const idSchema = z.uuid();
