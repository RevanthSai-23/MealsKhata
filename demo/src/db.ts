/**
 * A tiny in-memory stand-in for the Supabase client, covering only the calls the app makes.
 * The demo runs entirely in the visitor's browser: nothing is sent anywhere, and a reload starts fresh.
 */
type Row = Record<string, unknown>;
type Result = { data: unknown; error: null | { message: string } };
type Filter = (r: Row) => boolean;

export const tables: Record<string, Row[]> = { owners: [], customers: [], pauses: [], payments: [] };

const NULLABLE: Record<string, string[]> = {
  customers: ["building_or_address", "end_date", "notes"],
  payments: ["notes"],
  owners: ["phone"],
};

const clone = <T,>(v: T): T => structuredClone(v);

/** crypto.randomUUID needs a secure page; fall back to random bytes elsewhere. */
export function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a == null) return 1; // nulls last, like Postgres ascending
  if (b == null) return -1;
  return (a as string | number) < (b as string | number) ? -1 : 1;
}

class Query implements PromiseLike<Result> {
  private filters: Filter[] = [];
  private orders: [string, boolean][] = [];
  private max?: number;
  private op: "select" | "insert" | "update" | "delete" | "upsert" = "select";
  private payload: Row | Row[] = {};
  private conflict: string[] = [];
  private one: "single" | "maybe" | null = null;

  constructor(private table: string) {}

  select() {
    return this;
  }
  eq(col: string, val: unknown) {
    this.filters.push((r) => r[col] === val);
    return this;
  }
  neq(col: string, val: unknown) {
    this.filters.push((r) => r[col] !== val);
    return this;
  }
  gte(col: string, val: string | number) {
    this.filters.push((r) => r[col] != null && (r[col] as string | number) >= val);
    return this;
  }
  lte(col: string, val: string | number) {
    this.filters.push((r) => r[col] != null && (r[col] as string | number) <= val);
    return this;
  }
  in(col: string, vals: unknown[]) {
    this.filters.push((r) => vals.includes(r[col]));
    return this;
  }
  /** Supports the PostgREST form the app uses, e.g. "end_date.is.null,end_date.gte.2026-12-14". */
  or(expr: string) {
    const parts: Filter[] = expr.split(",").map((p) => {
      const [col, op, ...rest] = p.split(".");
      const val = rest.join(".");
      if (op === "is") return (r) => r[col] == null;
      if (op === "eq") return (r) => String(r[col]) === val;
      if (op === "gte") return (r) => r[col] != null && String(r[col]) >= val;
      if (op === "lte") return (r) => r[col] != null && String(r[col]) <= val;
      return () => false;
    });
    this.filters.push((r) => parts.some((f) => f(r)));
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orders.push([col, opts?.ascending ?? true]);
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  single() {
    this.one = "single";
    return this;
  }
  maybeSingle() {
    this.one = "maybe";
    return this;
  }
  insert(rows: Row | Row[]) {
    this.op = "insert";
    this.payload = rows;
    return this;
  }
  upsert(rows: Row | Row[], opts?: { onConflict?: string }) {
    this.op = "upsert";
    this.payload = rows;
    this.conflict = opts?.onConflict?.split(",") ?? [];
    return this;
  }
  update(values: Row) {
    this.op = "update";
    this.payload = values;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }

  private fill(row: Row): Row {
    const r: Row = { id: uuid(), created_at: new Date().toISOString(), ...row };
    for (const k of NULLABLE[this.table] ?? []) if (r[k] === undefined) r[k] = null;
    for (const k of Object.keys(r)) if (r[k] === undefined) r[k] = null;
    return r;
  }

  private run(): Result {
    const all = tables[this.table];
    const match = (r: Row) => this.filters.every((f) => f(r));
    let out: Row[];
    if (this.op === "insert" || this.op === "upsert") {
      const rows = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((r) => this.fill(r));
      out = rows.filter((r) => !(this.op === "upsert" && all.some((e) => this.conflict.every((c) => e[c] === r[c]))));
      all.push(...out);
    } else if (this.op === "update") {
      out = all.filter(match);
      for (const r of out) Object.assign(r, this.payload);
    } else if (this.op === "delete") {
      out = all.filter(match);
      tables[this.table] = all.filter((r) => !match(r));
    } else {
      out = all.filter(match);
      if (this.orders.length) {
        out = [...out].sort((a, b) => {
          for (const [col, asc] of this.orders) {
            const c = compare(a[col], b[col]);
            if (c) return asc ? c : -c;
          }
          return 0;
        });
      }
      if (this.max !== undefined) out = out.slice(0, this.max);
    }
    const data = clone(out);
    if (this.one === "single") return data.length === 1 ? { data: data[0], error: null } : { data: null, error: { message: "Not found" } };
    if (this.one === "maybe") return { data: data[0] ?? null, error: null };
    return { data, error: null };
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, fail?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(ok, fail);
  }
}

export const DEMO_EMAIL = "owner@amaravati-mess.demo";

export const fakeSupabase = {
  from: (table: string) => new Query(table),
  auth: {
    getClaims: async () => ({ data: { claims: { sub: String(tables.owners[0]?.id ?? ""), email: DEMO_EMAIL } }, error: null }),
  },
};
