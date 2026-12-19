import { cn } from "@/shared/lib";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "accent-fill inline-flex size-10 items-center justify-center rounded-xl",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden>
        <rect x="3.5" y="4.5" width="17" height="15" rx="5" stroke="currentColor" strokeWidth="2" />
        <path d="M3.5 12h17" stroke="currentColor" strokeWidth="2" />
      </svg>
    </span>
  );
}
