"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** The mess monogram: first letter in a peacock squircle with a turmeric ring that draws itself. */
export function Monogram({ letter, size = 48, className, draw = true }: { letter: string; size?: number; className?: string; draw?: boolean }) {
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center font-display font-extrabold text-white", className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        fontSize: size * 0.46,
        background: "linear-gradient(150deg,#1B6878,#0B3843)",
        boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.18)",
      }}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="absolute" style={{ inset: -size * 0.09, width: size * 1.18, height: size * 1.18 }}>
        <motion.rect
          x="3" y="3" width="94" height="94" rx="32" fill="none" stroke="#F0B53A" strokeWidth="3.2"
          initial={draw ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </svg>
      <span className="relative">{letter.toUpperCase()}</span>
    </div>
  );
}
