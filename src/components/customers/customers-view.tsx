"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ChevronRight, Plus, Search, SlidersHorizontal, UserPlus, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { Avatar } from "@/components/app/avatar";
import { VegMark } from "@/components/app/veg-mark";
import { StatusChip } from "@/components/app/status-chip";
import { EmptyState } from "@/components/app/empty-state";
import { ResponsiveSheet } from "@/components/app/responsive-sheet";
import { ChoiceGroup } from "@/components/app/choice-group";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { CustomerForm } from "./customer-form";
import { primaryStatus } from "./customer-status";
import type { CustomerRow } from "@/lib/data";
import type { FoodType, MealPlan } from "@/lib/database.types";
import { Constants } from "@/lib/database.types";
import { t } from "@/lib/copy/en";
import { formatAED } from "@/lib/money";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Quick = "active" | "unpaid" | "paused" | "ending" | "stopped";
const QUICK: { id: Quick; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "unpaid", label: "Not paid" },
  { id: "paused", label: "Paused tomorrow" },
  { id: "ending", label: "Ending soon" },
  { id: "stopped", label: "Stopped" },
];

export function CustomersView({ rows, today }: { rows: CustomerRow[]; today: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [quick, setQuick] = useState<Quick>((params.get("filter") as Quick) || "active");
  const [area, setArea] = useState<string | "ALL">("ALL");
  const [plan, setPlan] = useState<MealPlan | "ALL">("ALL");
  const [food, setFood] = useState<FoodType | "ALL">("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const addOpen = params.get("add") === "1";
  const setAddOpen = (open: boolean) => router.replace(open ? "/customers?add=1" : "/customers", { scroll: false });

  const areas = useMemo(() => [...new Set(rows.map((r) => r.area))].sort(), [rows]);
  const active = rows.filter((r) => r.status === "ACTIVE");
  const extraFilters = Number(area !== "ALL") + Number(plan !== "ALL") + Number(food !== "ALL");

  const shown = rows.filter((r) => {
    if (q && !`${r.name} ${r.area} ${r.phone} ${r.building_or_address ?? ""}`.toLowerCase().includes(q)) return false;
    if (area !== "ALL" && r.area !== area) return false;
    if (plan !== "ALL" && r.meal_plan !== plan) return false;
    if (food !== "ALL" && r.food_type !== food) return false;
    switch (quick) {
      case "active": return r.status === "ACTIVE";
      case "stopped": return r.status === "STOPPED";
      case "unpaid": return r.status === "ACTIVE" && !r.pay.isPaid;
      case "paused": return r.pausedTomorrow.length > 0;
      case "ending": return r.status === "ACTIVE" && r.endsInDays !== null && r.endsInDays >= 0 && r.endsInDays <= 7;
    }
  });
  const count = (id: Quick) =>
    id === "active" ? active.length
    : id === "stopped" ? rows.length - active.length
    : id === "unpaid" ? active.filter((r) => !r.pay.isPaid).length
    : id === "paused" ? rows.filter((r) => r.pausedTomorrow.length).length
    : active.filter((r) => r.endsInDays !== null && r.endsInDays >= 0 && r.endsInDays <= 7).length;

  const clearAll = () => { setQuery(""); setArea("ALL"); setPlan("ALL"); setFood("ALL"); setQuick("active"); };

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title={t.nav.customers}
        subtitle={<span className="tabular">{active.length} active · {plural(new Set(active.map((r) => r.area)).size, "area")}</span>}
        actions={
          <Button className="hidden md:inline-flex lg:hidden" onClick={() => setAddOpen(true)}>
            <Plus aria-hidden />{t.common.addCustomer}
          </Button>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="Add your first customer"
          body="Start with the people who eat from your mess every month. It takes 30 seconds."
          action={<Button size="lg" onClick={() => setAddOpen(true)}><Plus aria-hidden />{t.common.addCustomer}</Button>}
        />
      ) : (
        <>
          <div className="flex gap-2">
            <label className="flex h-[52px] min-w-0 flex-1 items-center gap-3 rounded-2xl border border-border bg-card px-4 shadow-[var(--shadow-card)] focus-within:border-primary">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, area or phone"
                aria-label="Search customers"
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              <AnimatePresence>
                {query && (
                  <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQuery("")} aria-label="Clear search" className="-mr-2 grid size-10 cursor-pointer place-items-center rounded-full text-muted-foreground">
                    <X className="size-[18px]" />
                  </motion.button>
                )}
              </AnimatePresence>
            </label>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={cn("relative grid size-[52px] shrink-0 cursor-pointer place-items-center rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]", extraFilters && "border-primary text-primary")}
              aria-label={extraFilters ? `Filters, ${extraFilters} on` : "Filters"}
            >
              <SlidersHorizontal className="size-5" aria-hidden />
              {extraFilters > 0 && <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">{extraFilters}</span>}
            </button>
          </div>

          <div className="no-scrollbar -mx-[18px] -mt-1 flex gap-2 overflow-x-auto px-[18px] pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Show">
            <LayoutGroup id="quick">
              {QUICK.map(({ id, label }) => {
                const on = quick === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setQuick(id)}
                    className={cn("relative isolate flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[14px] border border-border bg-card px-3.5 text-sm font-bold text-muted-foreground transition-colors active:scale-95", on && "border-transparent text-background")}
                  >
                    {on && <motion.span layoutId="quick-ind" className="absolute -inset-px -z-10 rounded-[14px] bg-foreground" transition={spring} />}
                    {label}
                    <span className={cn("tabular rounded-full bg-muted px-1.5 text-xs", on && "bg-background/20")}>{count(id)}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>

          {shown.length === 0 ? (
            <EmptyState icon={Search} title="No one found" body="Try another name, or clear the filters." action={<Button variant="outline" onClick={clearAll}>Clear filters</Button>} />
          ) : (
            <ul className="grid grid-cols-1 gap-2 md:gap-0 md:overflow-hidden md:rounded-[26px] md:border md:border-border md:bg-card md:shadow-[var(--shadow-card)]">
              <li aria-hidden className="hidden grid-cols-[minmax(0,2.2fr)_1.2fr_1.4fr_1fr_auto] items-center gap-4 border-b border-border bg-card-2 px-5 py-3 text-xs font-extrabold tracking-wide text-muted-foreground uppercase md:grid">
                <span>Customer</span><span>Area</span><span>Plan</span><span className="text-right">Monthly</span><span className="w-[136px]">Status</span>
              </li>
              <AnimatePresence initial={false} mode="popLayout">
                {shown.map((r, i) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0, transition: { ...spring, delay: Math.min(i, 12) * 0.03 } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
                    className="md:border-b md:border-border md:last:border-0"
                  >
                    <CustomerRowLink row={r} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </>
      )}

      <ResponsiveSheet open={addOpen} onOpenChange={setAddOpen} title={t.common.addCustomer} description="They will start getting meals from the start date.">
        <CustomerForm today={today} onDone={() => setAddOpen(false)} />
      </ResponsiveSheet>

      <ResponsiveSheet open={filtersOpen} onOpenChange={setFiltersOpen} title="Filters">
        <div className="grid gap-6">
          <ChoiceGroup label="Food" value={food} onChange={setFood} columns={3} size="sm"
            options={[{ value: "ALL" as const, label: "All" }, ...Constants.public.Enums.food_type.map((f) => ({ value: f, label: <span className="flex items-center gap-2"><VegMark food={f} />{t.food[f]}</span> }))]} />
          <ChoiceGroup label="Area" value={area} onChange={setArea} size="sm"
            options={[{ value: "ALL", label: "All areas" }, ...areas.map((a) => ({ value: a, label: a }))]} />
          <ChoiceGroup label="Meal plan" value={plan} onChange={setPlan} size="sm"
            options={[{ value: "ALL" as const, label: "All plans" }, ...Constants.public.Enums.meal_plan.map((p) => ({ value: p, label: t.plan[p] }))]} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => { setArea("ALL"); setPlan("ALL"); setFood("ALL"); }}>Clear</Button>
            <Button onClick={() => setFiltersOpen(false)}>Show {shown.length}</Button>
          </div>
        </div>
      </ResponsiveSheet>
    </div>
  );
}

function CustomerRowLink({ row: r }: { row: CustomerRow }) {
  const s = primaryStatus(r);
  return (
    <Link
      href={`/customers/${r.id}`}
      className="group flex items-center gap-3 rounded-[22px] border border-border bg-card p-3.5 shadow-[var(--shadow-card)] transition-[transform,background-color] active:scale-[0.985] md:grid md:grid-cols-[minmax(0,2.2fr)_1.2fr_1.4fr_1fr_auto] md:gap-4 md:rounded-none md:border-0 md:px-5 md:py-3 md:shadow-none md:hover:bg-card-2"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={r.name} size={46} className={r.status === "STOPPED" ? "opacity-50" : undefined} />
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-base font-bold">
            <span className="truncate">{r.name}</span>
            <VegMark food={r.food_type} />
          </span>
          <span className="block truncate text-[13px] font-medium text-muted-foreground md:hidden">{r.area} · {t.plan[r.meal_plan]}</span>
          <span className="tabular hidden truncate text-[13px] font-medium text-muted-foreground md:block">{r.phone}</span>
        </span>
      </span>
      <span className="hidden truncate text-[15px] font-semibold md:block">{r.area}</span>
      <span className="hidden truncate text-[15px] font-semibold md:block">{t.plan[r.meal_plan]}</span>
      <span className="tabular hidden text-right text-[15px] font-bold md:block">{formatAED(r.monthly_price)}</span>
      <span className="flex shrink-0 items-center gap-1 md:w-[136px]">
        <StatusChip tone={s.tone}>{s.label}</StatusChip>
        <ChevronRight className="ml-auto size-5 text-faint transition-transform group-hover:translate-x-0.5 md:hidden" aria-hidden />
      </span>
    </Link>
  );
}


function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
