"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  overlayClassName?: string;
};

/** Centered modal on a blurred scrim. Content must include a DialogTitle (sr-only is fine). */
export function DialogContent({ className, overlayClassName, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn("fixed inset-0 z-40 bg-scrim backdrop-blur-[2px]", overlayClassName)}
      />
      <DialogPrimitive.Content
        className={cn(
          "glass fixed top-[12vh] left-1/2 z-50 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 rounded-panel bg-surface-strong shadow-pop outline-none",
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}
