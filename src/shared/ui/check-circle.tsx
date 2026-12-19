import { Check } from "lucide-react";

import { cn } from "@/shared/lib";

type CheckCircleProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
};

/** Round checkbox used for tasks and subtasks. */
export function CheckCircle({ checked, onCheckedChange, label, className }: CheckCircleProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onCheckedChange(!checked);
      }}
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition",
        checked
          ? "border-accent bg-accent text-accent-fg"
          : "border-fg-subtle/60 hover:border-accent",
        className,
      )}
    >
      {checked && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
    </button>
  );
}
