import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { isMealPaused, monthSummary, paymentStatus, planMeals, type Meal, type PaymentStatus } from "@/lib/meals";
import { addDaysISO, daysBetween, monthStart, todayInDubai } from "@/lib/dates";
import { toNumber } from "@/lib/money";
import { buildDashboard, type Dashboard } from "@/lib/dashboard";

type DB = SupabaseClient<Database>;

/**
 * Data access. Every query filters by owner_id as a second layer on top of RLS.
 */
export async function getUnpaidCount(supabase: DB, ownerId: string): Promise<number> {
  const month = monthStart(todayInDubai());
  const [{ data: customers }, { data: payments }] = await Promise.all([
    supabase.from("customers").select("id, status, start_date, end_date, monthly_price").eq("owner_id", ownerId).eq("status", "ACTIVE"),
    supabase.from("payments").select("customer_id, for_month, amount").eq("owner_id", ownerId).eq("for_month", month),
  ]);
  return monthSummary(customers ?? [], payments ?? [], month).unpaidCount;
}

export type CustomerRow = Database["public"]["Tables"]["customers"]["Row"] & {
  pay: PaymentStatus;
  pausedTomorrow: Meal[];
  endsInDays: number | null;
};

/** Customers with this month's payment status, tomorrow's pauses and days until their plan ends. */
export async function getCustomerRows(supabase: DB, ownerId: string): Promise<CustomerRow[]> {
  const today = todayInDubai();
  const tomorrow = addDaysISO(today, 1);
  const month = monthStart(today);
  const [{ data: customers, error }, { data: pauses }, { data: payments }] = await Promise.all([
    supabase.from("customers").select("*").eq("owner_id", ownerId).order("name"),
    supabase.from("pauses").select("customer_id, date, meal").eq("owner_id", ownerId).eq("date", tomorrow),
    supabase.from("payments").select("customer_id, for_month, amount").eq("owner_id", ownerId).eq("for_month", month),
  ]);
  if (error) throw new Error("Could not load customers");
  return (customers ?? []).map((c) => {
    const paused = c.status === "ACTIVE" ? planMeals(c.meal_plan).filter((m) => isMealPaused(pauses ?? [], c.id, tomorrow, m)) : [];
    const ends = c.end_date ? daysBetween(today, c.end_date) : null;
    return { ...c, monthly_price: toNumber(c.monthly_price), pay: paymentStatus(c, payments ?? [], month), pausedTomorrow: paused, endsInDays: ends };
  });
}

export async function getDashboard(supabase: DB, ownerId: string): Promise<Dashboard> {
  const today = todayInDubai();
  const month = monthStart(today);
  const [{ data: customers, error }, { data: pauses }, { data: payments }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone, area, building_or_address, food_type, meal_plan, status, start_date, end_date, monthly_price")
      .eq("owner_id", ownerId),
    supabase.from("pauses").select("customer_id, date, meal").eq("owner_id", ownerId).eq("date", addDaysISO(today, 1)),
    supabase.from("payments").select("customer_id, for_month, amount, paid_on").eq("owner_id", ownerId).eq("for_month", month),
  ]);
  if (error) throw new Error("Could not load the dashboard");
  const rows = (customers ?? []).map((c) => ({ ...c, monthly_price: toNumber(c.monthly_price) }));
  return buildDashboard(rows, pauses ?? [], payments ?? [], today);
}
