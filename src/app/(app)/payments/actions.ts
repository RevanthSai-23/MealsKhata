"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { paymentSchema } from "@/lib/schemas/payment";
import type { ActionResult } from "@/lib/schemas/auth";
import { addDaysISO, todayInDubai } from "@/lib/dates";

const FAILED = "That did not save. Check your internet and try again.";

export async function recordPayment(input: unknown): Promise<ActionResult> {
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const { customerId, forMonth, amount, paidOn, method, notes } = parsed.data;
  if (paidOn > addDaysISO(todayInDubai(), 1)) return { ok: false, error: "The date is in the future.", fieldErrors: { paidOn: "Pick today or an earlier day" } };

  const { supabase, owner } = await requireOwner();
  // The composite foreign key also stops a payment pointing at another owner's customer.
  const { error } = await supabase
    .from("payments")
    .insert({ owner_id: owner.id, customer_id: customerId, for_month: forMonth, amount, paid_on: paidOn, method, notes });
  if (error) return { ok: false, error: FAILED };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deletePayment(id: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(id).success) return { ok: false, error: FAILED };
  const { supabase, owner } = await requireOwner();
  const { error } = await supabase.from("payments").delete().eq("id", id).eq("owner_id", owner.id);
  if (error) return { ok: false, error: FAILED };
  revalidatePath("/", "layout");
  return { ok: true };
}
