import { motion, type Transition } from "motion/react";
import { initials } from "./data";

export const spring: Transition = { type: "spring", stiffness: 380, damping: 32 };
export const softSpring: Transition = { type: "spring", stiffness: 160, damping: 24 };
export const ease = [0.22, 1, 0.36, 1] as const;

/** Container + item variants for staggered reveal */
export const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
export const item = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 26 } },
} as const;

/** Rolling digits, like a premium odometer. Re-rolls whenever value changes. */
export function Odometer({ value, delay = 0, format = true }: { value: number; delay?: number; format?: boolean }) {
  const text = format ? value.toLocaleString("en-US") : String(value);
  const chars = text.split("");
  return (
    <span className="odo num" aria-label={text}>
      {chars.map((ch, i) => {
        if (!/\d/.test(ch)) return <span className="sep" key={`s${i}`} aria-hidden>{ch}</span>;
        const d = Number(ch);
        return (
          <span key={`${chars.length - i}`} aria-hidden style={{ display: "inline-block", height: "1em", overflow: "hidden" }}>
            <motion.span
              className="col"
              initial={{ y: "0em" }}
              animate={{ y: `${-d}em` }}
              transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.9, delay: delay + (chars.length - i) * 0.06 }}
            >
              {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export function Avatar({ name, hue, size = 44 }: { name: string; hue: number; size?: number }) {
  return (
    <span
      className="av"
      style={{
        width: size, height: size, fontSize: size * 0.34,
        background: `hsl(${hue} 55% var(--av-l, 90%))`,
        color: `hsl(${hue} 50% var(--av-fg, 28%))`,
      }}
    >
      {initials(name)}
    </span>
  );
}

export const Mark = ({ veg }: { veg: boolean }) => <span className={`mark ${veg ? "veg" : "nv"}`} role="img" aria-label={veg ? "Veg" : "Non-veg"} />;

export function Thali() {
  return (
    <svg className="thali" viewBox="0 0 200 200" aria-hidden>
      <g fill="none" stroke="#fff" strokeWidth="1.4">
        <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="80" /><circle cx="100" cy="100" r="34" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={100 + 58 * Math.cos((a * Math.PI) / 180)} cy={100 + 58 * Math.sin((a * Math.PI) / 180)} r="15" />
        ))}
      </g>
    </svg>
  );
}

export function Monogram({ size, layoutId }: { size: number; layoutId?: string }) {
  return (
    <motion.div layoutId={layoutId} className="monogram" style={{ width: size, height: size, borderRadius: size * 0.32, fontSize: size * 0.46 }} transition={softSpring}>
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: -size * 0.09, width: size * 1.18, height: size * 1.18 }} aria-hidden>
        <motion.rect x="3" y="3" width="94" height="94" rx="32" fill="none" stroke="#F0B53A" strokeWidth="3.2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease, delay: 0.15 }} />
      </svg>
      <span style={{ position: "relative" }}>A</span>
    </motion.div>
  );
}
