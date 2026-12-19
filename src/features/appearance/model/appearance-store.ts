import { createLocalStore } from "@/shared/lib";

import {
  APPEARANCE_STORAGE_KEY,
  type Appearance,
  DEFAULT_APPEARANCE,
  appearanceSchema,
} from "./appearance";

/** Kept in this browser, like the theme. */
export const appearanceStore = createLocalStore<Appearance>({
  key: APPEARANCE_STORAGE_KEY,
  schema: appearanceSchema,
  fallback: DEFAULT_APPEARANCE,
});

export const updateAppearance = (patch: Partial<Appearance>) =>
  appearanceStore.set((current) => ({ ...current, ...patch }));
