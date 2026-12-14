/**
 * The same sample data as supabase/seed/demo_data.sql, built relative to today in Dubai.
 * Every phone number is fake (+971 50 000 00xx).
 */
import { addDaysISO, addMonthsISO, monthStart, todayInDubai } from "@/lib/dates";
import { tables, uuid } from "./db";

type C = [name: string, phone: string, area: string, building: string, food: string, plan: string, price: number, start: "m3" | "m1", end: string | null, status: string, notes: string | null, paidNow: number, paidLast: number];

export function seedDemo() {
  const today = todayInDubai();
  const m0 = monthStart(today);
  const m1 = addMonthsISO(m0, -1);
  const m3 = addMonthsISO(m0, -3);
  const ownerId = uuid();
  const now = new Date().toISOString();

  tables.owners = [
    {
      id: ownerId,
      mess_name: "Amaravati Mess",
      owner_name: "Revanth",
      phone: null,
      pause_cutoff_time: "10:00:00",
      reminder_template: "Hi {name}, this is {messName}. Your mess payment of AED {amount} for {month} is pending. Thank you!",
      created_at: now,
    },
  ];

  const list: C[] = [
    ["Srinivas Rao", "+971 50 000 0011", "Hamdan Street", "Al Masaood Tower, Flat 1204", "NON_VEG", "LUNCH_DINNER", 550, "m3", null, "ACTIVE", "Less spicy please", 550, 550],
    ["Lakshmi Prasanna", "+971 50 000 0012", "Khalidiyah", "Bloom Tower, Flat 1501", "VEG", "LUNCH", 350, "m3", null, "ACTIVE", null, 350, 350],
    ["Venkatesh Naidu", "+971 50 000 0013", "Mussafah", "M-26, Block 4, Room 12", "NON_VEG", "BREAKFAST_LUNCH_DINNER", 650, "m3", null, "ACTIVE", "Call before delivery", 300, 650],
    ["Anjali Reddy", "+971 50 000 0014", "Al Reem Island", "Sky Tower, Flat 2208", "VEG", "BREAKFAST_LUNCH", 450, "m1", null, "ACTIVE", "Leave at reception", 0, 450],
    ["Kiran Kumar", "+971 50 000 0015", "Electra Street", "Liwa Centre, 9th floor", "NON_VEG", "LUNCH", 380, "m3", null, "ACTIVE", null, 380, 380],
    ["Pavan Varma", "+971 50 000 0016", "Tourist Club Area", "Al Jazeera Tower, Flat 704", "NON_VEG", "LUNCH_DINNER", 550, "m1", null, "ACTIVE", null, 0, 550],
    ["Sravani Devi", "+971 50 000 0017", "Al Najda", "Najda Residence, Flat 305", "VEG", "DINNER", 320, "m3", null, "ACTIVE", "No onion, no garlic", 320, 320],
    ["Suresh Babu", "+971 50 000 0018", "Mussafah", "ICAD Camp, B-17", "NON_VEG", "LUNCH_DINNER", 520, "m1", addDaysISO(today, 3), "ACTIVE", null, 0, 520],
    ["Divya Sri", "+971 50 000 0019", "Khalidiyah", "Corniche Residence B, 703", "VEG", "BREAKFAST_LUNCH_DINNER", 650, "m3", null, "ACTIVE", null, 650, 650],
    ["Ramesh Chandra", "+971 50 000 0020", "Hamdan Street", "Al Ain Tower, Flat 1102", "VEG", "LUNCH", 350, "m3", null, "ACTIVE", null, 150, 350],
    ["Harika Rao", "+971 50 000 0021", "Al Reem Island", "Marina Square, Flat 1806", "VEG", "LUNCH_DINNER", 500, "m1", addDaysISO(today, 5), "ACTIVE", null, 500, 500],
    ["Naveen Goud", "+971 50 000 0022", "Electra Street", "Al Otaiba Building, Flat 502", "NON_VEG", "BREAKFAST", 250, "m1", null, "ACTIVE", null, 0, 0],
    ["Bhavani Shankar", "+971 50 000 0023", "Tourist Club Area", "Mall Residence, Flat 1210", "NON_VEG", "BREAKFAST_LUNCH_DINNER", 680, "m3", null, "ACTIVE", "Extra rice at lunch", 680, 680],
    ["Gopi Krishna", "+971 50 000 0024", "Al Najda", "Nation Tower 2, Flat 3002", "NON_VEG", "LUNCH", 380, "m3", addDaysISO(m1, 20), "STOPPED", "Moved to Dubai", 0, 380],
  ];

  const ids = new Map<string, string>();
  tables.customers = list.map(([name, phone, area, building, food, plan, price, start, end, status, notes]) => {
    const id = uuid();
    ids.set(name, id);
    return {
      id, owner_id: ownerId, name, phone, area, building_or_address: building, food_type: food, meal_plan: plan,
      monthly_price: price, start_date: start === "m3" ? m3 : m1, end_date: end, status, notes, created_at: now,
    };
  });

  const byName = [...list].sort((a, b) => a[0].localeCompare(b[0]));
  const pay = (forMonth: string, amount: number, paidOn: string, method: string, name: string) => ({
    id: uuid(), owner_id: ownerId, customer_id: ids.get(name), for_month: forMonth, amount, paid_on: paidOn, method, notes: null, created_at: now,
  });
  tables.payments = [
    ...byName.filter((c) => c[12] > 0).map((c, i) => pay(m1, c[12], addDaysISO(m1, (i + 1) % 12), (i + 1) % 3 === 0 ? "BANK_TRANSFER" : "CASH", c[0])),
    ...byName.filter((c) => c[11] > 0).map((c, i) => {
      const day = addDaysISO(m0, ((i + 1) * 2) % 11);
      return pay(m0, c[11], day < today ? day : today, (i + 1) % 4 === 0 ? "BANK_TRANSFER" : "CASH", c[0]);
    }),
  ];

  const pauses: [string, number, string][] = [
    ["Pavan Varma", 1, "ALL"],
    ["Bhavani Shankar", 1, "DINNER"],
    ["Ramesh Chandra", 1, "LUNCH"],
    ["Anjali Reddy", 3, "ALL"],
    ["Anjali Reddy", 4, "ALL"],
    ["Anjali Reddy", 5, "ALL"],
  ];
  tables.pauses = pauses.map(([name, days, meal]) => ({
    id: uuid(), owner_id: ownerId, customer_id: ids.get(name), date: addDaysISO(today, days), meal, created_at: now,
  }));
}
