import { CalendarCheck2, CookingPot, Wallet } from "lucide-react";
import { Monogram } from "@/components/brand/monogram";
import { APP_NAME } from "@/lib/config";

const POINTS = [
  { icon: CookingPot, text: "Know how many meals to cook tomorrow" },
  { icon: CalendarCheck2, text: "See who paused or skipped" },
  { icon: Wallet, text: "Track who paid and who has not" },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <section
        className="relative isolate overflow-hidden px-6 pt-[calc(env(safe-area-inset-top)+28px)] pb-16 text-white lg:flex lg:flex-col lg:justify-between lg:p-14"
        style={{
          background:
            "radial-gradient(80% 60% at 90% 0%, rgb(240 181 58 / .45), transparent 60%), radial-gradient(70% 70% at 0% 100%, #06262E, transparent 60%), linear-gradient(160deg,#17687A,#0B3843 60%,#072A33)",
        }}
      >
        <div className="flex items-center gap-3">
          <Monogram letter="M" size={44} />
          <span className="font-display text-xl font-bold tracking-tight">{APP_NAME}</span>
        </div>
        <div className="mt-10 lg:mt-0">
          <h1 className="font-display text-[40px] leading-[1.02] font-bold tracking-[-0.035em] text-balance lg:text-6xl">
            Your mess notebook,
            <br />
            <span className="text-[#F3CF7E]">now an app.</span>
          </h1>
          <ul className="mt-8 hidden gap-4 lg:grid">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-lg font-semibold text-white/90">
                <span className="grid size-11 place-items-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
                  <Icon className="size-5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 hidden text-sm text-white/60 lg:block">Made for mess and tiffin services in the UAE.</p>
      </section>
      <main className="-mt-8 rounded-t-[32px] bg-background px-5 pt-8 pb-[calc(env(safe-area-inset-bottom)+32px)] lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-14">
        <div className="mx-auto w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
