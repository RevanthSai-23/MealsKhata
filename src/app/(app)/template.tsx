"use client";

import { motion } from "motion/react";
import { ease } from "@/lib/motion";

/** Re-mounts on every navigation, so each screen fades and slides in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease }}>
      {children}
    </motion.div>
  );
}
