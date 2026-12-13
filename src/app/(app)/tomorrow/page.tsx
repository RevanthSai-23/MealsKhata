import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { addDaysISO, daysBetween, todayInDubai, isPastCutoff } from "@/lib/dates";
import { planForDay } from "@/lib/meals";
import { TomorrowView } from "@/components/tomorrow/tomorrow-view";

export const metadata: Metadata = { title: "Tomorrow" };

/** ?date=yyyy-MM-dd, limited to a sensible window; anything else falls back to tomorrow. */
function pickDay(raw: string | string[] | undefined, today: string): string {
  const tomorrow = addDaysISO(today, 1);
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) return tomorrow;
  const diff = daysBetween(today, raw);
  return diff >= -31 && diff <= 92 ? raw : tomorrow;
}

export default async function TomorrowPage({ searchParams }: PageProps<"/tomorrow">) {
  const { supabase, owner } = await requireOwner();
  const today = todayInDubai();
  const day = pickDay((await searchParams).date, today);

  const [{ data: customers, error }, { data: pauses }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, area, building_or_address, food_type, meal_plan, status, start_date, end_date")
      .eq("owner_id", owner.id)
      .eq("status", "ACTIVE")
      .lte("start_date", day)
      .or(`end_date.is.null,end_date.gte.${day}`)
      .order("name"),
    supabase.from("pauses").select("customer_id, date, meal").eq("owner_id", owner.id).eq("date", day),
  ]);
  if (error) throw new Error("Could not load the day");

  return (
    <TomorrowView
      day={day}
      today={today}
      plan={planForDay(customers ?? [], pauses ?? [], day)}
      messName={owner.mess_name}
      cutoff={owner.pause_cutoff_time}
      cutoffPassed={isPastCutoff(owner.pause_cutoff_time)}
    />
  );
}
