"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll } from "motion/react";
import { LogOut, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Monogram } from "@/components/brand/monogram";
import { Toaster } from "@/components/app/toaster";
import { logout } from "@/app/(auth)/actions";
import { t } from "@/lib/copy/en";
import { spring, softSpring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MAIN_NAV, SETTINGS_NAV, isActive } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";

type Props = { messName: string; ownerName: string; unpaidCount: number; children: ReactNode };

export function AppShell({ messName, ownerName, unpaidCount, children }: Props) {
  const pathname = usePathname();
  const showFab = pathname === "/" || pathname === "/customers";

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[92px_1fr] lg:grid-cols-[272px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-card focus:px-4 focus:py-3 focus:font-bold">
        Skip to content
      </a>
      <Sidebar messName={messName} ownerName={ownerName} pathname={pathname} unpaidCount={unpaidCount} />

      <main id="main" className="min-w-0 px-[18px] pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+150px)] md:px-8 md:pt-8 md:pb-16 lg:px-12">
        <div className="mx-auto w-full max-w-[1120px]">{children}</div>
      </main>

      <BottomTabs pathname={pathname} unpaidCount={unpaidCount} />
      <AnimatePresence>{showFab && <AddCustomerFab key="fab" />}</AnimatePresence>
      <Toaster />
    </div>
  );
}

/* ---------------- tablet rail + desktop sidebar ---------------- */
function Sidebar({ messName, ownerName, pathname, unpaidCount }: { messName: string; ownerName: string; pathname: string; unpaidCount: number }) {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-card/70 px-3 py-6 backdrop-blur md:flex lg:px-5">
      <Link href="/" className="flex items-center gap-3 px-1.5 lg:px-2" aria-label={`${messName} home`}>
        <Monogram letter={messName[0] ?? "M"} size={44} draw={false} />
        <span className="hidden min-w-0 lg:block">
          <span className="block truncate font-display text-lg leading-tight font-bold tracking-tight">{messName}</span>
          {ownerName ? <span className="block truncate text-sm font-semibold text-muted-foreground">{ownerName}</span> : null}
        </span>
      </Link>

      <nav aria-label="Main" className="mt-8 grid gap-1.5">
        <LayoutGroup id="sidebar">
          {[...MAIN_NAV, SETTINGS_NAV].map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground lg:h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-[15px]",
                  active && "text-primary hover:text-primary",
                  item.href === SETTINGS_NAV.href && "mt-4",
                )}
              >
                {active && <motion.span layoutId="sidebar-pill" className="absolute inset-0 rounded-2xl bg-primary-soft" transition={spring} />}
                <Icon className="relative size-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
                <span className="relative">{item.label}</span>
                {item.href === "/payments" && unpaidCount > 0 && <Badge count={unpaidCount} className="absolute top-1.5 right-3 lg:static lg:ml-auto" />}
              </Link>
            );
          })}
        </LayoutGroup>
      </nav>

      <div className="mt-auto grid gap-1.5">
        <Link
          href="/customers?add=1"
          className="mb-3 hidden h-12 items-center justify-center gap-2 rounded-2xl bg-turmeric font-bold text-on-turmeric shadow-[0_14px_28px_-14px_rgb(224_162_27/0.8)] transition-transform active:scale-[0.97] lg:flex"
        >
          <Plus className="size-5" strokeWidth={2.6} aria-hidden />
          {t.common.addCustomer}
        </Link>
        <ThemeToggle withLabel className="h-12 rounded-2xl px-4 text-[15px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground max-lg:justify-center max-lg:[&>span:last-child]:hidden" />
        <form action={logout}>
          <button type="submit" className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-4 text-[15px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground max-lg:justify-center" aria-label={t.common.signOut}>
            <LogOut className="size-5" aria-hidden />
            <span className="hidden lg:inline">{t.common.signOut}</span>
          </button>
        </form>
      </div>
    </aside>
  );
}

/* ---------------- phone bottom tab bar ---------------- */
function BottomTabs({ pathname, unpaidCount }: { pathname: string; unpaidCount: number }) {
  return (
    <motion.nav
      aria-label="Main"
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ...softSpring, delay: 0.15 }}
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-40 grid h-[72px] grid-cols-4 rounded-[28px] border border-border bg-[var(--glass)] p-1.5 shadow-[var(--shadow-float)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      <LayoutGroup id="tabs">
        {MAIN_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn("relative flex flex-col items-center justify-center gap-[3px] rounded-[22px] text-xs font-extrabold text-muted-foreground transition-colors active:scale-95", active && "text-primary")}
            >
              {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[22px] bg-primary-soft" transition={spring} />}
              <motion.span className="relative grid" animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }} transition={spring}>
                <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              </motion.span>
              <span className="relative">{item.label}</span>
              {item.href === "/payments" && unpaidCount > 0 && <Badge count={unpaidCount} className="absolute top-1.5 right-[calc(50%-22px)]" />}
            </Link>
          );
        })}
      </LayoutGroup>
    </motion.nav>
  );
}

function Badge({ count, className }: { count: number; className?: string }) {
  return (
    <motion.span
      key={count}
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 600, damping: 15 }}
      className={cn("grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-card bg-unpaid px-1 text-[11px] leading-none font-extrabold text-white", className)}
      aria-label={`${count} not paid`}
    >
      {count}
    </motion.span>
  );
}

/* ---------------- floating "Add customer" (phone) ---------------- */
function AddCustomerFab() {
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setCompact(y > 80));

  return (
    <motion.div
      className="fixed right-[18px] bottom-[calc(env(safe-area-inset-bottom)+100px)] z-40 md:hidden"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
      transition={{ ...softSpring, delay: 0.3 }}
    >
      <Link
        href="/customers?add=1"
        aria-label={t.common.addCustomer}
        className="flex h-[58px] min-w-[58px] items-center justify-center gap-2 overflow-hidden rounded-[21px] bg-turmeric px-[17px] font-extrabold text-on-turmeric shadow-[0_16px_30px_-12px_rgb(224_162_27/0.75)] transition-transform active:scale-95"
      >
        <Plus className="size-[22px] shrink-0" strokeWidth={2.8} aria-hidden />
        <AnimatePresence initial={false}>
          {!compact && (
            <motion.span
              key="label"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden pr-1 whitespace-nowrap"
            >
              {t.common.addCustomer}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    </motion.div>
  );
}
