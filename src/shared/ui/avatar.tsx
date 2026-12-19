import { cn } from "@/shared/lib";

import { type Tone, toneSoft } from "./tone";

const AVATAR_TONES: Tone[] = ["blue", "purple", "pink", "green", "orange", "teal"];

function toneFor(seed: string): Tone {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-24 text-3xl",
};

type AvatarProps = {
  name: string;
  /** Stable id for the color; defaults to the name. */
  seed?: string;
  size?: keyof typeof sizes;
  className?: string;
};

/** Initials avatar with a deterministic color per person. */
export function Avatar({ name, seed, size = "md", className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-surface-strong",
        sizes[size],
        toneSoft[toneFor(seed ?? name)],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
