import { requireOwner } from "@/lib/auth";
import { getDashboard } from "@/lib/data";
import { greeting } from "@/lib/dates";
import { HomeView } from "@/components/home/home-view";

export default async function HomePage() {
  const { supabase, owner } = await requireOwner();
  const d = await getDashboard(supabase, owner.id);
  return <HomeView d={d} ownerName={owner.owner_name} messName={owner.mess_name} greeting={greeting()} />;
}
