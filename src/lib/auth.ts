import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in owner, verified against Supabase Auth. Redirects to /login if there is none.
 * A session without an owner row is cleared via /auth/signout.
 * Wrapped in React `cache` so one request only checks once.
 */
export const requireOwner = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: owner, error } = await supabase.from("owners").select("*").eq("id", userId).single();
  // Signed in, but no owner (e.g. the account was removed): clear the session first, or /login and / loop.
  if (error || !owner) redirect("/auth/signout");
  return { supabase, owner };
});
