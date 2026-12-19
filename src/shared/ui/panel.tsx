import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib";

/** Frosted glass card — the main building block of every page. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("glass rounded-panel p-5", className)} {...props} />;
}

type PanelHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function PanelHeader({ title, description, action, className }: PanelHeaderProps) {
  return (
    <header className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}
