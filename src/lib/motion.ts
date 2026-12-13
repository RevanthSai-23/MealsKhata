import type { Transition, Variants } from "motion/react";

/** Shared motion tokens so every animation has the same rhythm. Keep them short (< 300ms) for UI feedback. */
export const ease = [0.22, 1, 0.36, 1] as const;
export const spring: Transition = { type: "spring", stiffness: 420, damping: 34 };
export const softSpring: Transition = { type: "spring", stiffness: 200, damping: 26 };

/** Staggered list reveal: wrap with `list`, give children `item`. */
export const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.03 } },
};
export const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 28 } },
};
