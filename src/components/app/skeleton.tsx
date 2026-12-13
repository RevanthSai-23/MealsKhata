import { cn } from "@/lib/utils";

/** Shimmering placeholder used while data loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-2xl bg-muted motion-reduce:animate-none", className)} />;
}
