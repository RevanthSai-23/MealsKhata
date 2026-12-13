import { describe, expect, it } from "vitest";
import { normalizeUaePhone, formatUaePhone } from "@/lib/phone";
import { planForDay, paymentStatus, monthSummary, billableInMonth } from "@/lib/meals";
import { isPastCutoff, todayInDubai, addMonthsISO, monthEnd } from "@/lib/dates";
import { fillTemplate, whatsappChatLink } from "@/lib/whatsapp";
import type { Customer } from "@/lib/database.types";

describe("normalizeUaePhone", () => {
  it.each([
    ["050 123 4567", "971501234567"],
    ["+971 50 123 4567", "971501234567"],
    ["00971501234567", "971501234567"],
    ["971501234567", "971501234567"],
    ["501234567", "971501234567"],
    ["02 123 4567", "97121234567"],
  ])("%s -> %s", (input, out) => expect(normalizeUaePhone(input)).toBe(out));
  it("rejects junk", () => {
    expect(normalizeUaePhone("12345")).toBeNull();
    expect(normalizeUaePhone("+44 7700 900123")).toBeNull();
  });
  it("formats for display", () => expect(formatUaePhone("0501234567")).toBe("+971 50 123 4567"));
});

describe("whatsapp", () => {
  it("builds an encoded wa.me link", () => {
    expect(whatsappChatLink("050 000 0012", "Hi Ravi & co")).toBe("https://wa.me/971500000012?text=Hi%20Ravi%20%26%20co");
  });
  it("fills the template", () => {
    expect(fillTemplate("Hi {name}, AED {amount} for {month}. {x}", { name: "Anil", amount: "450", month: "December 2026" })).toBe(
      "Hi Anil, AED 450 for December 2026. {x}",
    );
  });
});

describe("dates", () => {
  it("uses Dubai time for today", () => {
    // 21:30 UTC on 13 Dec is already 01:30 on 14 Dec in Dubai (UTC+4)
    expect(todayInDubai(new Date("2026-12-13T21:30:00Z"))).toBe("2026-12-14");
  });
  it("checks the pause cut-off in Dubai time", () => {
    expect(isPastCutoff("10:00", new Date("2026-12-13T05:59:00Z"))).toBe(false); // 09:59 Dubai
    expect(isPastCutoff("10:00:00", new Date("2026-12-13T06:00:00Z"))).toBe(true); // 10:00 Dubai
  });
  it("does month maths", () => {
    expect(addMonthsISO("2026-12-01", 1)).toBe("2027-01-01");
    expect(monthEnd("2027-02-01")).toBe("2027-02-28");
  });
});

const base: Omit<Customer, "id" | "meal_plan" | "food_type"> = {
  owner_id: "o", name: "x", phone: "0500000000", area: "Hamdan Street", building_or_address: null,
  monthly_price: 450, start_date: "2026-12-01", end_date: null, status: "ACTIVE", notes: null, created_at: "",
};
const c = (id: string, plan: Customer["meal_plan"], food: Customer["food_type"], extra: Partial<Customer> = {}): Customer => ({
  ...base, id, meal_plan: plan, food_type: food, ...extra,
});

describe("planForDay", () => {
  const day = "2026-12-14";
  const customers = [
    c("a", "LUNCH_DINNER", "NON_VEG"),
    c("b", "LUNCH", "VEG"),
    c("c", "BREAKFAST_LUNCH_DINNER", "VEG"),
    c("stopped", "LUNCH", "VEG", { status: "STOPPED" }),
    c("ended", "LUNCH", "VEG", { end_date: "2026-12-13" }),
    c("future", "LUNCH", "VEG", { start_date: "2026-12-15" }),
  ];
  const pauses = [
    { customer_id: "a", date: day, meal: "DINNER" as const },
    { customer_id: "c", date: day, meal: "ALL" as const },
    { customer_id: "b", date: "2026-12-15", meal: "LUNCH" as const },
  ];
  const p = planForDay(customers, pauses, day);
  it("counts only active, in-range, unpaused meals", () => {
    expect(p.byMeal.LUNCH).toEqual({ veg: 1, nonVeg: 1, total: 2 });
    expect(p.byMeal.DINNER.total).toBe(0);
    expect(p.byMeal.BREAKFAST.total).toBe(0);
    expect(p.total).toBe(2);
  });
  it("lists who paused", () => {
    expect(p.paused.map((x) => [x.customer.id, x.meals])).toEqual([["a", ["DINNER"]], ["c", ["BREAKFAST", "LUNCH", "DINNER"]]]);
    expect(p.deliveries.map((x) => x.customer.id)).toEqual(["a", "b"]);
  });
});

describe("payments", () => {
  const month = "2026-12-01";
  const customers = [c("a", "LUNCH", "VEG"), c("b", "LUNCH", "VEG"), c("c", "LUNCH", "VEG"), c("old", "LUNCH", "VEG", { end_date: "2026-11-30" })];
  const payments = [
    { customer_id: "a", for_month: month, amount: 450 },
    { customer_id: "b", for_month: month, amount: 200 },
    { customer_id: "b", for_month: month, amount: 250 },
    { customer_id: "c", for_month: month, amount: 100 },
    { customer_id: "c", for_month: "2026-11-01", amount: 450 },
  ];
  it("sums payments for the month", () => {
    expect(paymentStatus(customers[1], payments, month).isPaid).toBe(true);
    expect(paymentStatus(customers[2], payments, month)).toMatchObject({ paid: 100, remaining: 350, isPartial: true });
  });
  it("summarises the month and skips customers whose plan ended", () => {
    expect(billableInMonth(customers, month).map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(monthSummary(customers, payments, month)).toEqual({ expected: 1350, collected: 1000, pending: 350, paidCount: 2, unpaidCount: 1 });
  });
});
