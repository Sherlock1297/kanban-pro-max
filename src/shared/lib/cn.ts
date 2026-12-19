import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge about the design tokens from globals.css,
// so e.g. `text-fg-muted` and `text-sm` are not treated as conflicting.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "canvas",
        "fg",
        "fg-muted",
        "fg-subtle",
        "surface",
        "surface-strong",
        "inset",
        "inset-strong",
        "line",
        "scrim",
        "accent",
        "accent-strong",
        "accent-soft",
        "accent-fg",
        ...["blue", "purple", "pink", "green", "orange", "teal", "red", "gray"].flatMap((tone) => [
          tone,
          `${tone}-soft`,
          `${tone}-ink`,
        ]),
      ],
      radius: ["panel", "tile"],
      shadow: ["panel", "pop"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
