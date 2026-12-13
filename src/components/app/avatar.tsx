import { cn } from "@/lib/utils";

function hueOf(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}
export function initials(name: string): string {
  return name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

/** Initials in a soft colour that is always the same for the same name. Decorative: the name is shown next to it. */
export function Avatar({ name, size = 44, className }: { name: string; size?: number; className?: string }) {
  const hue = hueOf(name);
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full font-extrabold tracking-wide", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        background: `hsl(${hue} 55% var(--avatar-l))`,
        color: `hsl(${hue} 50% var(--avatar-fg))`,
      }}
    >
      {initials(name)}
    </span>
  );
}
