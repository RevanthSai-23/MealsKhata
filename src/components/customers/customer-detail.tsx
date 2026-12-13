"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, CalendarPlus, MessageCircle, Pause, Pencil, Phone, Play, RefreshCw, Trash2, Wallet, CircleStop } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/app/avatar";
import { VegMark } from "@/components/app/veg-mark";
import { StatusChip } from "@/components/app/status-chip";
import { ResponsiveSheet } from "@/components/app/responsive-sheet";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { Button } from "@/components/ui/button";
import { CustomerForm } from "./customer-form";
import { PauseForm } from "./pause-form";
import type { Customer, Pause as PauseRow, Payment } from "@/lib/database.types";
import type { PaymentStatus } from "@/lib/meals";
import { t } from "@/lib/copy/en";
import { daysBetween, dayLong, dayMonth, dayShort, monthLabel } from "@/lib/dates";
import { formatAED } from "@/lib/money";
import { normalizeUaePhone } from "@/lib/phone";
import { list, item } from "@/lib/motion";
import { removePause, renewCustomer, setCustomerStatus } from "@/app/(app)/customers/actions";
import { cn } from "@/lib/utils";

type Props = {
  customer: Customer;
  pauses: PauseRow[];
  payments: Payment[];
  thisMonth: PaymentStatus;
  today: string;
  cutoff: string;
};

