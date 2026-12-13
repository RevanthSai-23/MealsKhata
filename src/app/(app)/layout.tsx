import { AppShell } from "@/components/shell/app-shell";
import { requireOwner } from "@/lib/auth";
import { getUnpaidCount } from "@/lib/data";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { supabase, owner } = await requireOwner();
  const unpaidCount = await getUnpaidCount(supabase, owner.id);
  return (
    <AppShell messName={owner.mess_name} ownerName={owner.owner_name} unpaidCount={unpaidCount}>
      {children}
    </AppShell>
  );
}
