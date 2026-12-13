import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { idSchema } from "@/lib/schemas/customer";
import { monthStart, todayInDubai } from "@/lib/dates";
import { paymentStatus } from "@/lib/meals";
import { toNumber } from "@/lib/money";
import { CustomerDetail } from "@/components/customers/customer-detail";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerPage({ params }: PageProps<"/customers/[id]">) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const { supabase, owner } = await requireOwner();
  const today = todayInDubai();

  const [{ data: customer }, { data: pauses }, { data: payments }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).eq("owner_id", owner.id).maybeSingle(),
    supabase.from("pauses").select("*").eq("customer_id", id).eq("owner_id", owner.id).gte("date", today).order("date"),
    supabase.from("payments").select("*").eq("customer_id", id).eq("owner_id", owner.id).order("for_month", { ascending: false }).order("paid_on", { ascending: false }).limit(36),
  ]);
  if (!customer) notFound();

  const month = monthStart(today);
  const c = { ...customer, monthly_price: toNumber(customer.monthly_price) };
  const pays = (payments ?? []).map((p) => ({ ...p, amount: toNumber(p.amount) }));
  return (
    <CustomerDetail
      customer={c}
      pauses={pauses ?? []}
      payments={pays}
      thisMonth={paymentStatus(c, pays, month)}
      today={today}
      cutoff={owner.pause_cutoff_time}
    />
  );
}
