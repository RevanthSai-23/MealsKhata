/**
 * MessKhata demo: the real app screens running entirely in the browser, with sample data and no sign-in.
 * Pages are the real Next.js page files; their database and login calls go to the stand-ins in this folder.
 */
import { createRoot } from "react-dom/client";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import AppLayout from "@/app/(app)/layout";
import Template from "@/app/(app)/template";
import HomePage from "@/app/(app)/page";
import CustomersPage from "@/app/(app)/customers/page";
import CustomerPage from "@/app/(app)/customers/[id]/page";
import TomorrowPage from "@/app/(app)/tomorrow/page";
import PaymentsPage from "@/app/(app)/payments/page";
import SettingsPage from "@/app/(app)/settings/page";
import { getDataVersion, getRoute, navigate, subscribe, type Route } from "./router";
import { NotFoundError } from "./next-navigation";
import { seedDemo } from "./seed";

seedDemo();

type Params = Record<string, string>;
const asProps = <P,>(params: Params, search: Params) => ({ params: Promise.resolve(params), searchParams: Promise.resolve(search) }) as P;

async function pageFor(r: Route): Promise<ReactNode> {
  const search = Object.fromEntries(new URLSearchParams(r.search));
  if (r.path === "/") return HomePage();
  if (r.path === "/customers") return CustomersPage();
  if (r.path.startsWith("/customers/")) return CustomerPage(asProps({ id: r.path.slice("/customers/".length) }, search));
  if (r.path === "/tomorrow") return TomorrowPage(asProps({}, search));
  if (r.path === "/payments") return PaymentsPage(asProps({}, search));
  if (r.path === "/settings") return SettingsPage();
  throw new NotFoundError("Unknown screen");
}

async function load(r: Route): Promise<ReactNode> {
  let page: ReactNode;
  try {
    page = await pageFor(r);
  } catch (e) {
    if (e instanceof NotFoundError) {
      navigate("/", "replace");
      return null;
    }
    throw e;
  }
  const layoutProps = { children: <Template key={r.path}>{page}</Template>, params: Promise.resolve({}) };
  return AppLayout(layoutProps as unknown as Parameters<typeof AppLayout>[0]);
}

function DemoNote() {
  return (
    <p
      role="note"
      style={{ margin: 0, padding: "7px 16px", textAlign: "center", fontSize: 13, lineHeight: 1.4, fontWeight: 600 }}
      className="bg-primary text-primary-foreground"
    >
      Demo with sample data. Try anything: changes stay on this screen until you reload.
    </p>
  );
}

function App() {
  const route = useSyncExternalStore(subscribe, getRoute);
  const version = useSyncExternalStore(subscribe, getDataVersion);
  const [view, setView] = useState<ReactNode>(null);

  useEffect(() => {
    let live = true;
    load(route).then((v) => {
      if (live && v) setView(v);
    });
    return () => {
      live = false;
    };
  }, [route, version]);

  return (
    <>
      <DemoNote />
      {view}
    </>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
