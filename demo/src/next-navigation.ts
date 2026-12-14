import { useMemo, useSyncExternalStore } from "react";
import { getRoute, invalidate, navigate, subscribe } from "./router";

export class NotFoundError extends Error {}

const router = {
  push: (href: string, opts?: { scroll?: boolean }) => navigate(href, "push", opts),
  replace: (href: string, opts?: { scroll?: boolean }) => navigate(href, "replace", opts),
  refresh: () => invalidate(),
  back: () => window.history.back(),
  forward: () => window.history.forward(),
  prefetch: () => undefined,
};

export const useRouter = () => router;
export const usePathname = () => useSyncExternalStore(subscribe, () => getRoute().path);
export function useSearchParams() {
  const search = useSyncExternalStore(subscribe, () => getRoute().search);
  return useMemo(() => new URLSearchParams(search), [search]);
}
export function notFound(): never {
  throw new NotFoundError("Not found");
}
export function redirect(path: string): never {
  navigate(path, "replace");
  throw new NotFoundError("Redirected");
}
