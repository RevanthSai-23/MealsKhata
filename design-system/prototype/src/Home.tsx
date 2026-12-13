import { motion, AnimatePresence } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { Sunrise, Sun, Moon, CookingPot, ArrowRight, MessageCircle, Share2, RefreshCw, Users, PauseCircle, ChevronRight, TrendingUp } from "lucide-react";
import { type Customer, type Meal, MEALS, MEAL_NAME, mealCounts, money, dailyCumulative } from "./data";
import { Odometer, Avatar, Mark, Thali, Monogram, list, item, ease } from "./ui";

export const MEAL_ICON: Record<Meal, typeof Sun> = { B: Sunrise, L: Sun, D: Moon };

type Props = {
  customers: Customer[];
  theme: "light" | "dark";
  onTheme: () => void;
  go: (tab: "customers" | "tomorrow" | "payments", opt?: string) => void;
  intro: boolean;
};

export function Home({ customers, theme, onTheme, go, intro }: Props) {
  const t = useMemo(() => mealCounts(customers, true), [customers]);
  const m = useMemo(() => money(customers), [customers]);
  const ending = customers.filter((c) => c.endsInDays !== undefined);
  const paused = customers.filter((c) => c.pausedTomorrow);
  const base = intro ? 0.55 : 0; // wait for the splash hand-off

  const words1 = ["Good", "morning,"];
  return (
    <motion.div variants={list} initial="hidden" animate="show" transition={{ delayChildren: base }}>
      <motion.div className="head" variants={item}>
        <div className="row" style={{ gap: 12 }}>
          <Monogram size={50} layoutId="brand" />
          <div>
            <div className="eyebrow">Amaravati Mess</div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Ravi Teja</div>
          </div>
        </div>
        <motion.button className="round" onClick={onTheme} whileTap={{ scale: 0.9 }} aria-label="Switch light or dark">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={theme} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.6 }} transition={{ duration: 0.25 }} style={{ display: "grid" }}>
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>

      <h1 className="greet">
        {words1.map((w, i) => (
          <motion.span key={w} className="w" initial={{ opacity: 0, y: 16, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.6, ease, delay: base + 0.1 + i * 0.08 }}>{w}</motion.span>
        ))}
        <br />
        <motion.span className="w soft" initial={{ opacity: 0, y: 16, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.6, ease, delay: base + 0.28 }}>Ravi.</motion.span>
      </h1>
      <motion.p className="verdict" variants={item}>
        Tomorrow you cook <b>{t.total} meals</b>, and <b>AED {m.pending.toLocaleString("en-US")}</b> is still to collect this month.
      </motion.p>

      {/* ---------- HERO ---------- */}
      <motion.section className="hero" variants={item} aria-label="Meals to cook tomorrow">
        <motion.div className="blob" style={{ width: 220, height: 220, background: "rgba(240,181,58,.55)", top: -110, right: -60 }}
          animate={{ x: [0, -40, 10, 0], y: [0, 30, 50, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="blob" style={{ width: 260, height: 260, background: "rgba(3,28,34,.85)", bottom: -150, left: -90 }}
          animate={{ x: [0, 50, 20, 0], y: [0, -30, 10, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="blob" style={{ width: 160, height: 160, background: "rgba(93,192,207,.45)", top: 80, left: 120 }}
          animate={{ x: [0, 40, -30, 0], y: [0, -20, 20, 0] }} transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }} />
        <div className="grain" />
        <motion.div initial={{ rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 1.6, ease, delay: base + 0.3 }} style={{ position: "absolute", inset: 0, zIndex: -1 }}>
          <Thali />
        </motion.div>

        <div className="top">
          <div className="lbl"><CookingPot size={19} />Cook tomorrow</div>
          <span className="glass-chip">Mon, 14 Dec</span>
        </div>
        <div className="big">
          <span className="display"><Odometer value={t.total} delay={base + 0.25} /></span>
          <small>meals</small>
        </div>
        <div className="vn">
          <span><Mark veg />{t.veg} veg</span>
          <span><Mark veg={false} />{t.nv} non-veg</span>
          <span style={{ marginLeft: "auto", opacity: 0.8 }}><PauseCircle size={16} />{paused.length} paused</span>
        </div>

        <div className="meals3">
          {MEALS.map((k, i) => {
            const Icon = MEAL_ICON[k];
            const c = t.c[k];
            const n = c.veg + c.nv;
            return (
              <motion.button key={k} className="mealtile" onClick={() => go("tomorrow", k)} whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 220, damping: 24, delay: base + 0.45 + i * 0.08 }}>
                <span className="l"><Icon size={15} />{MEAL_NAME[k]}</span>
                <div className="n num"><Odometer value={n} delay={base + 0.5 + i * 0.1} /></div>
                <div className="mini">
                  <motion.i style={{ width: `${(c.veg / n) * 100}%`, background: "#9BE3B0" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: base + 0.7 + i * 0.08 }} />
                  <motion.i style={{ width: `${(c.nv / n) * 100}%`, background: "#F4B79C" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: base + 0.8 + i * 0.08 }} />
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* ---------- COLLECTION ---------- */}
      <motion.div variants={item}>
        <Collection customers={customers} delay={base + 0.5} onRemind={() => go("payments", "unpaid")} />
      </motion.div>

      <div className="duo">
        <motion.button className="card tile" variants={item} whileTap={{ scale: 0.97 }} onClick={() => go("customers")}>
          <span className="icon-tile" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}><Users size={20} /></span>
          <div><div className="display v"><Odometer value={customers.length} delay={base + 0.6} /></div><div className="l">Active customers</div></div>
        </motion.button>
        <motion.button className="card tile" variants={item} whileTap={{ scale: 0.97 }} onClick={() => go("customers", "ending")}>
          <span className="icon-tile" style={{ background: "var(--accent-soft)", color: "var(--paused)" }}><RefreshCw size={20} /></span>
          <div><div className="display v"><Odometer value={ending.length} delay={base + 0.7} /></div><div className="l">Plans ending this week</div></div>
        </motion.button>
      </div>

      <motion.div className="sec" variants={item}><h3>Do this now</h3></motion.div>
      <motion.section className="card todo" variants={item}>
        <Todo icon={<MessageCircle size={20} />} tone="unpaid" title={`${m.unpaidCount} people haven't paid`} sub="Send a WhatsApp reminder" onClick={() => go("payments", "unpaid")} />
        <Todo icon={<Share2 size={20} />} tone="primary" title="Share tomorrow's list" sub={`${t.total} meals · ${new Set(customers.map((c) => c.area)).size} areas`} onClick={() => go("tomorrow")} />
        <Todo icon={<RefreshCw size={20} />} tone="paused" title={`${ending.length} plans end this week`} sub="Renew with one tap" onClick={() => go("customers", "ending")} />
      </motion.section>

      <motion.div className="sec" variants={item}><h3>Money coming in</h3><button onClick={() => go("payments")}>December</button></motion.div>
      <motion.div variants={item}><Chart customers={customers} expected={m.expected} delay={base + 0.6} /></motion.div>
    </motion.div>
  );
}

function Todo({ icon, tone, title, sub, onClick }: { icon: React.ReactNode; tone: "unpaid" | "primary" | "paused"; title: string; sub: string; onClick: () => void }) {
  const bg = tone === "unpaid" ? "var(--unpaid-soft)" : tone === "primary" ? "var(--primary-soft)" : "var(--accent-soft)";
  const fg = tone === "unpaid" ? "var(--unpaid)" : tone === "primary" ? "var(--primary)" : "var(--paused)";
  return (
    <motion.button className="todo-i" onClick={onClick} whileTap={{ scale: 0.98, backgroundColor: "var(--card-2)" }} whileHover={{ backgroundColor: "var(--card-2)" }}>
      <span className="icon-tile" style={{ background: bg, color: fg }}>{icon}</span>
      <span className="t"><b>{title}</b><small>{sub}</small></span>
      <ChevronRight size={20} color="var(--faint)" />
    </motion.button>
  );
}

/* ----------------------------------------------------------------- */
export function Collection({ customers, delay = 0, onRemind }: { customers: Customer[]; delay?: number; onRemind?: () => void }) {
  const m = money(customers);
  const sorted = [...customers].sort((a, b) => b.paid / b.price - a.paid / a.price);
  const unpaid = customers.filter((c) => c.paid < c.price);
  return (
    <section className="card collect" aria-label="December collection">
      <div className="row between">
        <span className="eyebrow">December collection</span>
        <span className="chip c-paid num"><TrendingUp size={14} strokeWidth={2.6} />{m.paidCount} of {customers.length} paid</span>
      </div>
      <div className="big">
        <span className="aed">AED</span>
        <span className="display"><Odometer value={m.collected} delay={delay} /></span>
      </div>
      <div className="of num">collected of AED {m.expected.toLocaleString("en-US")} expected</div>

      <div className="people" role="img" aria-label={`${m.paidCount} paid, ${m.unpaidCount} not paid`}>
        {sorted.map((c, i) => {
          const p = Math.min(1, c.paid / c.price);
          const cls = p >= 1 ? "paid" : p > 0 ? "part" : "unpaid";
          return (
            <motion.i key={c.id} layout className={cls} style={{ ["--p" as string]: `${p * 100}%` }}
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ type: "spring", stiffness: 300, damping: 22, delay: delay + 0.2 + i * 0.025 }} />
          );
        })}
      </div>
      <div className="legend">
        <span><i style={{ background: "var(--paid)" }} />Paid</span>
        <span><i style={{ background: "var(--unpaid-soft)", boxShadow: "inset 0 2px 0 var(--unpaid)" }} />Not paid</span>
        <span style={{ marginLeft: "auto" }}>1 bar = 1 customer</span>
      </div>

      {onRemind && unpaid.length > 0 && (
        <div className="foot">
          <div className="stack">
            {unpaid.slice(0, 2).map((c) => <Avatar key={c.id} name={c.name} hue={c.hue} size={36} />)}
            {unpaid.length > 2 && <span className="av" style={{ width: 36, height: 36, fontSize: 12, background: "var(--unpaid-soft)", color: "var(--unpaid)", border: "2.5px solid var(--card)", marginLeft: -10 }}>+{unpaid.length - 2}</span>}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16, color: "var(--unpaid)", whiteSpace: "nowrap" }} className="num">AED {m.pending.toLocaleString("en-US")}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600, whiteSpace: "nowrap" }}>to collect</div>
          </div>
          <motion.button className="btn btn-primary" style={{ height: 44, borderRadius: 14, fontSize: 14 }} whileTap={{ scale: 0.95 }} onClick={onRemind}>
            <MessageCircle size={17} />Remind
          </motion.button>
        </div>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------- */
