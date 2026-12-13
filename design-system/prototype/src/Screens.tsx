import { motion, AnimatePresence } from "motion/react";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, Pause, MessageCircle, Check, Search, X } from "lucide-react";
import { type Customer, type Meal, MEALS, MEAL_NAME, mealCounts, money } from "./data";
import { Odometer, Avatar, Mark, list, item, spring } from "./ui";
import { MEAL_ICON, Collection } from "./Home";

/* ======================= TOMORROW ======================= */
const FULL: Record<string, string> = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
const DAYS = [["Sun", 13], ["Mon", 14], ["Tue", 15], ["Wed", 16], ["Thu", 17], ["Fri", 18], ["Sat", 19]] as const;

export function Tomorrow({ customers, meal, onShare }: { customers: Customer[]; meal: Meal | "ALL"; onShare: () => void }) {
  const [day, setDay] = useState(14);
  const [m, setM] = useState<Meal | "ALL">(meal);
  const isTomorrow = day === 14;
  const t = mealCounts(customers, isTomorrow);
  const paused = isTomorrow ? customers.filter((c) => c.pausedTomorrow) : [];
  const shown = customers.filter((c) => (m === "ALL" ? true : c.meals.includes(m)) && !(isTomorrow && c.pausedTomorrow && (m === "ALL" ? c.pausedTomorrow.length === c.meals.length : c.pausedTomorrow.includes(m))));
  const areas = useMemo(() => {
    const g = new Map<string, Customer[]>();
    for (const c of shown) g.set(c.area, [...(g.get(c.area) ?? []), c]);
    return [...g.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [shown]);
  const dayName = DAYS.find((d) => d[1] === day)!;

  return (
    <motion.div variants={list} initial="hidden" animate="show">
      <motion.div className="ph" variants={item}>
        <h2 className="display">{isTomorrow ? "Tomorrow" : day === 13 ? "Today" : FULL[dayName[0]]}</h2>
        <p className="num">{FULL[dayName[0]]}, {day} December · {t.total} meals</p>
      </motion.div>
      <motion.div className="days" variants={item}>
        {DAYS.map(([d, n]) => (
          <motion.button key={n} className={`day ${day === n ? "on" : ""}`} onClick={() => setDay(n)} whileTap={{ scale: 0.92 }} aria-pressed={day === n}>
            {day === n && <motion.span layoutId="day-sel" className="sel" transition={spring} />}
            <small>{d}</small><b>{n}</b>
          </motion.button>
        ))}
      </motion.div>

      <motion.div className="mcards" variants={item}>
        {MEALS.map((k) => {
          const Icon = MEAL_ICON[k];
          const c = t.c[k];
          return (
            <motion.button key={k} className="card mcard" style={{ textAlign: "left", outline: m === k ? "2px solid var(--primary)" : "none", outlineOffset: -1 }} whileTap={{ scale: 0.96 }} onClick={() => setM(m === k ? "ALL" : k)}>
              <div className="row between"><span style={{ fontWeight: 800, fontSize: 14 }}>{MEAL_NAME[k]}</span><Icon size={17} color="var(--muted)" /></div>
              <div className="display mcard n"><Odometer key={`${day}${k}`} value={c.veg + c.nv} /></div>
              <div className="vn"><span title="Veg"><Mark veg /><b className="num">{c.veg}</b></span><span title="Non-veg"><Mark veg={false} /><b className="num">{c.nv}</b></span></div>
            </motion.button>
          );
        })}
      </motion.div>

      <AnimatePresence initial={false}>
        {paused.length > 0 && (
          <motion.section className="pausebox" variants={item} exit={{ opacity: 0, height: 0, marginTop: 0, padding: 0 }}>
            <div className="t"><Pause size={17} strokeWidth={2.6} />{paused.length} people paused tomorrow</div>
            <div className="pills">
              {paused.map((c) => (
                <span key={c.id}><Avatar name={c.name} hue={c.hue} size={26} />{c.name.split(" ")[0]} <em>{c.pausedTomorrow!.length === 3 ? "All day" : c.pausedTomorrow!.map((x) => MEAL_NAME[x]).join(", ")}</em></span>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.div className="seg" variants={item} style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        {(["ALL", ...MEALS] as const).map((k) => (
          <button key={k} className={m === k ? "on" : ""} onClick={() => setM(k)}>
            {m === k && <motion.span layoutId="meal-ind" className="ind" transition={spring} />}
            {k === "ALL" ? "All" : MEAL_NAME[k]}
          </button>
        ))}
      </motion.div>

      <motion.div className="sec" variants={item}><h3>Delivery list</h3><span className="eyebrow">{areas.length} areas</span></motion.div>
      <motion.div variants={list}>
        {areas.map(([area, people], i) => <Area key={area + m + day} area={area} people={people} open={i < 2} pausedOn={isTomorrow} />)}
      </motion.div>
      <div style={{ height: 70 }} />
      <motion.div className="floatbtn" initial={{ y: 120 }} animate={{ y: 0 }} transition={{ ...spring, delay: 0.3 }}>
        <motion.button className="btn btn-primary" whileTap={{ scale: 0.96 }} onClick={onShare}>
          <MessageCircle size={19} />Share list on WhatsApp
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function Area({ area, people, open: o, pausedOn }: { area: string; people: Customer[]; open: boolean; pausedOn: boolean }) {
  const [open, setOpen] = useState(o);
  const meals = people.reduce((s, c) => s + c.meals.length - (pausedOn ? c.pausedTomorrow?.length ?? 0 : 0), 0);
  return (
    <motion.section className="card area" variants={item} layout>
      <button className="ah" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="icon-tile" style={{ width: 36, height: 36, borderRadius: 12, background: "var(--primary-soft)", color: "var(--primary)" }}><MapPin size={17} /></span>
        <b>{area}</b>
        <span className="chip c-primary num">{meals} meals</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} style={{ display: "grid", color: "var(--muted)" }}><ChevronDown size={20} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: "hidden" }}>
            {people.map((c) => (
              <div className="drow" key={c.id}>
                <Avatar name={c.name} hue={c.hue} size={40} />
                <div className="t"><b>{c.name} <Mark veg={c.veg} /></b><small>{c.building}</small></div>
                <div className="tags">{c.meals.map((x) => <span key={x} className={pausedOn && c.pausedTomorrow?.includes(x) ? "off" : ""}>{x}</span>)}</div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

/* ======================= PAYMENTS ======================= */
type PF = "all" | "unpaid" | "paid";
export function Payments({ customers, filter, onPay, onRemind, justPaid }: { customers: Customer[]; filter: PF; onPay: (c: Customer) => void; onRemind: (c: Customer) => void; justPaid: number | null }) {
  const [f, setF] = useState<PF>(filter);
  const [month, setMonth] = useState(0);
  const m = money(customers);
  const months = ["November 2026", "December 2026"];
  // order is fixed when the screen opens, so a card stays in place after "Mark paid"
  const [firstUnpaid] = useState(() => new Set(customers.filter((c) => c.paid < c.price).map((c) => c.id)));
  const shown = customers
    .filter((c) => (f === "all" ? true : f === "paid" ? c.paid >= c.price : c.paid < c.price))
    .sort((a, b) => (firstUnpaid.has(b.id) ? 1 : 0) - (firstUnpaid.has(a.id) ? 1 : 0) || a.id - b.id);
  return (
    <motion.div variants={list} initial="hidden" animate="show">
      <motion.div className="ph" variants={item}><h2 className="display">Payments</h2><p>Who has paid, who hasn’t</p></motion.div>
      <motion.div className="month" variants={item}>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setMonth(-1)} aria-label="Previous month"><ChevronLeft size={20} /></motion.button>
        <AnimatePresence mode="popLayout" initial={false} custom={month}>
          <motion.b key={month} className="num" initial={{ x: month < 0 ? -40 : 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: month < 0 ? 40 : -40, opacity: 0 }} transition={spring}>
            {months[month < 0 ? 0 : 1]}
          </motion.b>
        </AnimatePresence>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => setMonth(0)} aria-label="Next month"><ChevronRight size={20} /></motion.button>
      </motion.div>

      <motion.div variants={item} style={{ marginTop: -2 }}><Collection customers={customers} /></motion.div>

      <motion.div className="seg" variants={item} style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        {([["all", "All", customers.length], ["unpaid", "Not paid", m.unpaidCount], ["paid", "Paid", m.paidCount]] as const).map(([k, l, n]) => (
          <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>
            {f === k && <motion.span layoutId="pay-ind" className="ind" transition={spring} />}
            {l} <em className="num">{n}</em>
          </button>
        ))}
      </motion.div>

      <motion.div layout style={{ marginTop: 4 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((c, i) => (
            <motion.section key={c.id} layout className="card pcard"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { ...spring, delay: Math.min(i, 8) * 0.04 } }} exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}>
              <div className="r1">
                <Avatar name={c.name} hue={c.hue} />
                <div className="t"><b>{c.name}</b><small>{c.area} · {c.meals.map((x) => MEAL_NAME[x]).join(" + ")}</small></div>
                <div className="amt">
                  <b className="num" style={{ color: c.paid >= c.price ? "var(--paid)" : "var(--unpaid)" }}>AED {(c.paid >= c.price ? c.price : c.price - c.paid).toLocaleString("en-US")}</b>
                  {c.paid >= c.price ? <span className="chip c-paid" style={{ height: 24, marginTop: 4 }}><Check size={13} strokeWidth={3} />Paid</span>
                    : c.paid > 0 ? <span className="chip c-paused" style={{ height: 24, marginTop: 4 }}>Part paid</span>
                    : <span className="chip c-unpaid" style={{ height: 24, marginTop: 4 }}><X size={13} strokeWidth={3} />Not paid</span>}
                </div>
              </div>
              {c.paid >= c.price ? (
                <motion.div className="paidline" initial={justPaid === c.id ? { backgroundColor: "var(--paid)", color: "#fff" } : false} animate={{ backgroundColor: "var(--paid-soft)", color: "var(--paid)" }} transition={{ duration: 1.2, delay: 0.4 }}>
                  <PaidCheck animate={justPaid === c.id} />
                  {justPaid === c.id ? "Saved · Paid today, Cash" : `Paid on ${c.paidOn ?? 13} Dec · Cash`}
                </motion.div>
              ) : (
                <div className="r2">
                  <motion.button className="btn btn-ghost" whileTap={{ scale: 0.95 }} onClick={() => onRemind(c)}><MessageCircle size={17} color="var(--paid)" />Remind</motion.button>
                  <motion.button className="btn btn-primary" whileTap={{ scale: 0.95 }} onClick={() => onPay(c)}><Check size={17} strokeWidth={2.8} />Mark paid</motion.button>
                </div>
              )}
            </motion.section>
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function PaidCheck({ animate }: { animate: boolean }) {
  return (
    <motion.span className="check" initial={animate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.15 }}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--card)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M20 6 9 17l-5-5" initial={animate ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.3 }} />
      </svg>
    </motion.span>
  );
}

/* ======================= CUSTOMERS ======================= */
type CF = "all" | "veg" | "nv" | "unpaid" | "ending" | "paused";
const CF_LABEL: [CF, string][] = [["all", "All"], ["veg", "Veg"], ["nv", "Non-veg"], ["unpaid", "Not paid"], ["ending", "Ending soon"], ["paused", "Paused"]];

export function Customers({ customers, filter }: { customers: Customer[]; filter: CF }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<CF>(filter);
  const shown = customers.filter((c) => {
    if (q && !`${c.name} ${c.area} ${c.phone}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (f === "veg") return c.veg;
    if (f === "nv") return !c.veg;
    if (f === "unpaid") return c.paid < c.price;
    if (f === "ending") return c.endsInDays !== undefined;
    if (f === "paused") return !!c.pausedTomorrow;
    return true;
  });
  return (
    <motion.div variants={list} initial="hidden" animate="show">
      <motion.div className="ph" variants={item}><h2 className="display">Customers</h2><p className="num">{customers.length} active · {new Set(customers.map((c) => c.area)).size} areas</p></motion.div>
      <motion.label className="search" variants={item}>
        <Search size={20} color="var(--muted)" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, area or phone" aria-label="Search customers" />
        <AnimatePresence>{q && <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQ("")} aria-label="Clear search" style={{ display: "grid" }}><X size={18} /></motion.button>}</AnimatePresence>
      </motion.label>
      <motion.div className="chips" variants={item}>
        {CF_LABEL.map(([k, l]) => (
          <motion.button key={k} className={`fchip ${f === k ? "on" : ""}`} onClick={() => setF(k)} whileTap={{ scale: 0.94 }}>
            {f === k && <motion.span layoutId="cf-ind" className="ind" transition={spring} />}{l}
          </motion.button>
        ))}
      </motion.div>
      <motion.div layout style={{ marginTop: 6 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((c, i) => (
            <motion.section key={c.id} layout className="card crow"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { ...spring, delay: Math.min(i, 10) * 0.03 } }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}>
              <Avatar name={c.name} hue={c.hue} />
              <div className="t">
                <b>{c.name} <Mark veg={c.veg} /></b>
                <small>{c.area} · {c.meals.map((x) => MEAL_NAME[x]).join(" + ")}</small>
              </div>
              {c.pausedTomorrow ? <span className="chip c-paused"><Pause size={12} strokeWidth={3} />Paused</span>
                : c.endsInDays !== undefined ? <span className="chip c-paused">Ends in {c.endsInDays}d</span>
                : c.paid < c.price ? <span className="chip c-unpaid"><X size={12} strokeWidth={3} />Not paid</span>
                : <span className="chip c-paid"><Check size={12} strokeWidth={3} />Paid</span>}
            </motion.section>
          ))}
        </AnimatePresence>
        {shown.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: 28, textAlign: "center", marginTop: 8 }}>
            <Search size={28} color="var(--faint)" />
            <div style={{ fontWeight: 800, fontSize: 17, marginTop: 10 }}>No one found</div>
            <div style={{ color: "var(--muted)", marginTop: 4 }}>Try another name or clear the filter.</div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
