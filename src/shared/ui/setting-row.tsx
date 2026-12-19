import { type ReactNode, useId } from "react";

import { cn } from "@/shared/lib";

import { IconTile } from "./icon-tile";
import type { Tone } from "./tone";

/** Ids that tie a control to the row's title and description. */
export type SettingRowIds = { labelId: string; descriptionId: string | undefined };

type SettingRowProps = {
  icon: ReactNode;
  tone: Tone;
  title: ReactNode;
  description?: ReactNode;
  /** The control on the right; label it with `aria-labelledby={ids.labelId}`. */
  control?: (ids: SettingRowIds) => ReactNode;
  /** Content below the title, full width (pickers). */
  children?: ReactNode;
  className?: string;
};

/** One line of a Settings list: icon, title, description and a control. */
export function SettingRow({
  icon,
  tone,
  title,
  description,
  control,
  children,
  className,
}: SettingRowProps) {
  const id = useId();
  const ids = {
    labelId: `${id}-label`,
    descriptionId: description ? `${id}-description` : undefined,
  };

  return (
    <div className={cn("flex flex-col gap-3 py-3", className)}>
      {/* A control too wide to share the line with the title wraps onto its own line. */}
      <div className="flex flex-wrap items-center gap-3">
        <IconTile tone={tone}>{icon}</IconTile>
        <div className="min-w-0 flex-1 basis-24">
          <p id={ids.labelId} className="text-[15px] font-medium">
            {title}
          </p>
          {description && (
            <p id={ids.descriptionId} className="text-[13px] text-fg-muted">
              {description}
            </p>
          )}
        </div>
        {control && <div className="ml-auto max-w-full">{control(ids)}</div>}
      </div>
      {children}
    </div>
  );
}
