"use client";

import { useEffect } from "react";

import { applyAppearance } from "../model/appearance";
import { appearanceStore } from "../model/appearance-store";

/**
 * Applies appearance changes from Settings and from other tabs. The first paint is
 * handled by APPEARANCE_SCRIPT, so nothing is applied on mount.
 */
export function AppearanceSync() {
  useEffect(
    () =>
      appearanceStore.subscribe(() =>
        applyAppearance(document.documentElement, appearanceStore.get()),
      ),
    [],
  );
  return null;
}
