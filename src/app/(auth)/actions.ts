"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema, type ActionResult } from "@/lib/schemas/auth";

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export async function login(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { ok: false, error: error.code === "invalid_credentials" ? "Email or password is not right. Please try again." : "We could not sign you in. Please try again." };
  }
  redirect("/");
}

export async function signup(input: unknown): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { email, password, messName, ownerName } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { mess_name: messName, owner_name: ownerName } },
  });
  if (error) {
    if (error.code === "user_already_exists") return { ok: false, error: "This email already has an account. Try signing in." };
    if (error.code === "weak_password") return { ok: false, error: "Please choose a stronger password." };
    return { ok: false, error: "We could not create your account. Please try again." };
  }
  if (!data.session) {
    return { ok: false, error: "Account created. Check your email to confirm it, then sign in." };
  }
  redirect("/");
}

export async function loginDemo(): Promise<ActionResult> {
  const email = process.env.DEMO_OWNER_EMAIL;
  const password = process.env.DEMO_OWNER_PASSWORD;
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true" || !email || !password) {
    return { ok: false, error: "The demo is not set up on this server." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: "The demo account is not ready yet. Run the seed script first." };
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
