"use client";

import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { t } from "@/lib/copy/en";
import { cn } from "@/lib/utils";

function subscribe(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const isDark = () => document.documentElement.classList.contains("dark");

export function useIsDark() {
  // The server assumes dark, the default, so the icon does not flip on first load.
  return useSyncExternalStore(subscribe, isDark, () => true);
}

export function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    /* private mode: ignore */
  }
}

export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const dark = useIsDark();
  const label = dark ? t.common.lightMode : t.common.darkMode;
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={() => setTheme(!dark)}
      aria-label={withLabel ? undefined : label}
      className={cn("flex cursor-pointer items-center gap-3", className)}
    >
      <span className="relative grid size-5 place-items-center" aria-hidden>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dark ? "sun" : "moon"}
            initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid"
          >
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </motion.span>
        </AnimatePresence>
      </span>
      {withLabel && <span>{label}</span>}
    </motion.button>
  );
}
