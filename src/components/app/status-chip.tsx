import { Check, Pause, X, CircleDashed, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const STYLES = {
  paid: { cls: "bg-paid-soft text-paid", icon: Check },
  unpaid: { cls: "bg-unpaid-soft text-unpaid", icon: X },
  partial: { cls: "bg-paused-soft text-paused", icon: CircleDashed },
  paused: { cls: "bg-paused-soft text-paused", icon: Pause },
  ending: { cls: "bg-paused-soft text-paused", icon: Clock },
  info: { cls: "bg-primary-soft text-primary", icon: null },
  muted: { cls: "bg-muted text-muted-foreground", icon: null },
} as const;

/** Status always shows an icon AND a word, never colour alone. */
export function StatusChip({ tone, children, className }: { tone: keyof typeof STYLES; children: ReactNode; className?: string }) {
  const { cls, icon: Icon } = STYLES[tone];
  return (
    <span className={cn("inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[13px] font-bold whitespace-nowrap", cls, className)}>
      {Icon && <Icon className="size-3.5" strokeWidth={3} aria-hidden />}
      {children}
    </span>
  );
}
