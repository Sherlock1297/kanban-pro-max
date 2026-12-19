"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetTitle = DialogPrimitive.Title;
export const SheetClose = DialogPrimitive.Close;

type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** Edge the panel is docked to: right for detail views, left for navigation. */
  side?: "left" | "right";
};

/** Glass panel docked to a screen edge. Must contain a SheetTitle. */
export function SheetContent({ className, side = "right", ...props }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn("fixed inset-0 z-40", side === "left" && "bg-scrim backdrop-blur-[2px]")}
      />
      <DialogPrimitive.Content
        className={cn(
          "glass fixed top-3 bottom-3 z-50 flex flex-col overflow-y-auto rounded-panel bg-surface-strong shadow-pop outline-none",
          side === "right"
            ? "right-3 w-[min(480px,calc(100vw-1.5rem))]"
            : "left-3 w-[min(300px,calc(100vw-3rem))]",
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}
