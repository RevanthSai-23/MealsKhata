import { normalizeUaePhone } from "@/lib/phone";

/** Link that opens WhatsApp with a chat to this number and the message typed in. Nothing is sent automatically. */
export function whatsappChatLink(phone: string, message: string): string | null {
  const digits = normalizeUaePhone(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Link that opens WhatsApp's "share to" picker with this text. */
export function whatsappShareLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** Fill {placeholders} in a template. Unknown placeholders are left as they are. */
export function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

export const TEMPLATE_PLACEHOLDERS = ["{name}", "{messName}", "{amount}", "{month}"] as const;
