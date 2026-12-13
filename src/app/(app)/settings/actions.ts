"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { settingsSchema } from "@/lib/schemas/settings";
import type { ActionResult } from "@/lib/schemas/auth";

export async function saveSettings(input: unknown): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const { supabase, owner } = await requireOwner();
  const v = parsed.data;
  const { error } = await supabase
    .from("owners")
    .update({ mess_name: v.messName, owner_name: v.ownerName, phone: v.phone, pause_cutoff_time: v.cutoff, reminder_template: v.template })
    .eq("id", owner.id);
  if (error) return { ok: false, error: "That did not save. Check your internet and try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}
