import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email, like name@example.com").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = z.object({
  messName: z.string().trim().min(2, "Enter your mess name").max(80, "Keep it under 80 letters"),
  ownerName: z.string().trim().min(2, "Enter your name").max(80, "Keep it under 80 letters"),
  email: z.email("Enter a valid email, like name@example.com").trim().toLowerCase(),
  password: z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters"),
});
export type SignupInput = z.infer<typeof signupSchema>;

/** Result shape every server action returns, so forms can show friendly errors. */
export type ActionResult = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> };
