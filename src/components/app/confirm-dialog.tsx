"use client";

import { Loader2 } from "lucide-react";
import { ResponsiveSheet } from "./responsive-sheet";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/copy/en";

/** Ask before anything destructive. The risky button is red and separate from Cancel. */
export function ConfirmDialog({
  open, onOpenChange, title, body, confirmLabel, onConfirm, pending,
}: { open: boolean; onOpenChange: (o: boolean) => void; title: string; body: string; confirmLabel: string; onConfirm: () => void; pending?: boolean }) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange} title={title} description={body}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" size="lg" onClick={() => onOpenChange(false)}>{t.common.cancel}</Button>
        <Button size="lg" className="bg-unpaid text-white shadow-none hover:bg-unpaid/90" onClick={onConfirm} disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {confirmLabel}
        </Button>
      </div>
    </ResponsiveSheet>
  );
}
