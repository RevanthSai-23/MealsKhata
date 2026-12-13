import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { getCustomerRows } from "@/lib/data";
import { todayInDubai } from "@/lib/dates";
import { CustomersView } from "@/components/customers/customers-view";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage() {
  const { supabase, owner } = await requireOwner();
  const rows = await getCustomerRows(supabase, owner.id);
  return <CustomersView rows={rows} today={todayInDubai()} />;
}
