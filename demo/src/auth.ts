import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { fakeSupabase, tables } from "./db";

type Owner = Database["public"]["Tables"]["owners"]["Row"];

/** Stand-in for the real requireOwner(): the demo is always signed in as the Amaravati Mess owner. */
export async function requireOwner() {
  const supabase = fakeSupabase as unknown as SupabaseClient<Database>;
  const owner = structuredClone(tables.owners[0]) as Owner;
  return { supabase, owner };
}
