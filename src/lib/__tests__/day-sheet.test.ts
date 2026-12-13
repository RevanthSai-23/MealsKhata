import { describe, expect, it } from "vitest";
import { daySheetText, groupByArea, type SheetCustomer } from "@/lib/day-sheet";
import { planForDay } from "@/lib/meals";

const base = { status: "ACTIVE" as const, start_date: "2026-12-01", end_date: null, building_or_address: null };
const people: SheetCustomer[] = [
  { ...base, id: "1", name: "Ravi", area: "Electra Street", food_type: "NON_VEG", meal_plan: "LUNCH_DINNER", building_or_address: "Tower B" },
  { ...base, id: "2", name: "Anil", area: "Electra Street", food_type: "VEG", meal_plan: "LUNCH", building_or_address: "Tower A" },
  { ...base, id: "3", name: "Sita", area: "Khalidiyah", food_type: "VEG", meal_plan: "BREAKFAST_LUNCH_DINNER" },
];
const day = "2026-12-14";

describe("day sheet", () => {
  it("groups by area, busiest first, sorted by building", () => {
    const plan = planForDay(people, [], day);
    const groups = groupByArea(plan.deliveries);
    expect(groups.map((g) => [g.area, g.meals])).toEqual([["Electra Street", 3], ["Khalidiyah", 3]]);
    expect(groups[0].people.map((p) => p.customer.name)).toEqual(["Anil", "Ravi"]);
  });

  it("filters one meal and drops people without it", () => {
    const plan = planForDay(people, [], day);
    const groups = groupByArea(plan.deliveries, "BREAKFAST");
    expect(groups).toHaveLength(1);
    expect(groups[0].people[0].customer.name).toBe("Sita");
  });

  it("writes counts, pauses and deliveries without phone numbers", () => {
    const plan = planForDay(people, [{ customer_id: "1", date: day, meal: "LUNCH" }], day);
    const text = daySheetText(plan, { messName: "Amaravati Mess", day });
    expect(text).toContain("*Amaravati Mess · Monday, 14 December*");
    expect(text).toContain("Lunch: *2* (veg 2, non-veg 0)");
    expect(text).toContain("- Ravi: Lunch");
    expect(text).toContain("1. Anil [L] Veg, Tower A");
    expect(text).toContain("2. Ravi [D] Non-veg, Tower B");
    expect(text).not.toMatch(/\+?971/);
  });
});