export function CustomerDetail({ customer: c, pauses, payments, thisMonth, today, cutoff }: Props) {
  const router = useRouter();
  const [sheet, setSheet] = useState<"edit" | "pause" | "stop" | null>(null);
  const [pending, startTransition] = useTransition();
  const stopped = c.status === "STOPPED";
  const endsIn = c.end_date ? daysBetween(today, c.end_date) : null;
  const digits = normalizeUaePhone(c.phone);

  const renew = () =>
    startTransition(async () => {
      const res = await renewCustomer(c.id);
      if (!res.ok) return void toast.error(res.error);
      toast.success(`Renewed until ${"data" in res && res.data ? dayShort(res.data.endDate) : "next month"}`);
    });
  const setStatus = (status: "ACTIVE" | "STOPPED") =>
    startTransition(async () => {
      const res = await setCustomerStatus(c.id, status);
      if (!res.ok) return void toast.error(res.error);
      setSheet(null);
      toast.success(status === "STOPPED" ? `${c.name.split(" ")[0]} stopped` : `${c.name.split(" ")[0]} is active again`);
    });
  const unpause = (id: string) =>
    startTransition(async () => {
      const res = await removePause(id);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Pause removed");
    });

  const byDate = groupBy(pauses, (p) => p.date);

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start md:gap-6">
      <div className="grid gap-4">
        <motion.div variants={item}>
          <Link href="/customers" className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 font-bold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-5" aria-hidden />{t.nav.customers}
          </Link>
        </motion.div>

        {/* ---------- identity ---------- */}
        <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-4">
            <Avatar name={c.name} size={64} className={stopped ? "opacity-50" : undefined} />
            <div className="min-w-0">
              <h1 className="font-display text-[28px] leading-tight font-bold tracking-tight">{c.name}</h1>
              <p className="tabular mt-0.5 font-semibold text-muted-foreground">{c.phone}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {stopped ? <StatusChip tone="muted">{t.status.stopped}</StatusChip> : thisMonth.isPaid ? <StatusChip tone="paid">Paid this month</StatusChip> : thisMonth.isPartial ? <StatusChip tone="partial">Part paid</StatusChip> : <StatusChip tone="unpaid">Not paid this month</StatusChip>}
            {endsIn !== null && endsIn >= 0 && endsIn <= 7 && !stopped && <StatusChip tone="ending">{endsIn === 0 ? "Ends today" : `Ends in ${endsIn} days`}</StatusChip>}
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-muted px-2.5 text-[13px] font-bold"><VegMark food={c.food_type} />{t.food[c.food_type]}</span>
            <span className="inline-flex h-7 items-center rounded-full bg-primary-soft px-2.5 text-[13px] font-bold text-primary">{t.plan[c.meal_plan]}</span>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2">
            <QuickAction href={`tel:${digits ? `+${digits}` : c.phone}`} icon={<Phone />} label="Call" />
            <QuickAction href={digits ? `https://wa.me/${digits}` : undefined} icon={<MessageCircle />} label="WhatsApp" external />
            <QuickAction onClick={() => setSheet("pause")} icon={<Pause />} label="Pause" disabled={stopped} />
            <QuickAction onClick={renew} icon={<RefreshCw className={pending ? "animate-spin" : undefined} />} label="Renew" tone="turmeric" />
          </div>
        </motion.section>

        {/* ---------- plan details ---------- */}
        <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-bold">Plan</h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
            <Info label="Monthly price" value={<span className="tabular">{formatAED(c.monthly_price)}</span>} />
            <Info label="Area" value={c.area} />
            <Info label="Started" value={dayShort(c.start_date)} />
            <Info label="Ends" value={c.end_date ? dayShort(c.end_date) : "No end date"} />
            {c.building_or_address && <Info label="Building / flat" value={c.building_or_address} wide />}
            {c.notes && <Info label="Notes" value={c.notes} wide />}
          </dl>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => setSheet("edit")}><Pencil aria-hidden />Edit</Button>
            {stopped ? (
              <Button variant="secondary" onClick={() => setStatus("ACTIVE")} disabled={pending}><Play aria-hidden />Restart</Button>
            ) : (
              <Button variant="destructive" onClick={() => setSheet("stop")}><CircleStop aria-hidden />Stop meals</Button>
            )}
          </div>
        </motion.section>
      </div>

      <div className="grid gap-4 md:pt-[60px]">
        {/* ---------- pauses ---------- */}
        <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Coming pauses</h2>
            {!stopped && <Button variant="secondary" size="sm" onClick={() => setSheet("pause")}><CalendarPlus aria-hidden />Add</Button>}
          </div>
          {pauses.length === 0 ? (
            <p className="mt-3 text-muted-foreground">No pauses planned. Meals go out every day.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {Object.entries(byDate).map(([date, ps]) => (
                <li key={date} className="flex items-center gap-3 rounded-2xl bg-paused-soft/70 py-2 pr-2 pl-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{date === today ? "Today" : daysBetween(today, date) === 1 ? "Tomorrow" : dayLong(date)}</div>
                    <div className="text-sm font-semibold text-paused">{ps.map((p) => t.meal[p.meal]).join(", ")}</div>
                  </div>
                  {ps.map((p) => (
                    <button key={p.id} type="button" onClick={() => unpause(p.id)} disabled={pending} aria-label={`Remove ${t.meal[p.meal]} pause on ${dayMonth(date)}`} className="grid size-11 cursor-pointer place-items-center rounded-xl text-paused hover:bg-paused-soft">
                      <Trash2 className="size-[18px]" aria-hidden />
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </motion.section>

        {/* ---------- payments ---------- */}
        <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Payments</h2>
            <Link href="/payments" className="inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-primary"><Wallet className="size-4" aria-hidden />All payments</Link>
          </div>
          {!stopped && (
            <div className={cn("mt-3 rounded-2xl p-4", thisMonth.isPaid ? "bg-paid-soft" : "bg-unpaid-soft")}>
              <div className={cn("text-sm font-bold", thisMonth.isPaid ? "text-paid" : "text-unpaid")}>This month</div>
              <div className="tabular mt-1 font-display text-2xl font-bold">
                {thisMonth.isPaid ? `${formatAED(thisMonth.paid)} paid` : `${formatAED(thisMonth.remaining)} to collect`}
              </div>
              {thisMonth.isPartial && <div className="tabular text-sm font-semibold text-muted-foreground">{formatAED(thisMonth.paid)} of {formatAED(thisMonth.due)} paid</div>}
            </div>
          )}
          {payments.length === 0 ? (
            <p className="mt-3 text-muted-foreground">No payments recorded yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paid-soft text-paid"><Wallet className="size-[18px]" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{monthLabel(p.for_month)}</div>
                    <div className="text-sm text-muted-foreground">{dayShort(p.paid_on)} · {t.method[p.method]}</div>
                  </div>
                  <div className="tabular font-bold">{formatAED(p.amount)}</div>
                </li>
              ))}
            </ul>
          )}
        </motion.section>
      </div>

      <ResponsiveSheet open={sheet === "edit"} onOpenChange={(o) => setSheet(o ? "edit" : null)} title="Edit customer">
        <CustomerForm customer={c} today={today} onDone={() => { setSheet(null); router.refresh(); }} />
      </ResponsiveSheet>
      <ResponsiveSheet open={sheet === "pause"} onOpenChange={(o) => setSheet(o ? "pause" : null)} title={`Pause ${c.name.split(" ")[0]}`} description="No meal goes out on the days you pick.">
        <PauseForm customer={c} today={today} cutoff={cutoff} onDone={() => setSheet(null)} />
      </ResponsiveSheet>
      <ConfirmDialog
        open={sheet === "stop"}
        onOpenChange={(o) => setSheet(o ? "stop" : null)}
        title={`Stop ${c.name.split(" ")[0]}'s meals?`}
        body="From today they are not counted for cooking or payments. Their history stays, and you can restart them any time."
        confirmLabel="Stop meals"
        pending={pending}
        onConfirm={() => setStatus("STOPPED")}
      />
    </motion.div>
  );
}

function QuickAction({ icon, label, href, onClick, external, disabled, tone }: { icon: ReactNode; label: string; href?: string; onClick?: () => void; external?: boolean; disabled?: boolean; tone?: "turmeric" }) {
  const cls = cn(
    "flex h-[76px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[20px] text-[13px] font-bold transition-transform active:scale-95 [&_svg]:size-[22px]",
    tone === "turmeric" ? "bg-turmeric-soft text-paused" : "bg-primary-soft text-primary",
    disabled && "pointer-events-none opacity-40",
  );
  if (href) return <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{icon}{label}</a>;
  return <button type="button" onClick={onClick} disabled={disabled} className={cls}>{icon}{label}</button>;
}

function Info({ label, value, wide }: { label: string; value: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <dt className="text-sm font-bold text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

function groupBy<T>(arr: T[], key: (x: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const x of arr) (out[key(x)] ??= []).push(x);
  return out;
}
