import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib";

const controlClass =
  "h-12 w-full rounded-2xl bg-inset px-4 text-base text-fg outline-none transition placeholder:text-fg-subtle focus-visible:bg-surface-strong focus-visible:ring-2 focus-visible:ring-accent aria-invalid:ring-2 aria-invalid:ring-red";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlClass, "h-auto min-h-20 resize-none py-3", className)}
      {...props}
    />
  );
}

/** Native select: best keyboard and screen reader support, styled like the inputs. */
export function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(controlClass, "appearance-none pr-10", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-fg-muted"
      />
    </div>
  );
}

type FieldProps = {
  label: ReactNode;
  htmlFor: string;
  error?: string;
  errorId?: string;
  className?: string;
  children: ReactNode;
};

/** Label + control + error message. Link the control with `aria-describedby={errorId}`. */
export function Field({ label, htmlFor, error, errorId, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-fg-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="text-[13px] text-red">
          {error}
        </p>
      )}
    </div>
  );
}
