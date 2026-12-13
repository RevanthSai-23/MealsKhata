"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, CheckCheck, ChevronLeft, ChevronRight, MessageCircle, Send, Trash2, Wallet } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/app/avatar";
import { StatusChip } from "@/components/app/status-chip";
import { Odometer } from "@/components/app/odometer";
import { EmptyState } from "@/components/app/empty-state";
import { ResponsiveSheet } from "@/components/app/responsive-sheet";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { PayForm } from "./pay-form";
import type { Customer, Payment } from "@/lib/database.types";
import type { MonthSummary, PaymentStatus } from "@/lib/meals";
import { addMonthsISO, dayMonth, monthLabel } from "@/lib/dates";
import { formatAED, formatAmount } from "@/lib/money";
import { fillTemplate, whatsappChatLink } from "@/lib/whatsapp";
import { deletePayment } from "@/app/(app)/payments/actions";
import { t } from "@/lib/copy/en";
import { item, list, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type PayRow = {
  customer: Pick<Customer, "id" | "name" | "phone" | "area" | "monthly_price">;
  status: PaymentStatus;
  payments: Pick<Payment, "id" | "amount" | "paid_on" | "method">[];
};
type Filter = "unpaid" | "paid" | "all";

type Props = {
  month: string;
  currentMonth: string;
  today: string;
  filter: Filter;
  rows: PayRow[];
  summary: MonthSummary;
  template: string;
  messName: string;
};

export function PaymentsView({ month, currentMonth, today, filter: initialFilter, rows, summary, template, messName }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(initialFilter);
  // Order and visibility are fixed when the screen opens, so a card stays put after "Mark paid".
  const [order] = useState(() => rows.map((r) => r.customer.id));
  const [stayVisible, setStayVisible] = useState<Set<string>>(() => new Set());
  const [paying, setPaying] = useState<PayRow | null>(null);
  const [removing, setRemoving] = useState<{ id: string; name: string; amount: number } | null>(null);
  const [remindAll, setRemindAll] = useState(false);
  const [sent, setSent] = useState<Set<string>>(() => new Set());
  const [pending, startTransition] = useTransition();

  const monthName = monthLabel(month);
  const sorted = [...rows].sort((a, b) => idx(order, a.customer.id) - idx(order, b.customer.id));
  const unpaid = rows.filter((r) => !r.status.isPaid);
  const shown = sorted.filter((r) =>
    filter === "all" ? true : filter === "paid" ? r.status.isPaid || stayVisible.has(r.customer.id) : !r.status.isPaid || stayVisible.has(r.customer.id),
  );

  const changeFilter = (f: Filter) => {
    setFilter(f);
    setStayVisible(new Set());
    router.replace(`/payments?month=${month.slice(0, 7)}&filter=${f}`, { scroll: false });
  };
  const goMonth = (delta: number) => router.push(`/payments?month=${addMonthsISO(month, delta).slice(0, 7)}&filter=${filter}`, { scroll: false });
  const canNext = month < addMonthsISO(currentMonth, 1);
  const canPrev = month > addMonthsISO(currentMonth, -12);

  const reminder = (r: PayRow) => {
    const msg = fillTemplate(template, {
      name: r.customer.name.trim().split(/\s+/)[0],
      messName,
      amount: formatAmount(r.status.remaining),
      month: monthName,
    });
    return whatsappChatLink(r.customer.phone, msg);
  };

  const remove = () =>
    removing &&
    startTransition(async () => {
      const res = await deletePayment(removing.id);
      if (!res.ok) return void toast.error(res.error);
      setRemoving(null);
      toast.success("Payment removed");
    });

  const pct = summary.expected > 0 ? Math.min(100, (summary.collected / summary.expected) * 100) : 0;

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="grid grid-cols-1 gap-5">
      <motion.div variants={item}>
        <PageHeader title={t.nav.payments} subtitle="Who has paid, who hasn't" />
      </motion.div>

      {/* ---------- month selector ---------- */}
      <motion.div variants={item} className="flex items-center justify-between rounded-[22px] border border-border bg-card p-1.5 shadow-[var(--shadow-card)] md:max-w-sm">
        <Button variant="ghost" size="icon" onClick={() => goMonth(-1)} disabled={!canPrev} aria-label="Previous month"><ChevronLeft /></Button>
        <motion.span key={month} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="tabular font-display text-lg font-bold">
          {monthName}
          {month === currentMonth && <span className="ml-2 align-middle text-xs font-extrabold text-primary uppercase">This month</span>}
        </motion.span>
        <Button variant="ghost" size="icon" onClick={() => goMonth(1)} disabled={!canNext} aria-label="Next month"><ChevronRight /></Button>
      </motion.div>

      {rows.length === 0 ? (
        <EmptyState icon={Wallet} title="No one to collect from" body={`No active customer has a plan in ${monthName}.`} action={<Button render={<Link href="/customers?add=1" />} nativeButton={false}>{t.common.addCustomer}</Button>} />
      ) : (
        <>
          {/* ---------- summary ---------- */}
          <motion.section variants={item} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)] md:p-6">
            <div className="grid gap-5 md:grid-cols-[1.2fr_1fr] md:items-end">
              <div>
                <span className="text-[13px] font-extrabold tracking-wide text-muted-foreground uppercase">Collected</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-lg font-bold text-muted-foreground">AED</span>
                  <Odometer value={Math.round(summary.collected)} className="font-display text-[46px] leading-none font-bold tracking-[-0.03em]" />
                </div>
                <p className="tabular mt-1 text-sm font-semibold text-muted-foreground">of {formatAED(summary.expected)} expected</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-unpaid-soft p-3">
                  <div className="text-[13px] font-bold text-unpaid">To collect</div>
                  <div className="tabular mt-0.5 font-display text-xl font-bold">{formatAED(summary.pending)}</div>
                </div>
                <div className="rounded-2xl bg-paid-soft p-3">
                  <div className="text-[13px] font-bold text-paid">Paid</div>
                  <div className="tabular mt-0.5 font-display text-xl font-bold">{summary.paidCount} of {summary.paidCount + summary.unpaidCount}</div>
                </div>
              </div>
            </div>
            <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Share collected" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
              <motion.div className="h-full rounded-full bg-paid" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
            </div>
          </motion.section>

          {/* ---------- filter + remind all ---------- */}
          <motion.div variants={item} className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-3 rounded-2xl bg-muted p-1" role="group" aria-label="Show">
              <LayoutGroup id="pay-filter">
                {([["unpaid", `Not paid`, unpaid.length], ["paid", "Paid", rows.length - unpaid.length], ["all", "All", rows.length]] as const).map(([f, label, n]) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => changeFilter(f)}
                    className={cn("relative isolate flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-bold text-muted-foreground", filter === f && "text-foreground")}
                  >
                    {filter === f && <motion.span layoutId="pay-ind" className="absolute inset-0 -z-10 rounded-xl bg-card shadow-[var(--shadow-card)]" transition={spring} />}
                    {label}<span className="tabular text-xs opacity-70">{n}</span>
                  </button>
                ))}
              </LayoutGroup>
            </div>
            {unpaid.length > 0 && (
              <Button variant="secondary" onClick={() => setRemindAll(true)}>
                <Send aria-hidden />Remind all {unpaid.length}
              </Button>
            )}
          </motion.div>

          {/* ---------- list ---------- */}
          {shown.length === 0 ? (
            <EmptyState
              icon={filter === "unpaid" ? CheckCheck : Wallet}
              title={filter === "unpaid" ? "Everyone has paid" : "No payments yet"}
              body={filter === "unpaid" ? `All payments for ${monthName} are in. Well done.` : `No one has paid for ${monthName} yet.`}
            />
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              <AnimatePresence initial={false}>
                {shown.map((r) => (
                  <motion.li key={r.customer.id} layout variants={item} exit={{ opacity: 0, scale: 0.96 }}>
                    <PayCard
                      row={r}
                      reminderLink={r.status.isPaid ? null : reminder(r)}
                      onPay={() => setPaying(r)}
                      onRemove={(p) => setRemoving({ id: p.id, name: r.customer.name, amount: p.amount })}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </>
      )}

      <ResponsiveSheet
        open={!!paying}
        onOpenChange={(o) => !o && setPaying(null)}
        title={paying ? `${paying.customer.name.split(" ")[0]} paid` : "Mark as paid"}
        description={paying ? `${monthName} · ${formatAED(paying.status.due)} a month` : undefined}
      >
        {paying && (
          <PayForm
            row={paying}
            month={month}
            today={today}
            onDone={() => {
              setStayVisible((s) => new Set(s).add(paying.customer.id));
              setPaying(null);
            }}
          />
        )}
      </ResponsiveSheet>

      <ResponsiveSheet open={remindAll} onOpenChange={setRemindAll} title="Remind everyone" description="Tap Send for each person. WhatsApp opens with the message ready, so you only press send.">
        <ul className="grid gap-2">
          {unpaid.map((r) => {
            const link = reminder(r);
            const done = sent.has(r.customer.id);
            return (
              <li key={r.customer.id} className="flex items-center gap-3 rounded-2xl border border-border p-3">
                <Avatar name={r.customer.name} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{r.customer.name}</div>
                  <div className="tabular text-sm font-semibold text-unpaid">{formatAED(r.status.remaining)}</div>
                </div>
                {link ? (
                  <Button
                    size="sm"
                    variant={done ? "outline" : "default"}
                    render={<a href={link} target="_blank" rel="noopener noreferrer" onClick={() => setSent((s) => new Set(s).add(r.customer.id))} />}
                    nativeButton={false}
                  >
                    {done ? <><Check aria-hidden />Sent</> : <><MessageCircle aria-hidden />Send</>}
                  </Button>
                ) : (
                  <span className="text-xs font-semibold text-muted-foreground">Phone not valid</span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">{sent.size} of {unpaid.length} opened</p>
      </ResponsiveSheet>

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Remove this payment?"
        body={removing ? `${formatAED(removing.amount)} from ${removing.name} will be removed. Do this only if it was entered by mistake.` : ""}
        confirmLabel="Remove payment"
        pending={pending}
        onConfirm={remove}
      />
    </motion.div>
  );
}

function PayCard({ row: r, reminderLink, onPay, onRemove }: { row: PayRow; reminderLink: string | null; onPay: () => void; onRemove: (p: PayRow["payments"][number]) => void }) {
  const s = r.status;
  return (
    <div className={cn("rounded-[24px] border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-colors", s.isPaid && "border-paid/30")}>
      <div className="flex items-center gap-3">
        <Link href={`/customers/${r.customer.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl">
          <Avatar name={r.customer.name} size={46} />
          <span className="min-w-0">
            <span className="block truncate text-base font-bold">{r.customer.name}</span>
            <span className="block truncate text-[13px] font-medium text-muted-foreground">{r.customer.area}</span>
          </span>
        </Link>
        <div className="text-right">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={s.isPaid ? "paid" : s.isPartial ? "part" : "unpaid"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
              {s.isPaid ? <StatusChip tone="paid">{t.status.paid}</StatusChip> : s.isPartial ? <StatusChip tone="partial">{t.status.partial}</StatusChip> : <StatusChip tone="unpaid">{t.status.unpaid}</StatusChip>}
            </motion.div>
          </AnimatePresence>
          <div className={cn("tabular mt-1 font-display text-lg font-bold", !s.isPaid && "text-unpaid")}>{formatAED(s.isPaid ? s.paid : s.remaining)}</div>
        </div>
      </div>

      {r.payments.length > 0 && (
        <ul className="mt-3 grid gap-1 rounded-2xl bg-card-2 p-2">
          {r.payments.map((p) => (
            <li key={p.id} className="flex items-center gap-2 pl-2 text-sm">
              <Check className="size-4 shrink-0 text-paid" strokeWidth={3} aria-hidden />
              <span className="tabular min-w-0 flex-1 truncate font-semibold">{formatAED(p.amount)} · {dayMonth(p.paid_on)} · {t.method[p.method]}</span>
              <button type="button" onClick={() => onRemove(p)} aria-label={`Remove payment of ${formatAED(p.amount)}`} className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-unpaid">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!s.isPaid && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {reminderLink ? (
            <Button variant="outline" size="sm" render={<a href={reminderLink} target="_blank" rel="noopener noreferrer" />} nativeButton={false}>
              <MessageCircle aria-hidden />Remind
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled title="This phone number is not a UAE number">
              <MessageCircle aria-hidden />No WhatsApp
            </Button>
          )}
          <Button size="sm" onClick={onPay}><Check aria-hidden />Mark paid</Button>
        </div>
      )}
    </div>
  );
}

function idx(order: string[], id: string): number {
  const i = order.indexOf(id);
  return i === -1 ? order.length : i;
}
