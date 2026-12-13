"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { customerSchema, idSchema, pauseSchema } from "@/lib/schemas/customer";
import type { ActionResult } from "@/lib/schemas/auth";
import { addMonthsToDate } from "@/lib/customer-dates";
import { todayInDubai } from "@/lib/dates";

type Result<T = undefined> = ActionResult | ({ ok: true } & (T extends undefined ? object : { data: T }));

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}
const INVALID = "Please check the highlighted fields.";
const FAILED = "That did not save. Check your internet and try again.";

function refresh() {
  revalidatePath("/", "layout");
}

export async function createCustomer(input: unknown): Promise<Result<{ id: string }>> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID, fieldErrors: fieldErrors(parsed.error) };
  const { supabase, owner } = await requireOwner();
  const { data, error } = await supabase.from("customers").insert({ ...parsed.data, owner_id: owner.id }).select("id").single();
  if (error || !data) return { ok: false, error: FAILED };
  refresh();
  return { ok: true, data: { id: data.id } };
}

export async function updateCustomer(id: string, input: unknown): Promise<Result> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success || !idSchema.safeParse(id).success) {
    return { ok: false, error: INVALID, fieldErrors: parsed.success ? undefined : fieldErrors(parsed.error) };
  }
  const { supabase, owner } = await requireOwner();
  const { error } = await supabase.from("customers").update(parsed.data).eq("id", id).eq("owner_id", owner.id);
  if (error) return { ok: false, error: FAILED };
  refresh();
  return { ok: true };
}

export async function setCustomerStatus(id: string, status: "ACTIVE" | "STOPPED"): Promise<Result> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: FAILED };
  const { supabase, owner } = await requireOwner();
  // Only the status changes, so Restart brings back the same plan and end date.
  const { error } = await supabase.from("customers").update({ status }).eq("id", id).eq("owner_id", owner.id);
  if (error) return { ok: false, error: FAILED };
  refresh();
  return { ok: true };
}

/** Extends the plan by one month: from the current end date, or from today if there is none / it already passed. */
export async function renewCustomer(id: string): Promise<Result<{ endDate: string }>> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: FAILED };
  const { supabase, owner } = await requireOwner();
  const { data: c } = await supabase.from("customers").select("end_date").eq("id", id).eq("owner_id", owner.id).single();
  if (!c) return { ok: false, error: FAILED };
  const today = todayInDubai();
  const from = c.end_date && c.end_date >= today ? c.end_date : today;
  const endDate = addMonthsToDate(from, 1);
  const { error } = await supabase.from("customers").update({ end_date: endDate, status: "ACTIVE" }).eq("id", id).eq("owner_id", owner.id);
  if (error) return { ok: false, error: FAILED };
  refresh();
  return { ok: true, data: { endDate } };
}

export async function addPauses(input: unknown): Promise<Result<{ added: number }>> {
  const parsed = pauseSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? INVALID };
  const { supabase, owner } = await requireOwner();
  const { customerId, dates, meal } = parsed.data;
  const rows = dates.map((date) => ({ owner_id: owner.id, customer_id: customerId, date, meal }));
  const { data, error } = await supabase
    .from("pauses")
    .upsert(rows, { onConflict: "customer_id,date,meal", ignoreDuplicates: true })
    .select("id");
  if (error) return { ok: false, error: FAILED };
  refresh();
  return { ok: true, data: { added: data?.length ?? 0 } };
}

export async function removePause(id: string): Promise<Result> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: FAILED };
  const { supabase, owner } = await requireOwner();
  const { error } = await supabase.from("pauses").delete().eq("id", id).eq("owner_id", owner.id);
  if (error) return { ok: false, error: FAILED };
  refresh();
  return { ok: true };
}
