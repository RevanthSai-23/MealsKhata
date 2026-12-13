import { CalendarDays, House, Settings, Users, Wallet, type LucideIcon } from "lucide-react";
import { t } from "@/lib/copy/en";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const MAIN_NAV: NavItem[] = [
  { href: "/", label: t.nav.home, icon: House },
  { href: "/customers", label: t.nav.customers, icon: Users },
  { href: "/tomorrow", label: t.nav.tomorrow, icon: CalendarDays },
  { href: "/payments", label: t.nav.payments, icon: Wallet },
];
export const SETTINGS_NAV: NavItem = { href: "/settings", label: t.nav.settings, icon: Settings };

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