function Chart({ customers, expected, delay }: { customers: Customer[]; expected: number; delay: number }) {
  const cum = dailyCumulative(customers);
  const W = 300, H = 150, days = 31;
  const x = (d: number) => (d / (days - 1)) * W;
  const y = (v: number) => H - (v / expected) * (H - 12) - 2;
  const pts = cum.map((v, i) => [x(i), y(v)] as const);
  const path = pts.reduce((acc, [px, py], i) => {
    if (i === 0) return `M${px},${py}`;
    const [qx, qy] = pts[i - 1];
    const cx = (qx + px) / 2;
    return `${acc} C${cx},${qy} ${cx},${py} ${px},${py}`;
  }, "");
  const last = pts[pts.length - 1];
  const area = `${path} L${last[0]},${H} L0,${H} Z`;
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const d = Math.round(((e.clientX - r.left) / r.width) * (days - 1));
    setHover(Math.max(0, Math.min(cum.length - 1, d)));
  };
  const h = hover ?? cum.length - 1;
  const hp = pts[h];

  return (
    <section className="card chart" aria-label={`Collected AED ${cum[cum.length - 1]} so far in December`}>
      <div className="row between">
        <div>
          <div className="eyebrow">{hover === null ? "So far this month" : `By ${h + 1} December`}</div>
          <div className="display num" style={{ fontSize: 30, marginTop: 6 }}>
            <span style={{ fontSize: 16, color: "var(--muted)", marginRight: 4 }}>AED</span>{cum[h].toLocaleString("en-US")}
          </div>
        </div>
        <span className="chip c-primary num">{Math.round((cum[cum.length - 1] / expected) * 100)}% of month</span>
      </div>
      <div style={{ position: "relative" }}>
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerMove={onMove} onPointerLeave={() => setHover(null)} onPointerDown={onMove}>
          <defs>
            <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--primary)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" x2={W} y1={y(expected)} y2={y(expected)} stroke="var(--border)" strokeDasharray="4 5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <line x1={x(cum.length - 1)} x2={x(cum.length - 1)} y1="0" y2={H} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <motion.path d={area} fill="url(#g)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: delay + 0.9 }} />
          <motion.path d={path} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease, delay }} />
        </svg>
        <motion.span
          style={{ position: "absolute", left: `${(hp[0] / W) * 100}%`, top: `${(hp[1] / H) * 150 + 10}px`, width: 14, height: 14, marginLeft: -7, marginTop: -7, borderRadius: 7, background: "var(--accent)", border: "3px solid var(--card)", boxShadow: "0 0 0 6px color-mix(in srgb, var(--accent) 25%, transparent)" }}
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: delay + 1.3 }} />
        <span style={{ position: "absolute", right: 0, top: `${(y(expected) / H) * 150 - 8}px`, fontSize: 11, fontWeight: 800, color: "var(--muted)", background: "var(--card)", paddingLeft: 6 }}>Expected</span>
      </div>
      <div className="axis"><span>1 Dec</span><span>Today</span><span>31 Dec</span></div>
    </section>
  );
}
