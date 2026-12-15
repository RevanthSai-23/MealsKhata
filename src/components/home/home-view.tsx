"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, CookingPot, MessageCircle, PauseCircle, RefreshCw, Share2, TrendingUp, UserPlus, Users, PartyPopper } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/app/avatar";
import { VegMark } from "@/components/app/veg-mark";
import { Odometer } from "@/components/app/odometer";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Button } from "@/components/ui/button";
import { MEAL_ICON } from "@/components/tomorrow/tomorrow-view";
import { CollectionChart } from "./collection-chart";
import type { Dashboard } from "@/lib/dashboard";
import { MEALS } from "@/lib/meals";
import { dayShort, monthLabel } from "@/lib/dates";
import { formatAmount } from "@/lib/money";
import { t } from "@/lib/copy/en";
import { ease, item, list } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = { d: Dashboard; ownerName: string; messName: string; greeting: string };

export function HomeView({ d, ownerName, messName, greeting }: Props) {
  const reduce = useReducedMotion();
  const first = ownerName.trim().split(/\s+/)[0] || ownerName;
  const plan = d.tomorrowPlan;
  const monthName = monthLabel(d.month).split(" ")[0];

  const words = greeting.split(" ");
  const blurIn = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 16, filter: "blur(8px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.6, ease, delay: 0.05 + i * 0.08 } };

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="grid grid-cols-1 gap-5">
      {/* ---------- greeting ---------- */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-extrabold tracking-wide text-muted-foreground uppercase">{messName}</p>
          <h1 className="mt-1 font-display text-[40px] leading-[0.98] font-bold tracking-[-0.04em] md:text-[52px]">
            {words.map((w, i) => (
              <motion.span key={w} className="mr-[0.22em] inline-block" {...blurIn(i)}>
                {w}
                {!first && i === words.length - 1 ? "." : null}
              </motion.span>
            ))}
            {first ? (
              <>
                <br />
                <motion.span className="inline-block text-primary" {...blurIn(words.length)}>{first}.</motion.span>
              </>
            ) : null}
          </h1>
        </div>
        <ThemeToggle className="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-[var(--shadow-card)] md:hidden" />
      </div>

      {d.activeCount === 0 ? (
        <Welcome />
      ) : (
        <>
          <motion.p variants={item} className="max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground md:text-lg">
            Tomorrow you cook <b className="text-foreground">{plan.total} meals</b>
            {d.money.pending > 0 ? (
              <>, and <b className="tabular text-foreground">AED {formatAmount(d.money.pending)}</b> is still to collect this month.</>
            ) : (
              <>, and everyone has paid for {monthName}. </>
            )}
          </motion.p>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5">
            <div className="grid content-start gap-4">
              <motion.div variants={item}><CookHero d={d} reduce={!!reduce} /></motion.div>
              <div className="grid grid-cols-2 gap-3">
                <StatTile href="/customers" icon={<Users className="size-5" />} tone="primary" value={d.activeCount} label="Active customers" />
                <StatTile href="/customers?filter=ending" icon={<RefreshCw className="size-5" />} tone="turmeric" value={d.endingSoon.length} label="Plans ending this week" />
              </div>
            </div>
            <div className="grid content-start gap-4">
              <motion.div variants={item}><Collection d={d} monthName={monthName} /></motion.div>
              <motion.section variants={item} aria-labelledby="todo-h">
                <h2 id="todo-h" className="mb-2.5 font-display text-xl font-bold">Do this now</h2>
                <Todos d={d} />
              </motion.section>
            </div>
          </div>

          <motion.section variants={item} aria-labelledby="chart-h">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 id="chart-h" className="font-display text-xl font-bold">Money coming in</h2>
              <Link href="/payments" className="inline-flex h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-primary">
                {monthName}<ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
            <CollectionChart cumulative={d.cumulative} expected={d.money.expected} daysInMonth={d.daysInMonth} month={d.month} />
          </motion.section>
        </>
      )}
    </motion.div>
  );
}

