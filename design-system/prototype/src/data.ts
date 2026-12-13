export type Meal = "B" | "L" | "D";
export const MEALS: Meal[] = ["B", "L", "D"];
export const MEAL_NAME: Record<Meal, string> = { B: "Breakfast", L: "Lunch", D: "Dinner" };

export type Customer = {
  id: number;
  name: string;
  area: string;
  building: string;
  phone: string;
  veg: boolean;
  meals: Meal[];
  price: number;
  paid: number;
  paidOn?: number; // day of month
  endsInDays?: number;
  pausedTomorrow?: Meal[];
  hue: number;
};

const PRICE: Record<string, number> = { B: 300, L: 450, D: 450, LD: 800, BL: 700, BD: 700, BLD: 1050 };

type Row = [string, string, string, boolean, string, number, number?, number?, string?];
// name, area, building, veg, meals, paid (1 = full, 0 = none, fraction = partial), paidOn, endsInDays, paused
const rows: Row[] = [
  ["Suresh Kumar", "Hamdan Street", "Al Masaood Tower, 1204", false, "LD", 1, 2],
  ["Anitha Nair", "Hamdan Street", "Bin Hamoodah Bldg, 7th fl", true, "L", 1, 3],
  ["Rahul Bhatia", "Hamdan Street", "Liwa Centre T2, 803", false, "BLD", 1, 1],
  ["Venkat Gowda", "Al Reem Island", "Sun Tower, 3110", false, "LD", 1, 4],
  ["Divya Menon", "Al Reem Island", "Gate Tower 1, 2207", true, "BL", 0, undefined, 3],
  ["Anil Kumar", "Khalidiyah", "Khalidiyah Mall Res., 502", false, "L", 0],
  ["Mohammed Faisal", "Electra Street", "Al Otaiba Bldg, 1101", false, "LD", 0.625],
  ["Priya Reddy", "Al Najda", "Najda Tower, 905", true, "D", 1, 5, undefined, "D"],
  ["Kiran Varma", "Tourist Club Area", "Abu Dhabi Mall Res., 1407", false, "BLD", 1, 6, undefined, "BLD"],
  ["Mohammed Imran", "Mussafah", "Shabiya 10, Villa 22", false, "L", 1, 2, undefined, "L"],
  ["Lakshmi Prasad", "Al Wahda", "Wahda Residence, 612", true, "BLD", 1, 1],
  ["Joseph Samuel", "Electra Street", "Corniche Plaza, 308", false, "LD", 0, undefined, 5],
  ["Sneha Iyer", "Khalidiyah", "Khalidiyah Tower, 1803", true, "L", 1, 7],
  ["Arjun Rao", "Al Najda", "Najda St Bldg 4, 201", false, "BL", 1, 3],
  ["Fatima Shaikh", "Al Wahda", "Al Wahda Mall Res., 1505", false, "D", 0],
  ["Ravi Shankar", "Hamdan Street", "Hamdan Centre, 1002", true, "LD", 1, 8],
  ["Deepak Joshi", "Tourist Club Area", "Al Bateen Tower, 707", false, "L", 1, 9],
  ["Meera Pillai", "Al Reem Island", "Marina Square, 1912", true, "BLD", 1, 10],
  ["Sai Teja", "Mussafah", "M-37, Room 14", false, "LD", 0],
  ["Harish Babu", "Electra Street", "Electra Park Bldg, 404", false, "L", 1, 11],
  ["Nisha Thomas", "Khalidiyah", "Khalidiya Palace Res., 211", true, "D", 1, 12],
  ["Gopal Krishna", "Al Najda", "Najda Gardens, 1306", false, "BLD", 0, undefined, 6],
  ["Abdul Rahman", "Al Wahda", "Wahda Tower B, 908", false, "LD", 1, 13],
  ["Swathi Rao", "Hamdan Street", "Al Ferdous Tower, 1601", true, "L", 1, 13],
  ["Naveen Chandra", "Tourist Club Area", "Al Noor Tower, 1203", false, "D", 1, 9],
  ["Bhavana Reddy", "Al Reem Island", "Shams Gate, 2504", true, "LD", 1, 6],
];

export const initialCustomers: Customer[] = rows.map(([name, area, building, veg, meals, paid, paidOn, ends, paused], i) => {
  const price = PRICE[meals];
  return {
    id: i + 1,
    name,
    area,
    building,
    phone: `+971 50 000 00${String(i + 10).padStart(2, "0")}`,
    veg,
    meals: meals.split("") as Meal[],
    price,
    paid: Math.round(price * paid),
    paidOn,
    endsInDays: ends,
    pausedTomorrow: paused ? (paused.split("") as Meal[]) : undefined,
    hue: (i * 47) % 360,
  };
});

export const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("");
export const aed = (n: number) => n.toLocaleString("en-US");

export function mealCounts(list: Customer[], withPauses: boolean) {
  const c = { B: { veg: 0, nv: 0 }, L: { veg: 0, nv: 0 }, D: { veg: 0, nv: 0 } };
  for (const x of list) {
    for (const m of x.meals) {
      if (withPauses && x.pausedTomorrow?.includes(m)) continue;
      c[m][x.veg ? "veg" : "nv"]++;
    }
  }
  const total = MEALS.reduce((s, m) => s + c[m].veg + c[m].nv, 0);
  const veg = MEALS.reduce((s, m) => s + c[m].veg, 0);
  return { c, total, veg, nv: total - veg };
}

export function money(list: Customer[]) {
  const expected = list.reduce((s, x) => s + x.price, 0);
  const collected = list.reduce((s, x) => s + Math.min(x.paid, x.price), 0);
  const paidCount = list.filter((x) => x.paid >= x.price).length;
  return { expected, collected, pending: expected - collected, paidCount, unpaidCount: list.length - paidCount };
}

/** cumulative collection per day 1..13 */
export function dailyCumulative(list: Customer[], today = 13) {
  const per = Array.from({ length: today }, () => 0);
  for (const x of list) if (x.paid > 0) per[Math.min(today, x.paidOn ?? today) - 1] += Math.min(x.paid, x.price);
  let run = 0;
  return per.map((v) => (run += v));
}
