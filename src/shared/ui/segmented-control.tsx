import { ToggleGroup } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

export type SegmentedOption<TValue extends string> = {
  value: TValue;
  label: ReactNode;
  icon?: ReactNode;
};

type SegmentedControlProps<TValue extends string> = {
  value: TValue;
  onValueChange: (value: TValue) => void;
  options: readonly SegmentedOption<TValue>[];
  "aria-label": string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
};

/** Pill switch with exactly one active option (board/list, sort order, task status). */
export function SegmentedControl<TValue extends string>({
  value,
  onValueChange,
  options,
  size = "md",
  disabled,
  className,
  ...props
}: SegmentedControlProps<TValue>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      // Radix allows clearing a single group; a segmented control always keeps one value.
      onValueChange={(next) => next && onValueChange(next as TValue)}
      aria-label={props["aria-label"]}
      disabled={disabled}
      // On phones a long set of options scrolls sideways instead of overflowing the page.
      className={cn(
        "inline-flex max-w-full overflow-x-auto rounded-full bg-inset p-1 [scrollbar-width:none] sm:overflow-visible",
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap text-fg-muted transition [&_svg]:size-4",
            size === "sm" ? "h-7 px-3 text-[13px]" : "h-9 px-3 text-[15px] sm:px-4",
            "hover:text-fg disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-surface-strong data-[state=on]:font-semibold data-[state=on]:text-fg data-[state=on]:shadow-panel",
          )}
        >
          {option.icon}
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
