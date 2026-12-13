"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatAmount } from "@/lib/money";
import { monthLabel } from "@/lib/dates";
import { ease } from "@/lib/motion";

const W = 300;
const H = 150;

/**
 * Cumulative money collected this month. The line draws itself, and the owner can
 * drag (or use arrow keys) to read the total on any past day.
 */
export function CollectionChart({ cumulative, expected, daysInMonth, month }: { cumulative: number[]; expected: number; daysInMonth: number; month: string }) {
  const gid = useId();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const monthShort = monthLabel(month).split(" ")[0].slice(0, 3);
  const monthFull = monthLabel(month).split(" ")[0];

  const todayIdx = cumulative.length - 1;
  const top = Math.max(expected, cumulative[todayIdx] ?? 0, 1);
  const x = (i: number) => (daysInMonth > 1 ? (i / (daysInMonth - 1)) * W : 0);
  const y = (v: number) => H - (v / top) * (H - 14) - 2;
  const pts = cumulative.map((v, i) => [x(i), y(v)] as const);
  const path = pts.reduce((acc, [px, py], i) => {
    if (i === 0) return `M${px},${py}`;
    const [qx, qy] = pts[i - 1];
    const cx = (qx + px) / 2;
    return `${acc} C${cx},${qy} ${cx},${py} ${px},${py}`;
  }, "");
  const last = pts[todayIdx] ?? [0, H];
  const area = pts.length > 1 ? `${path} L${last[0]},${H} L0,${H} Z` : "";

  const h = hover ?? todayIdx;
  const hp = pts[h] ?? [0, H];
  const value = cumulative[h] ?? 0;
  const pct = expected > 0 ? Math.round(((cumulative[todayIdx] ?? 0) / expected) * 100) : 0;
  const todayPct = (x(todayIdx) / W) * 100;

  const pick = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const d = Math.round(((e.clientX - r.left) / r.width) * (daysInMonth - 1));
    setHover(Math.max(0, Math.min(todayIdx, d)));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setHover((cur) => Math.max(0, Math.min(todayIdx, (cur ?? todayIdx) + (e.key === "ArrowLeft" ? -1 : 1))));
  };

  return (
    <section className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[13px] font-extrabold tracking-wide text-muted-foreground uppercase">{hover === null ? "So far this month" : `By ${h + 1} ${monthFull}`}</div>
          <div className="tabular mt-1.5 font-display text-[30px] leading-none font-bold" aria-live="polite">
            <span className="mr-1 text-base text-muted-foreground">AED</span>{formatAmount(value)}
          </div>
        </div>
        <span className="tabular inline-flex h-7 items-center rounded-full bg-primary-soft px-2.5 text-[13px] font-bold text-primary">{pct}% of month</span>
      </div>

      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={`Money collected in ${monthFull}. Use arrow keys to read each day.`}
        aria-valuemin={1}
        aria-valuemax={todayIdx + 1}
        aria-valuenow={h + 1}
        aria-valuetext={`${h + 1} ${monthFull}: AED ${formatAmount(value)}`}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
        className="relative mt-4 h-[150px] cursor-crosshair touch-pan-y rounded-lg"
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--primary)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {expected > 0 && <line x1="0" x2={W} y1={y(expected)} y2={y(expected)} stroke="var(--border)" strokeDasharray="4 5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
          <line x1={x(todayIdx)} x2={x(todayIdx)} y1="0" y2={H} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {hover !== null && <line x1={hp[0]} x2={hp[0]} y1="0" y2={H} stroke="var(--primary)" strokeOpacity=".4" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
          {area && <motion.path d={area} fill={`url(#${gid})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 1.2 }} />}
          {pts.length > 1 && (
            <motion.path
              d={path}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, ease, delay: 0.3 }}
            />
          )}
        </svg>
        <motion.span
          aria-hidden
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card bg-turmeric shadow-[0_0_0_6px_color-mix(in_srgb,var(--turmeric)_25%,transparent)]"
          style={{ left: `${(hp[0] / W) * 100}%`, top: `${(hp[1] / H) * 100}%` }}
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: reduce ? 0 : 1.5 }}
        />
        {expected > 0 && (
          <span className="pointer-events-none absolute right-0 -translate-y-1/2 bg-card pl-1.5 text-[11px] font-extrabold text-muted-foreground" style={{ top: `${(y(expected) / H) * 100}%` }} aria-hidden>
            Expected
          </span>
        )}
      </div>

      {/* Axis: "Today" sits under today's date, and hides the end labels it would overlap. */}
      <div className="relative mt-2 h-4 text-xs font-bold text-muted-foreground" aria-hidden>
        {todayPct > 12 && <span className="absolute left-0">1 {monthShort}</span>}
        <span
          className="absolute -translate-x-1/2 text-foreground"
          style={{ left: `${Math.min(Math.max(todayPct, 6), 94)}%` }}
        >
          Today
        </span>
        {todayPct < 82 && <span className="absolute right-0">{daysInMonth} {monthShort}</span>}
      </div>
      {cumulative[todayIdx] === 0 && <p className="mt-3 text-sm text-muted-foreground">No payments recorded yet this month. Mark payments on the Payments screen.</p>}
    </section>
  );
}
