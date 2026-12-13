"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { CalendarDays, Check, ChevronDown, Copy, Lock, MapPin, MessageCircle, Moon, Pause, Sun, Sunrise, Unlock, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/app/avatar";
import { VegMark } from "@/components/app/veg-mark";
import { Odometer } from "@/components/app/odometer";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { daySheetText, groupByArea, type AreaGroup, type SheetCustomer } from "@/lib/day-sheet";
import { MEALS, type DayPlan, type Meal } from "@/lib/meals";
import { addDaysISO, dayLong, dayOfMonth, daysBetween, timeLabel, weekdayShort } from "@/lib/dates";
import { whatsappShareLink } from "@/lib/whatsapp";
import { t } from "@/lib/copy/en";
import { item, list, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const MEAL_ICON: Record<Meal, LucideIcon> = { BREAKFAST: Sunrise, LUNCH: Sun, DINNER: Moon };
const SHORT: Record<Meal, string> = { BREAKFAST: "B", LUNCH: "L", DINNER: "D" };

type Props = {
  day: string;
  today: string;
  plan: DayPlan<SheetCustomer>;
  messName: string;
  cutoff: string;
  cutoffPassed: boolean;
};

function dayTitle(day: string, today: string): string {
  const d = daysBetween(today, day);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  return dayLong(day).split(",")[0];
}

export function TomorrowView({ day, today, plan, messName, cutoff, cutoffPassed }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [meal, setMeal] = useState<Meal | "ALL">("ALL");
  const [copied, setCopied] = useState(false);
  const dateInput = useRef<HTMLInputElement>(null);

  const go = (d: string) => startTransition(() => router.push(`/tomorrow?date=${d}`, { scroll: false }));
  const strip = Array.from({ length: 7 }, (_, i) => addDaysISO(today, i));
  if (!strip.includes(day)) strip.push(day);

  const groups = groupByArea(plan.deliveries, meal);
  const pausedShown = plan.paused.filter((p) => meal === "ALL" || p.meals.includes(meal));
  const isTomorrow = daysBetween(today, day) === 1;
  const text = () => daySheetText(plan, { messName, day, meal });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
      toast.success("List copied. Paste it anywhere.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Try the WhatsApp button.");
    }
  };

  const shareButtons = (
    <>
      <Button variant="outline" size="icon" onClick={copy} aria-label="Copy list" className="shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={copied ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="grid">
            {copied ? <Check className="text-paid" /> : <Copy />}
          </motion.span>
        </AnimatePresence>
      </Button>
      <Button
        render={<a href={whatsappShareLink(text())} target="_blank" rel="noopener noreferrer" />}
        nativeButton={false}
        className={cn("flex-1 bg-[#1f8f4e] text-white shadow-[0_14px_28px_-14px_rgb(31_143_78/0.8)] hover:bg-[#1a7d44]", plan.total === 0 && "pointer-events-none opacity-50")}
        aria-disabled={plan.total === 0}
      >
        <MessageCircle aria-hidden />
        Share on WhatsApp
      </Button>
    </>
  );

  return (
    <motion.div variants={list} initial="hidden" animate="show" className={cn("grid grid-cols-1 gap-5 transition-opacity", pending && "opacity-60")}>
      <motion.div variants={item}>
        <PageHeader
          title={dayTitle(day, today)}
          subtitle={<span className="tabular">{dayLong(day)} · {plan.total} meals</span>}
          actions={<div className="hidden w-[330px] gap-2 lg:flex">{shareButtons}</div>}
        />
      </motion.div>

      {/* ---------- day strip ---------- */}
      <motion.div variants={item} className="no-scrollbar -mx-[18px] flex gap-2 overflow-x-auto px-[18px] py-1 md:mx-0 md:px-0" role="group" aria-label="Pick a day">
        <LayoutGroup id="days">
          {strip.map((d) => {
            const on = d === day;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={dayLong(d)}
                onClick={() => go(d)}
                className={cn("relative isolate grid h-[68px] w-[54px] shrink-0 cursor-pointer place-items-center content-center gap-0.5 rounded-[18px] border border-border bg-card font-bold transition-colors active:scale-95", on && "border-transparent text-primary-foreground")}
              >
                {on && <motion.span layoutId="day-sel" className="absolute -inset-px -z-10 rounded-[18px] bg-primary shadow-[0_12px_24px_-12px_var(--primary)]" transition={spring} />}
                <span className={cn("text-xs", on ? "text-primary-foreground/80" : "text-muted-foreground")}>{d === today ? "Today" : weekdayShort(d)}</span>
                <span className="tabular font-display text-xl leading-none">{dayOfMonth(d)}</span>
              </button>
            );
          })}
        </LayoutGroup>
        <button
          type="button"
          onClick={() => dateInput.current?.showPicker?.()}
          className="relative grid h-[68px] w-[54px] shrink-0 cursor-pointer place-items-center rounded-[18px] border border-dashed border-border text-muted-foreground hover:text-foreground"
          aria-label="Pick another date"
        >
          <CalendarDays className="size-5" aria-hidden />
          <input
            ref={dateInput}
            type="date"
            value={day}
            min={addDaysISO(today, -31)}
            max={addDaysISO(today, 92)}
            onChange={(e) => e.target.value && go(e.target.value)}
            className="pointer-events-none absolute inset-0 opacity-0"
            tabIndex={-1}
            aria-hidden
          />
        </button>
      </motion.div>

      {/* ---------- cook hero ---------- */}
      <motion.section variants={item} className="relative overflow-hidden rounded-[30px] bg-[linear-gradient(150deg,#16677A,#0C3A45_70%,#082A32)] p-5 text-white ring-1 ring-white/5 shadow-[var(--shadow-float)] md:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-turmeric/25 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-wide text-white/75 uppercase">Cook for {dayTitle(day, today).toLowerCase()}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <Odometer key={day} value={plan.total} className="font-display text-[64px] leading-none font-bold tracking-tight md:text-[76px]" />
              <span className="text-lg font-bold text-white/80">meals</span>
            </div>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><VegMark food="VEG" className="bg-white" /><span className="tabular">{plan.veg}</span> veg</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"><VegMark food="NON_VEG" className="bg-white" /><span className="tabular">{plan.nonVeg}</span> non-veg</span>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 md:gap-3">
          {MEALS.map((m) => {
            const Icon = MEAL_ICON[m];
            const c = plan.byMeal[m];
            const on = meal === m;
            return (
              <motion.button
                key={m}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setMeal(on ? "ALL" : m)}
                aria-pressed={on}
                aria-label={`${t.meal[m]}: ${c.total} meals, ${c.veg} veg, ${c.nonVeg} non-veg. Show only ${t.meal[m]}.`}
                className={cn("cursor-pointer rounded-[22px] bg-card p-3 text-left text-card-foreground transition-shadow md:p-4", on && "ring-[3px] ring-turmeric", c.total === 0 && "opacity-70")}
              >
                <span className="flex items-center justify-between text-[13px] font-extrabold text-muted-foreground md:text-sm">
                  {t.meal[m]}
                  <Icon className="size-4 md:size-[18px]" aria-hidden />
                </span>
                <Odometer key={`${day}${m}`} value={c.total} delay={0.1} className="mt-1 block font-display text-[34px] leading-none font-bold md:text-[42px]" />
                <span className="mt-2 flex gap-2.5 text-[13px] font-bold">
                  <span className="flex items-center gap-1"><VegMark food="VEG" /><span className="tabular">{c.veg}</span></span>
                  <span className="flex items-center gap-1"><VegMark food="NON_VEG" /><span className="tabular">{c.nonVeg}</span></span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {isTomorrow && (
          <p className="relative mt-4 flex items-center gap-2 text-sm font-semibold text-white/80">
            {cutoffPassed ? <Lock className="size-4" aria-hidden /> : <Unlock className="size-4" aria-hidden />}
            {cutoffPassed ? `Cut-off (${timeLabel(cutoff)}) has passed. These numbers are final.` : `Customers can still pause until ${timeLabel(cutoff)} today.`}
          </p>
        )}
      </motion.section>

      {/* ---------- paused ---------- */}
      <AnimatePresence initial={false}>
        {pausedShown.length > 0 && (
          <motion.section variants={item} exit={{ opacity: 0, height: 0 }} className="rounded-[24px] border border-turmeric/40 bg-turmeric-soft p-4">
            <h2 className="flex items-center gap-2 font-extrabold text-paused">
              <Pause className="size-[18px]" strokeWidth={2.6} aria-hidden />
              {pausedShown.length} {pausedShown.length === 1 ? "person" : "people"} paused
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {pausedShown.map(({ customer: c, meals }) => (
                <li key={c.id} className="flex items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 text-sm font-bold shadow-[var(--shadow-card)]">
                  <Avatar name={c.name} size={28} />
                  {c.name}
                  <span className="font-semibold text-muted-foreground">{meals.length === 3 ? "All day" : meals.map((m) => t.meal[m]).join(", ")}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ---------- delivery list ---------- */}
      <motion.div variants={item} className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">Delivery list</h2>
        <div className="grid grid-cols-4 rounded-2xl bg-muted p-1" role="group" aria-label="Show meal">
          <LayoutGroup id="meal-seg">
            {(["ALL", ...MEALS] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={meal === m}
                onClick={() => setMeal(m)}
                className={cn("relative isolate h-10 cursor-pointer rounded-xl px-3 text-sm font-bold text-muted-foreground", meal === m && "text-foreground")}
              >
                {meal === m && <motion.span layoutId="meal-ind" className="absolute inset-0 -z-10 rounded-xl bg-card shadow-[var(--shadow-card)]" transition={spring} />}
                {m === "ALL" ? "All" : t.meal[m]}
              </button>
            ))}
          </LayoutGroup>
        </div>
      </motion.div>

      {groups.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Nothing to deliver"
          body={plan.total === 0 ? "No active customer has a meal on this day." : `No ${meal === "ALL" ? "" : t.meal[meal as Meal].toLowerCase() + " "}deliveries on this day.`}
        />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2 xl:items-start">
          {groups.map((g, i) => (
            <AreaCard key={`${g.area}-${meal}-${day}`} group={g} defaultOpen={i < 4} />
          ))}
        </div>
      )}

      {/* phone: share bar above the tab bar */}
      {plan.total > 0 && (
        <motion.div
          initial={{ y: 140 }}
          animate={{ y: 0 }}
          transition={{ ...spring, delay: 0.3 }}
          className="fixed inset-x-[18px] bottom-[calc(env(safe-area-inset-bottom)+96px)] z-30 flex gap-2 md:right-8 md:bottom-6 md:left-auto md:w-[360px] lg:hidden"
        >
          {shareButtons}
        </motion.div>
      )}
      <div className="h-16 lg:hidden" aria-hidden />
    </motion.div>
  );
}

function AreaCard({ group: g, defaultOpen }: { group: AreaGroup<SheetCustomer>; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `area-${g.area.replace(/\W+/g, "-")}`;
  return (
    <motion.section layout variants={item} className="overflow-hidden rounded-[24px] border border-border bg-card shadow-[var(--shadow-card)]">
      <h3>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} className="flex min-h-[60px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-left">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><MapPin className="size-[18px]" aria-hidden /></span>
          <span className="min-w-0 flex-1 truncate text-base font-extrabold">{g.area}</span>
          <span className="tabular rounded-full bg-primary-soft px-2.5 py-1 text-[13px] font-extrabold text-primary">{g.people.length} {g.people.length === 1 ? "person" : "people"} · {g.meals} {g.meals === 1 ? "meal" : "meals"}</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} className="grid text-muted-foreground"><ChevronDown className="size-5" aria-hidden /></motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            {g.people.map(({ customer: c, meals }) => (
              <li key={c.id} className="flex items-center gap-3 border-t border-border px-4 py-3">
                <Avatar name={c.name} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-bold"><span className="truncate">{c.name}</span><VegMark food={c.food_type} /></div>
                  {c.building_or_address && <div className="truncate text-[13px] text-muted-foreground">{c.building_or_address}</div>}
                </div>
                <div className="flex gap-1" aria-label={meals.map((m) => t.meal[m]).join(", ")}>
                  {meals.map((m) => (
                    <span key={m} className="grid size-7 place-items-center rounded-lg bg-muted text-xs font-extrabold" aria-hidden>{SHORT[m]}</span>
                  ))}
                </div>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
