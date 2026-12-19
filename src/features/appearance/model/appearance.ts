import { z } from "zod";

export const WALLPAPERS = [
  "ash",
  "sand",
  "sage",
  "aurora",
  "smoke",
  "tide",
  "bloom",
  "ember",
  "grove",
  "dusk",
] as const;
export type Wallpaper = (typeof WALLPAPERS)[number];

export const ACCENTS = ["blue", "purple", "raspberry", "rust", "green", "graphite"] as const;
export type Accent = (typeof ACCENTS)[number];

export const GLASS_STYLES = ["clear", "tinted"] as const;
export type GlassStyle = (typeof GLASS_STYLES)[number];

export const DEFAULT_APPEARANCE = {
  wallpaper: "ash",
  accent: "blue",
  glass: "tinted",
  reduceTransparency: false,
} as const satisfies Appearance;

/** Each field falls back on its own, so one unknown value does not reset the rest. */
export const appearanceSchema = z.object({
  wallpaper: z.enum(WALLPAPERS).catch(DEFAULT_APPEARANCE.wallpaper),
  accent: z.enum(ACCENTS).catch(DEFAULT_APPEARANCE.accent),
  glass: z.enum(GLASS_STYLES).catch(DEFAULT_APPEARANCE.glass),
  reduceTransparency: z.boolean().catch(DEFAULT_APPEARANCE.reduceTransparency),
});
export type Appearance = {
  wallpaper: Wallpaper;
  accent: Accent;
  glass: GlassStyle;
  reduceTransparency: boolean;
};

export const APPEARANCE_STORAGE_KEY = "pane:appearance";

/** Puts the appearance on <html> as data attributes; globals.css does the rest. */
export function applyAppearance(root: HTMLElement, appearance: Appearance) {
  root.dataset.wallpaper = appearance.wallpaper;
  root.dataset.accent = appearance.accent;
  root.dataset.glass = appearance.glass;
  root.toggleAttribute("data-reduce-transparency", appearance.reduceTransparency);
}

/**
 * Inline <head> script: applies the stored appearance before the first paint, so a
 * custom wallpaper or accent never flashes the defaults. Mirrors `applyAppearance`.
 */
export const APPEARANCE_SCRIPT = `(() => {
  try {
    const stored = JSON.parse(localStorage.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)}) || "{}");
    const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
    const root = document.documentElement;
    root.dataset.wallpaper = pick(stored.wallpaper, ${JSON.stringify(WALLPAPERS)}, "${DEFAULT_APPEARANCE.wallpaper}");
    root.dataset.accent = pick(stored.accent, ${JSON.stringify(ACCENTS)}, "${DEFAULT_APPEARANCE.accent}");
    root.dataset.glass = pick(stored.glass, ${JSON.stringify(GLASS_STYLES)}, "${DEFAULT_APPEARANCE.glass}");
    root.toggleAttribute("data-reduce-transparency", stored.reduceTransparency === true);
  } catch {}
})();`;
