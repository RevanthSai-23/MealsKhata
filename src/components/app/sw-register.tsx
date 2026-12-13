"use client";

import { useEffect } from "react";

/** Registers the service worker in production only, so development always gets fresh files. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      /* The app works without it. */
    });
  }, []);
  return null;
}
