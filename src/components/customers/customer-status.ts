import type { CustomerRow } from "@/lib/data";
import { t } from "@/lib/copy/en";

/** The single most important status to show on a customer row. */
export function primaryStatus(c: CustomerRow): { tone: "muted" | "paused" | "ending" | "unpaid" | "partial" | "paid"; label: string } {
  if (c.status === "STOPPED") return { tone: "muted", label: t.status.stopped };
  if (c.pausedTomorrow.length) return { tone: "paused", label: t.status.paused };
  if (c.endsInDays !== null && c.endsInDays >= 0 && c.endsInDays <= 7) return { tone: "ending", label: c.endsInDays === 0 ? "Ends today" : `Ends in ${c.endsInDays}d` };
  if (c.pay.isPartial) return { tone: "partial", label: t.status.partial };
  if (!c.pay.isPaid) return { tone: "unpaid", label: t.status.unpaid };
  return { tone: "paid", label: t.status.paid };
}
