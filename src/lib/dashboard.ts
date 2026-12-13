import type { Customer, Payment } from "@/lib/database.types";
import { addDaysISO, dayOfMonth, daysBetween, monthEnd, monthStart, type ISODate } from "@/lib/dates";
import { billableInMonth, monthSummary, paymentStatus, planForDay, type DayPlan, type MonthSummary } from "@/lib/meals";
import { toNumber } from "@/lib/money";

export type DashCustomer = Pick<
  Customer,
  "id" | "name" | "area" | "building_or_address" | "food_type" | "meal_plan" | "status" | "start_date" | "end_date" | "monthly_price" | "phone"
>;
type PayRow = Pick<Payment, "customer_id" | "for_month" | "amount" | "paid_on">;
type PauseRow = { customer_id: string; date: string; meal: "BREAKFAST" | "LUNCH" | "DINNER" | "ALL" };

export type Dashboard = {
  today: ISODate;
  tomorrow: ISODate;
  month: ISODate;
  activeCount: number;
  tomorrowPlan: DayPlan<DashCustomer>;
  areasTomorrow: number;
  money: MonthSummary;
  /** One bar per billable customer: share of this month's price paid (0..1), most paid first. */
  bars: { id: string; name: string; ratio: number }[];
  unpaid: { id: string; name: string; remaining: number }[];
  endingSoon: { id: string; name: string; endDate: ISODate; inDays: number }[];
  /** Collected so far by each day of the month (index 0 = day 1), only up to today. */
  cumulative: number[];
  daysInMonth: number;
};

export function buildDashboard(customers: DashCustomer[], pauses: PauseRow[], payments: PayRow[], today: ISODate): Dashboard {
  const tomorrow = addDaysISO(today, 1);
  const month = monthStart(today);
  const end = monthEnd(month);
  const daysInMonth = dayOfMonth(end);
  const active = customers.filter((c) => c.status === "ACTIVE");
  const billable = billableInMonth(customers, month);
  const monthPays = payments.filter((p) => p.for_month === month).map((p) => ({ ...p, amount: toNumber(p.amount) }));

  const statuses = billable.map((c) => ({ c, s: paymentStatus(c, monthPays, month) }));
  const bars = statuses
    .map(({ c, s }) => ({ id: c.id, name: c.name, ratio: s.due > 0 ? Math.min(1, s.paid / s.due) : 1 }))
    .sort((a, b) => b.ratio - a.ratio || a.name.localeCompare(b.name));
  const unpaid = statuses
    .filter(({ s }) => !s.isPaid)
    .map(({ c, s }) => ({ id: c.id, name: c.name, remaining: s.remaining }))
    .sort((a, b) => b.remaining - a.remaining);

  const endingSoon = active
    .filter((c) => c.end_date && c.end_date >= today && daysBetween(today, c.end_date) <= 7)
    .map((c) => ({ id: c.id, name: c.name, endDate: c.end_date as string, inDays: daysBetween(today, c.end_date as string) }))
    .sort((a, b) => a.inDays - b.inDays);

  // Cumulative collection, counting each customer only up to what they owe this month (matches the summary).
  const todayIndex = dayOfMonth(today) - 1;
  const daily = new Array<number>(daysInMonth).fill(0);
  const dueById = new Map(statuses.map(({ c, s }) => [c.id, s.due]));
  const paidSoFar = new Map<string, number>();
  for (const p of [...monthPays].sort((a, b) => a.paid_on.localeCompare(b.paid_on))) {
    const due = dueById.get(p.customer_id);
    if (due === undefined) continue;
    const already = paidSoFar.get(p.customer_id) ?? 0;
    const counted = Math.max(0, Math.min(p.amount, due - already));
    paidSoFar.set(p.customer_id, already + p.amount);
    if (!counted) continue;
    const idx = p.paid_on < month ? 0 : p.paid_on > end ? daysInMonth - 1 : dayOfMonth(p.paid_on) - 1;
    daily[Math.min(idx, todayIndex)] += counted;
  }
  const cumulative: number[] = [];
  daily.slice(0, todayIndex + 1).reduce((sum, v) => {
    cumulative.push(sum + v);
    return sum + v;
  }, 0);

  const tomorrowPlan = planForDay(customers, pauses, tomorrow);
  return {
    today,
    tomorrow,
    month,
    activeCount: active.length,
    tomorrowPlan,
    areasTomorrow: new Set(tomorrowPlan.deliveries.map((d) => d.customer.area.trim())).size,
    money: monthSummary(customers, monthPays, month),
    bars,
    unpaid,
    endingSoon,
    cumulative,
    daysInMonth,
  };
}
