/**
 * Stand-in for Next.js routing inside the single-file demo.
 * The current page lives in memory. The address bar only shows a plain #name for each screen,
 * so the browser back button still works.
 */
export type Route = { path: string; search: string };

const HASH: Record<string, string> = { "/": "", "/customers": "customers", "/tomorrow": "tomorrow", "/payments": "payments", "/settings": "account" };

function hashFor(path: string): string {
  if (path.startsWith("/customers/")) return `customer-${path.slice("/customers/".length)}`;
  return HASH[path] ?? "";
}

function routeFromHash(): Route | null {
  const h = decodeURIComponent(window.location.hash.slice(1));
  if (!h) return { path: "/", search: "" };
  const known = Object.entries(HASH).find(([, v]) => v === h);
  if (known) return { path: known[0], search: "" };
  if (h.startsWith("customer-")) return { path: `/customers/${h.slice("customer-".length)}`, search: "" };
  return null; // e.g. #main from the skip link: not a screen
}

let route: Route = routeFromHash() ?? { path: "/", search: "" };
let dataVersion = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getRoute = () => route;
export const getDataVersion = () => dataVersion;

/** Called after every change to the demo data, like revalidatePath in the real app. */
export function invalidate() {
  dataVersion += 1;
  emit();
}

export function navigate(href: string, mode: "push" | "replace", opts?: { scroll?: boolean }) {
  const url = new URL(href, "https://demo.local");
  const next = { path: url.pathname, search: url.search };
  const samePath = next.path === route.path;
  route = next;
  const hash = hashFor(next.path);
  if (mode === "push" && !samePath && window.location.hash.slice(1) !== hash) window.location.hash = hash;
  if (!samePath && opts?.scroll !== false) window.scrollTo({ top: 0 });
  emit();
}

export const hrefToHash = (href: string) => {
  const h = hashFor(new URL(href, "https://demo.local").pathname);
  return h ? `#${h}` : "#";
};

window.addEventListener("hashchange", () => {
  const next = routeFromHash();
  if (!next || hashFor(next.path) === hashFor(route.path)) return;
  route = next;
  window.scrollTo({ top: 0 });
  emit();
});
