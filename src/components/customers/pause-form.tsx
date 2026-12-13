"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { ChoiceGroup } from "@/components/app/choice-group";
import type { Customer, PauseMeal } from "@/lib/database.types";
import { addDaysISO, daysBetween, dayMonth, isPastCutoff, timeLabel } from "@/lib/dates";
import { planMeals } from "@/lib/meals";
import { t } from "@/lib/copy/en";
import { addPauses } from "@/app/(app)/customers/actions";

type Range = "tomorrow" | "3" | "7" | "custom";

export function PauseForm({ customer, today, cutoff, onDone }: { customer: Customer; today: string; cutoff: string; onDone: () => void }) {
  const tomorrow = addDaysISO(today, 1);
  const [range, setRange] = useState<Range>("tomorrow");
  const [from, setFrom] = useState(tomorrow);
  const [to, setTo] = useState(addDaysISO(tomorrow, 2));
  const meals = planMeals(customer.meal_plan);
  const [meal, setMeal] = useState<PauseMeal>("ALL");
  const [pending, startTransition] = useTransition();

  const start = range === "custom" ? from : tomorrow;
  const end = range === "custom" ? to : addDaysISO(tomorrow, range === "tomorrow" ? 0 : Number(range) - 1);
  const span = daysBetween(start, end) + 1;
  const rangeError =
    range !== "custom" ? null
    : !from || !to ? "Pick both dates"
    : from < today ? "Pick today or a later day"
    : to < from ? "The last day must be after the first day"
    : span > 31 ? "Pick 31 days or fewer"
    : null;
  const dates = rangeError ? [] : Array.from({ length: span }, (_, i) => addDaysISO(start, i));
  const late = (dates.includes(tomorrow) && isPastCutoff(cutoff)) || dates.includes(today);

  const submit = () =>
    startTransition(async () => {
      const res = await addPauses({ customerId: customer.id, dates, meal });
      if (!res.ok) return void toast.error(res.error);
      const what = meal === "ALL" ? "All meals" : t.meal[meal];
      toast.success(dates.length === 1 ? `${what} paused for ${start === tomorrow ? "tomorrow" : dayMonth(start)}` : `${what} paused for ${dates.length} days`);
      onDone();
    });

  return (
    <div className="grid grid-cols-1 gap-6">
      <ChoiceGroup<Range>
        label="Which days?"
        value={range}
        onChange={setRange}
        options={[
          { value: "tomorrow", label: "Tomorrow", hint: dayMonth(tomorrow) },
          { value: "3", label: "Next 3 days", hint: `${dayMonth(tomorrow)} – ${dayMonth(addDaysISO(tomorrow, 2))}` },
          { value: "7", label: "Next 7 days", hint: `${dayMonth(tomorrow)} – ${dayMonth(addDaysISO(tomorrow, 6))}` },
          { value: "custom", label: "Pick dates", hint: "Holiday, travel…" },
        ]}
      />
      <AnimatePresence initial={false}>
        {range === "custom" && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="-mt-2 overflow-hidden">
            <div className="grid grid-cols-2 gap-3 pt-1">
              <TextField label="From" type="date" min={today} value={from} onChange={(e) => setFrom(e.target.value)} />
              <TextField label="To" type="date" min={from || today} value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            {rangeError && <p role="alert" className="mt-2 text-sm font-semibold text-unpaid">{rangeError}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {meals.length > 1 && (
        <ChoiceGroup<PauseMeal>
          label="Which meals?"
          value={meal}
          onChange={setMeal}
          columns={meals.length + 1 > 3 ? 2 : meals.length + 1}
          options={[{ value: "ALL", label: "All meals" }, ...meals.map((m) => ({ value: m, label: t.meal[m] }))]}
        />
      )}

      <AnimatePresence>
        {late && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className="flex gap-3 rounded-2xl border border-turmeric/40 bg-turmeric-soft p-4 text-[15px]"
          >
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-paused" aria-hidden />
            <p>
              <b>It is past your {timeLabel(cutoff)} cut-off.</b> Food for {dates.includes(today) ? "today" : "tomorrow"} may already be planned. You can still pause, but tell the kitchen.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Button size="lg" className="w-full" onClick={submit} disabled={pending || dates.length === 0}>
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        {dates.length > 1 ? `Pause ${dates.length} days` : "Pause"}
      </Button>
    </div>
  );
}
