import { motion, AnimatePresence, MotionConfig, LayoutGroup } from "motion/react";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { House, Users, CalendarDays, Wallet, Plus, Banknote, Landmark, CreditCard, CircleEllipsis, Check, RotateCcw, Sun, Moon } from "lucide-react";
import { initialCustomers, type Customer, type Meal } from "./data";
import { Home } from "./Home";
import { Tomorrow, Payments, Customers } from "./Screens";
import { Monogram, Avatar, spring, softSpring, ease } from "./ui";
import "./styles.css";

type Tab = "home" | "customers" | "tomorrow" | "payments";
const TABS: { id: Tab; label: string; Icon: typeof House }[] = [
  { id: "home", label: "Home", Icon: House },
  { id: "customers", label: "Customers", Icon: Users },
  { id: "tomorrow", label: "Tomorrow", Icon: CalendarDays },
  { id: "payments", label: "Payments", Icon: Wallet },
];
const ORDER: Tab[] = ["home", "customers", "tomorrow", "payments"];

function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [splash, setSplash] = useState(true);
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState<Tab>("home");
  const [dir, setDir] = useState(1);
  const [opt, setOpt] = useState<string | undefined>();
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [paying, setPaying] = useState<Customer | null>(null);
  const [justPaid, setJustPaid] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [firstHome, setFirstHome] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setSplash(true);
    const t = setTimeout(() => setSplash(false), 1700);
    return () => clearTimeout(t);
  }, [run]);
  useEffect(() => { document.body.classList.toggle("dark", theme === "dark"); }, [theme]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const go = (t: Tab, o?: string) => { setDir(ORDER.indexOf(t) >= ORDER.indexOf(tab) ? 1 : -1); setOpt(o); setTab(t); setFirstHome(false); setScrolled(false); };
  const unpaid = customers.filter((c) => c.paid < c.price).length;

  const savePayment = (c: Customer) => {
    setCustomers((list) => list.map((x) => (x.id === c.id ? { ...x, paid: x.price, paidOn: 13 } : x)));
    setJustPaid(c.id);
    setPaying(null);
    setToast(`${c.name.split(" ")[0]} marked as paid`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <aside className="side">
          <h1>Amaravati Mess</h1>
          <p>Interactive design preview of the owner app. Tap around: tabs, meal tiles, filters, “Mark paid”, and swipe the sheet down to close.</p>
          <div className="ctl">
            <button onClick={() => { setTab("home"); setFirstHome(true); setRun((r) => r + 1); }}><RotateCcw size={17} />Replay opening</button>
            <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? <Moon size={17} /> : <Sun size={17} />}{theme === "light" ? "Dark" : "Light"} mode</button>
          </div>
        </aside>

        <div className="device">
          <div className="app" data-theme={theme} key={run}>
            <div className="island" />
            <div className="statusbar"><span>9:41</span><span>100%</span></div>

            <LayoutGroup>
              <AnimatePresence>
                {splash && (
                  <motion.div className="splash" key="splash" exit={{ opacity: 0, transition: { duration: 0.5, ease } }}>
                    <Monogram size={96} layoutId="brand" />
                    <motion.div className="t" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6, ease }}>Amaravati Mess</motion.div>
                    <motion.div className="s" initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} transition={{ delay: 0.6, duration: 0.6 }}>Home-style meals · Abu Dhabi</motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!splash && (
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.main
                    key={tab}
                    className="page"
                    onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 60)}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 28 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: 0.32, ease } }}
                    exit={{ opacity: 0, x: dir * -20, transition: { duration: 0.16 } }}
                  >
                    {tab === "home" && <Home customers={customers} theme={theme} onTheme={() => setTheme(theme === "light" ? "dark" : "light")} go={go} intro={firstHome} />}
                    {tab === "customers" && <Customers customers={customers} filter={(opt as "ending") ?? "all"} />}
                    {tab === "tomorrow" && <Tomorrow customers={customers} meal={(opt as Meal) ?? "ALL"} onShare={() => setToast("List copied · opening WhatsApp")} />}
                    {tab === "payments" && <Payments customers={customers} filter={opt === "unpaid" ? "unpaid" : "all"} onPay={setPaying} justPaid={justPaid} onRemind={(c) => setToast(`Opening WhatsApp for ${c.name.split(" ")[0]}`)} />}
                  </motion.main>
                </AnimatePresence>
              )}
            </LayoutGroup>

            {!splash && (
              <>
                <AnimatePresence>
                  {(tab === "home" || tab === "customers") && (
                    <motion.button layout className="fab" style={{ padding: scrolled ? 0 : undefined, width: scrolled ? 58 : undefined, justifyContent: "center" }} aria-label="Add customer" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { ...softSpring, delay: tab === "home" ? 1.1 : 0.1 } }} exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
                      whileTap={{ scale: 0.92 }} onClick={() => setToast("Add customer form opens here")}>
                      <motion.span layout style={{ display: "grid" }}><Plus size={21} strokeWidth={2.8} /></motion.span>
                      <AnimatePresence initial={false}>{!scrolled && <motion.span key="l" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} style={{ whiteSpace: "nowrap", overflow: "hidden" }}>Add customer</motion.span>}</AnimatePresence>
                    </motion.button>
                  )}
                </AnimatePresence>
                <motion.nav className="tabbar" aria-label="Main" initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...softSpring, delay: 0.8 }}>
                  {TABS.map(({ id, label, Icon }) => (
                    <motion.button key={id} className="tab" aria-current={tab === id ? "page" : undefined} onClick={() => go(id)} whileTap={{ scale: 0.9 }} style={{ isolation: "isolate" }}>
                      {tab === id && <motion.span layoutId="tab-pill" className="pill" transition={spring} />}
                      <motion.span animate={{ y: tab === id ? -1 : 0, scale: tab === id ? 1.08 : 1 }} transition={spring} style={{ display: "grid" }}>
                        <Icon size={22} strokeWidth={tab === id ? 2.4 : 2} />
                      </motion.span>
                      {label}
                      {id === "payments" && unpaid > 0 && (
                        <motion.span className="badge num" key={unpaid} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 15 }}>{unpaid}</motion.span>
                      )}
                    </motion.button>
                  ))}
                </motion.nav>
              </>
            )}

            <PaySheet c={paying} onClose={() => setPaying(null)} onSave={savePayment} />

            <AnimatePresence>
              {toast && (
                <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: "-50%", scale: 0.9 }} animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }} exit={{ opacity: 0, y: 10, x: "-50%", scale: 0.95 }} transition={spring}>
                  <span className="check" style={{ width: 22, height: 22 }}><Check size={13} strokeWidth={3.4} color="#fff" /></span>{toast}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

