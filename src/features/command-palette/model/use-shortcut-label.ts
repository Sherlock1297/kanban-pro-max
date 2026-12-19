"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** "⌘K" on Apple devices, "Ctrl K" elsewhere. SSR renders "⌘K" without a hydration mismatch. */
export function useShortcutLabel() {
  const apple = useSyncExternalStore(subscribe, isApple, () => true);
  return apple ? "⌘K" : "Ctrl K";
}
