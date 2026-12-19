import { ChevronRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib";
import { IconTile, type Tone } from "@/shared/ui";

type ActionRowProps = ComponentProps<"button"> & {
  icon: ReactNode;
  tone: Tone;
  title: ReactNode;
  description: ReactNode;
  destructive?: boolean;
};

/** A Settings row that is itself a button (with a chevron). */
export function ActionRow({
  icon,
  tone,
  title,
  description,
  destructive,
  className,
  ...props
}: ActionRowProps) {
  return (
    <button
      type="button"
      className={cn(
        "-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-inset disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <IconTile tone={tone}>{icon}</IconTile>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[15px] font-medium", destructive && "text-red-ink")}>
          {title}
        </span>
        <span className="block text-[13px] text-fg-muted">{description}</span>
      </span>
      <ChevronRight aria-hidden className="size-4 text-fg-muted" />
    </button>
  );
}
