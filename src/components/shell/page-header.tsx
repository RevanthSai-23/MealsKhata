import Link from "next/link";
import type { ReactNode } from "react";
import { Settings } from "lucide-react";
import { t } from "@/lib/copy/en";

/** Big page title with an optional subtitle and actions. On phones it also shows a Settings shortcut. */
export function PageHeader({ title, subtitle, actions, settingsLink = true }: { title: string; subtitle?: ReactNode; actions?: ReactNode; settingsLink?: boolean }) {
  return (
    <header className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-[34px] leading-none font-bold tracking-[-0.035em] md:text-[40px]">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] font-semibold text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        {settingsLink && (
        <Link href="/settings" aria-label={t.nav.settings} className="grid size-12 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-[var(--shadow-card)] md:hidden">
          <Settings className="size-5" aria-hidden />
        </Link>
        )}
      </div>
    </header>
  );
}