/* ---------------- cook tomorrow hero ---------------- */
function CookHero({ d, reduce }: { d: Dashboard; reduce: boolean }) {
  const plan = d.tomorrowPlan;
  const blob = (anim: { x: number[]; y: number[] }, dur: number) => (reduce ? {} : { animate: anim, transition: { duration: dur, repeat: Infinity, ease: "easeInOut" as const } });
  return (
    <section aria-label="Meals to cook tomorrow" className="relative isolate overflow-hidden rounded-[30px] bg-[linear-gradient(150deg,#16677A,#0C3A45_70%,#082A32)] p-5 text-white shadow-[var(--shadow-float)] md:p-6">
      <motion.div aria-hidden className="absolute -top-28 -right-16 -z-10 size-56 rounded-full bg-[rgb(240_181_58/0.5)] blur-3xl" {...blob({ x: [0, -40, 10, 0], y: [0, 30, 50, 0] }, 14)} />
      <motion.div aria-hidden className="absolute -bottom-36 -left-24 -z-10 size-64 rounded-full bg-[rgb(3_28_34/0.85)] blur-3xl" {...blob({ x: [0, 50, 20, 0], y: [0, -30, 10, 0] }, 18)} />
      <motion.div aria-hidden className="absolute top-20 left-28 -z-10 size-40 rounded-full bg-[rgb(93_192_207/0.4)] blur-3xl" {...blob({ x: [0, 40, -30, 0], y: [0, -20, 20, 0] }, 16)} />

      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-extrabold"><CookingPot className="size-[19px]" aria-hidden />Cook tomorrow</span>
        <span className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[13px] font-bold">{dayShort(d.tomorrow)}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <Odometer value={plan.total} delay={0.25} className="font-display text-[76px] leading-[0.9] font-bold tracking-[-0.04em]" />
        <span className="text-lg font-bold text-white/80">meals</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold">
        <span className="flex items-center gap-1.5"><VegMark food="VEG" className="bg-white" /><span className="tabular">{plan.veg}</span> veg</span>
        <span className="flex items-center gap-1.5"><VegMark food="NON_VEG" className="bg-white" /><span className="tabular">{plan.nonVeg}</span> non-veg</span>
        <span className="ml-auto flex items-center gap-1.5 text-white/80"><PauseCircle className="size-4" aria-hidden />{plan.paused.length} paused</span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {MEALS.map((m, i) => {
          const Icon = MEAL_ICON[m];
          const c = plan.byMeal[m];
          return (
            <motion.div
              key={m}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 24, delay: 0.45 + i * 0.08 }}
            >
              <Link
                href="/tomorrow"
                aria-label={`${t.meal[m]}: ${c.total} meals, ${c.veg} veg, ${c.nonVeg} non-veg`}
                className="block rounded-[20px] border border-white/15 bg-white/10 p-3 backdrop-blur-md transition-[transform,background-color] hover:bg-white/15 active:scale-95"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-bold text-white/85"><Icon className="size-[15px]" aria-hidden />{t.meal[m]}</span>
                <Odometer value={c.total} delay={0.5 + i * 0.1} className="mt-1 block font-display text-[30px] leading-none font-bold" />
                <span className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden>
                  {c.total > 0 && (
                    <>
                      <motion.i className="block origin-left bg-[#9BE3B0]" style={{ width: `${(c.veg / c.total) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: 0.7 + i * 0.08 }} />
                      <motion.i className="block origin-left bg-[#F4B79C]" style={{ width: `${(c.nonVeg / c.total) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: 0.8 + i * 0.08 }} />
                    </>
                  )}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- collection: 1 bar = 1 customer ---------------- */
function Collection({ d, monthName }: { d: Dashboard; monthName: string }) {
  const m = d.money;
  const total = m.paidCount + m.unpaidCount;
  return (
    <section aria-label={`${monthName} collection`} className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-extrabold tracking-wide text-muted-foreground uppercase">{monthName} collection</span>
        <span className="tabular inline-flex h-7 items-center gap-1 rounded-full bg-paid-soft px-2.5 text-[13px] font-bold text-paid">
          <TrendingUp className="size-3.5" strokeWidth={2.6} aria-hidden />{m.paidCount} of {total} paid
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-lg font-bold text-muted-foreground">AED</span>
        <Odometer value={Math.round(m.collected)} delay={0.4} className="font-display text-[46px] leading-none font-bold tracking-[-0.03em]" />
      </div>
      <p className="tabular mt-1 text-sm font-semibold text-muted-foreground">collected of AED {formatAmount(m.expected)} expected</p>

      {d.bars.length > 0 && (
        <>
          <div className="mt-4 flex h-14 items-end gap-[3px]" role="img" aria-label={`${m.paidCount} paid, ${m.unpaidCount} not paid`}>
            {d.bars.map((b, i) => (
              <motion.i
                key={b.id}
                title={b.name}
                className={cn("relative block h-full min-w-[3px] flex-1 origin-bottom overflow-hidden rounded-[4px]", b.ratio >= 1 ? "bg-paid" : "bg-unpaid-soft shadow-[inset_0_2px_0_var(--unpaid)]")}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.5 + Math.min(i, 30) * 0.02 }}
              >
                {b.ratio > 0 && b.ratio < 1 && <span className="absolute inset-x-0 bottom-0 bg-turmeric" style={{ height: `${b.ratio * 100}%` }} />}
              </motion.i>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-muted-foreground">
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-paid" />Paid</span>
            {d.bars.some((b) => b.ratio > 0 && b.ratio < 1) && <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-turmeric" />Part paid</span>}
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-unpaid-soft shadow-[inset_0_2px_0_var(--unpaid)]" />Not paid</span>
            <span className="ml-auto">1 bar = 1 customer</span>
          </div>
        </>
      )}

      {d.unpaid.length > 0 && (
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
          <div className="flex shrink-0">
            {d.unpaid.slice(0, 2).map((u, i) => (
              <Avatar key={u.id} name={u.name} size={36} className={cn("ring-[2.5px] ring-card", i > 0 && "-ml-2.5")} />
            ))}
            {d.unpaid.length > 2 && (
              <span className="-ml-2.5 grid size-9 place-items-center rounded-full bg-unpaid-soft text-xs font-extrabold text-unpaid ring-[2.5px] ring-card">+{d.unpaid.length - 2}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="tabular font-extrabold whitespace-nowrap text-unpaid">AED {formatAmount(m.pending)}</div>
            <div className="text-[13px] font-semibold whitespace-nowrap text-muted-foreground">to collect</div>
          </div>
          <Button size="sm" render={<Link href="/payments?filter=unpaid" />} nativeButton={false}>
            <MessageCircle aria-hidden />Remind
          </Button>
        </div>
      )}
    </section>
  );
}

/* ---------------- small pieces ---------------- */
function StatTile({ href, icon, tone, value, label }: { href: string; icon: ReactNode; tone: "primary" | "turmeric"; value: number; label: string }) {
  return (
    <motion.div variants={item}>
      <Link href={href} className="flex h-full flex-col gap-3 rounded-[24px] border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-transform active:scale-[0.97]">
        <span className={cn("grid size-10 place-items-center rounded-[14px]", tone === "primary" ? "bg-primary-soft text-primary" : "bg-turmeric-soft text-paused")} aria-hidden>{icon}</span>
        <span>
          <Odometer value={value} delay={0.6} className="block font-display text-[32px] leading-none font-bold" />
          <span className="mt-1 block text-[13px] font-bold text-muted-foreground">{label}</span>
        </span>
      </Link>
    </motion.div>
  );
}

function Todos({ d }: { d: Dashboard }) {
  const items: { href: string; icon: ReactNode; tone: "unpaid" | "primary" | "turmeric"; title: string; sub: string }[] = [];
  if (d.unpaid.length)
    items.push({ href: "/payments?filter=unpaid", icon: <MessageCircle className="size-5" />, tone: "unpaid", title: `${d.unpaid.length} ${d.unpaid.length === 1 ? "person hasn't" : "people haven't"} paid`, sub: "Send a WhatsApp reminder" });
  if (d.tomorrowPlan.total)
    items.push({ href: "/tomorrow", icon: <Share2 className="size-5" />, tone: "primary", title: "Share tomorrow's list", sub: `${d.tomorrowPlan.total} meals · ${d.areasTomorrow} ${d.areasTomorrow === 1 ? "area" : "areas"}` });
  if (d.endingSoon.length)
    items.push({ href: "/customers?filter=ending", icon: <RefreshCw className="size-5" />, tone: "turmeric", title: `${d.endingSoon.length} ${d.endingSoon.length === 1 ? "plan ends" : "plans end"} this week`, sub: d.endingSoon.slice(0, 2).map((e) => e.name.split(" ")[0]).join(", ") + (d.endingSoon.length > 2 ? "…" : "") });

  if (!items.length)
    return (
      <div className="flex items-center gap-3 rounded-[24px] border border-border bg-card p-4 shadow-[var(--shadow-card)]">
        <span className="grid size-11 place-items-center rounded-[14px] bg-paid-soft text-paid"><PartyPopper className="size-5" aria-hidden /></span>
        <span className="font-bold">All done. Nothing needs you right now.</span>
      </div>
    );

  const tones = { unpaid: "bg-unpaid-soft text-unpaid", primary: "bg-primary-soft text-primary", turmeric: "bg-turmeric-soft text-paused" };
  return (
    <ul className="overflow-hidden rounded-[24px] border border-border bg-card shadow-[var(--shadow-card)]">
      {items.map((it) => (
        <li key={it.href} className="border-b border-border last:border-0">
          <Link href={it.href} className="flex min-h-[68px] items-center gap-3 px-4 py-3 transition-colors hover:bg-card-2 active:bg-card-2">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", tones[it.tone])} aria-hidden>{it.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{it.title}</span>
              <span className="block truncate text-[13px] font-semibold text-muted-foreground">{it.sub}</span>
            </span>
            <ChevronRight className="size-5 text-faint" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Welcome() {
  return (
    <motion.section variants={item} className="relative overflow-hidden rounded-[30px] bg-[linear-gradient(150deg,#16677A,#0C3A45_70%,#082A32)] p-6 text-white shadow-[var(--shadow-float)] md:p-8">
      <div aria-hidden className="absolute -top-24 -right-10 size-56 rounded-full bg-[rgb(240_181_58/0.45)] blur-3xl" />
      <h2 className="relative font-display text-3xl font-bold tracking-tight">Let&apos;s set up your mess</h2>
      <p className="relative mt-2 max-w-[40ch] text-white/80">Add your customers once. Then this page tells you every day what to cook, who paused, and who still has to pay.</p>
      <Button size="lg" variant="turmeric" className="relative mt-6" render={<Link href="/customers?add=1" />} nativeButton={false}>
        <UserPlus aria-hidden />Add your first customer
      </Button>
    </motion.section>
  );
}
