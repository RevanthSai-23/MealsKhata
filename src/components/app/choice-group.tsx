"use client";

import { motion } from "motion/react";
import { useId, type ReactNode, type KeyboardEvent } from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Option<V extends string> = { value: V; label: ReactNode; hint?: ReactNode };

/**
 * Accessible single-choice group (radio buttons) styled as big tappable cards
 * with a sliding highlight. Arrow keys move the choice.
 */
export function ChoiceGroup<V extends string>({
  label,
  value,
  onChange,
  options,
  columns = 2,
  error,
  size = "md",
}: {
  label: string;
  value: V | undefined;
  onChange: (v: V) => void;
  options: Option<V>[];
  columns?: number;
  error?: string;
  size?: "md" | "sm";
}) {
  const id = useId();
  const onKey = (e: KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = options[(i + delta + options.length) % options.length];
    onChange(next.value);
    document.getElementById(`${id}-${next.value}`)?.focus();
  };
  return (
    <div className="grid gap-2">
      <span id={`${id}-label`} className="text-sm font-bold text-muted-foreground">{label}</span>
      <div role="radiogroup" aria-labelledby={`${id}-label`} aria-invalid={error ? true : undefined} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map((o, i) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              id={`${id}-${o.value}`}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on || (value === undefined && i === 0) ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "relative isolate flex cursor-pointer items-center gap-2 rounded-2xl border-[1.5px] border-input bg-card text-left font-bold transition-colors active:scale-[0.98]",
                size === "md" ? "min-h-[52px] px-3.5 py-2.5 text-[15px]" : "min-h-11 px-3 text-sm",
                on && "border-transparent text-primary",
                error && !value && "border-unpaid",
              )}
            >
              {on && <motion.span layoutId={`${id}-ind`} className="absolute -inset-[1.5px] -z-10 rounded-2xl border-2 border-primary bg-primary-soft" transition={spring} />}
              <span className="min-w-0">
                <span className="block">{o.label}</span>
                {o.hint && <span className="block text-[13px] font-semibold text-muted-foreground">{o.hint}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-unpaid">{error}</p>}
    </div>
  );
}