const METHODS = [["Cash", Banknote], ["Bank transfer", Landmark], ["Card", CreditCard], ["Other", CircleEllipsis]] as const;

function PaySheet({ c, onClose, onSave }: { c: Customer | null; onClose: () => void; onSave: (c: Customer) => void }) {
  const [method, setMethod] = useState("Cash");
  return (
    <AnimatePresence>
      {c && (
        <>
          <motion.div className="scrim" key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div className="sheet" key="sheet" role="dialog" aria-label={`Mark ${c.name} as paid`}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose(); }}>
            <div className="grab" />
            <div className="row" style={{ gap: 12 }}>
              <Avatar name={c.name} hue={c.hue} size={52} />
              <div><h4>Mark as paid</h4><div style={{ color: "var(--muted)", fontWeight: 600 }}>{c.name} · December</div></div>
            </div>
            <div className="field">
              <label htmlFor="amt">Amount</label>
              <div className="amount"><span>AED</span><input id="amt" inputMode="decimal" defaultValue={c.price - c.paid} /></div>
            </div>
            <div className="field">
              <label>Paid by</label>
              <div className="methods">
                {METHODS.map(([m, Icon]) => (
                  <motion.button key={m} className={`method ${method === m ? "on" : ""}`} onClick={() => setMethod(m)} whileTap={{ scale: 0.96 }}>
                    {method === m && <motion.span layoutId="method-ind" className="ind" transition={spring} />}
                    <Icon size={19} />{m}
                  </motion.button>
                ))}
              </div>
            </div>
            <motion.button className="btn btn-primary" style={{ width: "100%", height: 58, marginTop: 22, borderRadius: 19, fontSize: 16 }} whileTap={{ scale: 0.97 }} onClick={() => onSave(c)}>
              <Check size={20} strokeWidth={2.8} />Save payment
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
