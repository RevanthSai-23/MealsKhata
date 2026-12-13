import type { Customer, MealPlan, Pause, PauseMeal, Payment } from "@/lib/database.types";
import { monthEnd, type ISODate } from "@/lib/dates";
import { toNumber } from "@/lib/money";

export const MEALS = ["BREAKFAST", "LUNCH", "DINNER"] as const;
export type Meal = (typeof MEALS)[number];

const PLAN_MEALS: Record<MealPlan, Meal[]> = {
  BREAKFAST: ["BREAKFAST"],
  LUNCH: ["LUNCH"],
  DINNER: ["DINNER"],
  BREAKFAST_LUNCH: ["BREAKFAST", "LUNCH"],
  LUNCH_DINNER: ["LUNCH", "DINNER"],
  BREAKFAST_LUNCH_DINNER: ["BREAKFAST", "LUNCH", "DINNER"],
};

export function planMeals(plan: MealPlan): Meal[] {
  return PLAN_MEALS[plan];
}

type CustomerLike = Pick<Customer, "id" | "status" | "start_date" | "end_date" | "meal_plan" | "food_type">;
type PauseLike = Pick<Pause, "customer_id" | "date" | "meal">;

/** ACTIVE, and the day falls between start_date and end_date (end may be empty = no end). */
export function coversDay(c: Pick<Customer, "status" | "start_date" | "end_date">, day: ISODate): boolean {
  return c.status === "ACTIVE" && c.start_date <= day && (c.end_date === null || c.end_date >= day);
}

export function isMealPaused(pauses: PauseLike[], customerId: string, day: ISODate, meal: Meal): boolean {
  return pauses.some((p) => p.customer_id === customerId && p.date === day && (p.meal === meal || p.meal === ("ALL" satisfies PauseMeal)));
}

export type MealCount = { veg: number; nonVeg: number; total: number };
export type DayPlan<C extends CustomerLike> = {
  byMeal: Record<Meal, MealCount>;
  total: number;
  veg: number;
  nonVeg: number;
  /** Customers who get at least one meal that day, with the meals they get. */
  deliveries: { customer: C; meals: Meal[] }[];
  /** Customers who would get a meal but paused at least one, with the meals they paused. */
  paused: { customer: C; meals: Meal[] }[];
};

/** How many meals to cook on a day: ACTIVE customers covering the day, whose plan has the meal, minus pauses. */
export function planForDay<C extends CustomerLike>(customers: C[], pauses: PauseLike[], day: ISODate): DayPlan<C> {
  const empty = (): MealCount => ({ veg: 0, nonVeg: 0, total: 0 });
  const byMeal: Record<Meal, MealCount> = { BREAKFAST: empty(), LUNCH: empty(), DINNER: empty() };
  const deliveries: DayPlan<C>["deliveries"] = [];
  const paused: DayPlan<C>["paused"] = [];

  for (const c of customers) {
    if (!coversDay(c, day)) continue;
    const got: Meal[] = [];
    const skipped: Meal[] = [];
    for (const meal of planMeals(c.meal_plan)) {
      if (isMealPaused(pauses, c.id, day, meal)) {
        skipped.push(meal);
        continue;
      }
      got.push(meal);
      const slot = byMeal[meal];
      if (c.food_type === "VEG") slot.veg++;
      else slot.nonVeg++;
      slot.total++;
    }
    if (got.length) deliveries.push({ customer: c, meals: got });
    if (skipped.length) paused.push({ customer: c, meals: skipped });
  }

  const veg = MEALS.reduce((s, m) => s + byMeal[m].veg, 0);
  const nonVeg = MEALS.reduce((s, m) => s + byMeal[m].nonVeg, 0);
  return { byMeal, total: veg + nonVeg, veg, nonVeg, deliveries, paused };
}

/* ---------------- payments ---------------- */

type PaymentLike = Pick<Payment, "customer_id" | "for_month" | "amount">;
type BillableCustomer = Pick<Customer, "id" | "status" | "start_date" | "end_date" | "monthly_price">;

/** Customers who owe for this month: ACTIVE and their plan overlaps the month at all. */
export function billableInMonth<C extends BillableCustomer>(customers: C[], month: ISODate): C[] {
  const last = monthEnd(month);
  return customers.filter((c) => c.status === "ACTIVE" && c.start_date <= last && (c.end_date === null || c.end_date >= month));
}

export type PaymentStatus = { due: number; paid: number; remaining: number; isPaid: boolean; isPartial: boolean };

/** A customer is "paid" for a month when the sum of payments for that month is at least their monthly price. */
export function paymentStatus(c: BillableCustomer, payments: PaymentLike[], month: ISODate): PaymentStatus {
  const due = toNumber(c.monthly_price);
  const paid = payments.filter((p) => p.customer_id === c.id && p.for_month === month).reduce((s, p) => s + toNumber(p.amount), 0);
  const isPaid = paid >= due;
  return { due, paid, remaining: Math.max(0, due - paid), isPaid, isPartial: !isPaid && paid > 0 };
}

export type MonthSummary = { expected: number; collected: number; pending: number; paidCount: number; unpaidCount: number };

export function monthSummary(customers: BillableCustomer[], payments: PaymentLike[], month: ISODate): MonthSummary {
  let expected = 0, collected = 0, paidCount = 0;
  for (const c of billableInMonth(customers, month)) {
    const s = paymentStatus(c, payments, month);
    expected += s.due;
    collected += Math.min(s.paid, s.due);
    if (s.isPaid) paidCount++;
  }
  const billable = billableInMonth(customers, month).length;
  return { expected, collected, pending: expected - collected, paidCount, unpaidCount: billable - paidCount };
}
