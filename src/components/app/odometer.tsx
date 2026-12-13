"use client";

import { motion, useReducedMotion } from "motion/react";
import { formatAmount } from "@/lib/money";

/**
 * Number whose digits roll into place like a counter. Re-rolls when the value changes.
 * Screen readers get the plain number.
 */
export function Odometer({ value, delay = 0, className }: { value: number; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const text = formatAmount(Math.round(value));
  if (reduce) return <span className={`tabular ${className ?? ""}`}>{text}</span>;
  const chars = text.split("");
  return (
    <span className={`tabular inline-flex leading-none ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      {chars.map((ch, i) => {
        const fromRight = chars.length - i; // stable key so digits keep their column when the length changes
        if (!/\d/.test(ch)) return <span key={`sep-${fromRight}`} aria-hidden className="inline-block h-[1em] leading-[1em]">{ch}</span>;
        return (
          <span key={`d-${fromRight}`} aria-hidden className="inline-block h-[1em] overflow-hidden">
            <motion.span
              className="flex flex-col"
              initial={{ y: "0em" }}
              animate={{ y: `${-Number(ch)}em` }}
              transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.9, delay: delay + fromRight * 0.05 }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1em] leading-[1em]">{n}</span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
