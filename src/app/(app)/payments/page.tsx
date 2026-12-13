import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { addMonthsISO, monthStart, todayInDubai } from "@/lib/dates";
import { billableInMonth, monthSummary, paymentStatus } from "@/lib/meals";
import { toNumber } from "@/lib/money";
import { PaymentsView, type PayRow } from "@/components/payments/payments-view";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({ searchParams }: PageProps<"/payments">) {
  const { supabase, owner } = await requireOwner();
  const sp = await searchParams;
  const today = todayInDubai();
  const current = monthStart(today);
  const raw = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? `${sp.month}-01` : current;
  // Allow one year back and one month ahead.
  const month = raw < addMonthsISO(current, -12) || raw > addMonthsISO(current, 1) ? current : raw;
  const filter = sp.filter === "paid" || sp.filter === "all" ? sp.filter : "unpaid";

  const [{ data: customers, error }, { data: payments }] = await Promise.all([
    supabase.from("customers").select("id, name, phone, area, status, start_date, end_date, monthly_price").eq("owner_id", owner.id),
    supabase.from("payments").select("id, customer_id, for_month, amount, paid_on, method").eq("owner_id", owner.id).eq("for_month", month).order("paid_on"),
  ]);
  if (error) throw new Error("Could not load payments");

  const pays = (payments ?? []).map((p) => ({ ...p, amount: toNumber(p.amount) }));
  const billable = billableInMonth((customers ?? []).map((c) => ({ ...c, monthly_price: toNumber(c.monthly_price) })), month);
  const rows: PayRow[] = billable
    .map((c) => ({ customer: c, status: paymentStatus(c, pays, month), payments: pays.filter((p) => p.customer_id === c.id) }))
    .sort((a, b) => Number(a.status.isPaid) - Number(b.status.isPaid) || b.status.remaining - a.status.remaining || a.customer.name.localeCompare(b.customer.name));

  return (
    <PaymentsView
      key={month}
      month={month}
      currentMonth={current}
      today={today}
      filter={filter}
      rows={rows}
      summary={monthSummary(billable, pays, month)}
      template={owner.reminder_template}
      messName={owner.mess_name}
    />
  );
}
