"use client";

import { Toaster as Sonner } from "sonner";

/** Success / error toasts. Polite live region, auto-dismiss, never steals focus. */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      duration={3500}
      offset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
      mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)" }}
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-0 !bg-foreground !text-background !shadow-[var(--shadow-float)] !font-sans !text-[15px] !font-bold !gap-3 !py-3.5",
          icon: "!text-paid",
          description: "!text-background/70 !font-medium",
          actionButton: "!bg-background !text-foreground !rounded-xl !font-bold",
        },
      }}
    />
  );
}
