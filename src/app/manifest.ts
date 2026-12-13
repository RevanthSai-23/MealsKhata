import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME}: mess and tiffin manager`,
    short_name: APP_NAME,
    description: "Meals to cook, pauses, deliveries and payments for your mess, in one place.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0D1416",
    theme_color: "#12505E",
    categories: ["business", "food", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Tomorrow's meals", url: "/tomorrow", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Payments", url: "/payments", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Add customer", url: "/customers?add=1", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
