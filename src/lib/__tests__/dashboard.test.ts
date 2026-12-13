import { describe, expect, it } from "vitest";
import { buildDashboard, type DashCustomer } from "@/lib/dashboard";

const c = (id: string, price: number, extra: Partial<DashCustomer> = {}): DashCustomer => ({
  id, name: `C${id}`, phone: "+971 50 000 0000", area: "A", building_or_address: null, food_type: "VEG",
  meal_plan: "LUNCH", status: "ACTIVE", start_date: "2026-11-01", end_date: null, monthly_price: price, ...extra,
});

describe("dashboard", () => {
  const customers = [c("1", 400), c("2", 500), c("3", 300, { end_date: "2026-12-18" }), c("4", 300, { status: "STOPPED" })];
  const payments = [
    { customer_id: "1", for_month: "2026-12-01", amount: 400, paid_on: "2026-11-29" },
    { customer_id: "2", for_month: "2026-12-01", amount: 200, paid_on: "2026-12-05" },
    { customer_id: "2", for_month: "2026-12-01", amount: 900, paid_on: "2026-12-10" }, // overpaid: counts 300 more
  ];
  const d = buildDashboard(customers, [], payments, "2026-12-13");

  it("summarises money for active customers only", () => {
    expect(d.money).toMatchObject({ expected: 1200, collected: 900, pending: 300, paidCount: 2, unpaidCount: 1 });
  });
  it("builds a capped cumulative line up to today", () => {
    expect(d.cumulative).toHaveLength(13);
    expect(d.cumulative[0]).toBe(400); // paid before the month starts -> day 1
    expect(d.cumulative[4]).toBe(600);
    expect(d.cumulative[12]).toBe(900);
  });
  it("lists unpaid and plans ending within a week", () => {
    expect(d.unpaid.map((u) => u.id)).toEqual(["3"]);
    expect(d.endingSoon).toEqual([{ id: "3", name: "C3", endDate: "2026-12-18", inDays: 5 }]);
    expect(d.bars.map((b) => b.ratio)).toEqual([1, 1, 0]);
    expect(d.activeCount).toBe(3);
  });
});
