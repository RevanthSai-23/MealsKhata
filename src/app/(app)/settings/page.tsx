import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, owner } = await requireOwner();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims.email === "string" ? data.claims.email : "";
  return (
    <SettingsView
      email={email}
      initial={{
        messName: owner.mess_name,
        ownerName: owner.owner_name,
        phone: owner.phone ?? "",
        cutoff: owner.pause_cutoff_time.slice(0, 5),
        template: owner.reminder_template,
      }}
    />
  );
}
