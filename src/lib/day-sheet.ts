import type { FoodType, MealPlan } from "@/lib/database.types";
import { MEALS, type DayPlan, type Meal } from "@/lib/meals";
import { dayLong } from "@/lib/dates";
import { t } from "@/lib/copy/en";

export type SheetCustomer = {
  id: string;
  name: string;
  area: string;
  building_or_address: string | null;
  food_type: FoodType;
  meal_plan: MealPlan;
  status: "ACTIVE" | "STOPPED";
  start_date: string;
  end_date: string | null;
};

export type AreaGroup<C> = { area: string; people: { customer: C; meals: Meal[] }[]; meals: number };

/** Deliveries grouped by area: busiest area first, people sorted by building then name. */
export function groupByArea<C extends { area: string; name: string; building_or_address: string | null }>(
  deliveries: { customer: C; meals: Meal[] }[],
  meal: Meal | "ALL" = "ALL",
): AreaGroup<C>[] {
  const map = new Map<string, AreaGroup<C>>();
  for (const d of deliveries) {
    const meals = meal === "ALL" ? d.meals : d.meals.filter((m) => m === meal);
    if (!meals.length) continue;
    const key = d.customer.area.trim();
    const g = map.get(key) ?? { area: key, people: [], meals: 0 };
    g.people.push({ customer: d.customer, meals });
    g.meals += meals.length;
    map.set(key, g);
  }
  const groups = [...map.values()];
  for (const g of groups) {
    g.people.sort((a, b) => (a.customer.building_or_address ?? "").localeCompare(b.customer.building_or_address ?? "") || a.customer.name.localeCompare(b.customer.name));
  }
  return groups.sort((a, b) => b.meals - a.meals || a.area.localeCompare(b.area));
}

const SHORT: Record<Meal, string> = { BREAKFAST: "B", LUNCH: "L", DINNER: "D" };

/** Plain text for WhatsApp: counts, paused people, then the delivery list by area. No phone numbers. */
export function daySheetText<C extends SheetCustomer>(plan: DayPlan<C>, opts: { messName: string; day: string; meal?: Meal | "ALL" }): string {
  const meal = opts.meal ?? "ALL";
  const lines: string[] = [`*${opts.messName} · ${dayLong(opts.day)}*`, ""];
  for (const m of MEALS) {
    if (meal !== "ALL" && m !== meal) continue;
    const c = plan.byMeal[m];
    if (!c.total) continue;
    lines.push(`${t.meal[m]}: *${c.total}* (veg ${c.veg}, non-veg ${c.nonVeg})`);
  }
  if (lines.length === 2) lines.push("No meals.");

  const paused = plan.paused.filter((p) => meal === "ALL" || p.meals.includes(meal));
  if (paused.length) {
    lines.push("", `*Paused (${paused.length})*`);
    for (const p of paused) lines.push(`- ${p.customer.name}: ${p.meals.map((m) => t.meal[m]).join(", ")}`);
  }

  const groups = groupByArea(plan.deliveries, meal);
  if (groups.length) {
    lines.push("", "*Deliveries*");
    for (const g of groups) {
      lines.push("", `_${g.area} (${g.meals})_`);
      g.people.forEach(({ customer: c, meals }, i) => {
        const where = c.building_or_address ? `, ${c.building_or_address}` : "";
        lines.push(`${i + 1}. ${c.name} [${meals.map((m) => SHORT[m]).join("+")}] ${c.food_type === "VEG" ? "Veg" : "Non-veg"}${where}`);
      });
    }
  }
  return lines.join("\n");
}
