import { cn } from "@/shared/lib";

/** Loading placeholder. A block-level span, so it is also valid inside text (e.g. a <p>). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("block animate-pulse rounded-xl bg-inset-strong", className)} />
  );
}
