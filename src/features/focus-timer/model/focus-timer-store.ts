import { createLocalStore } from "@/shared/lib";

import { IDLE_FOCUS_TIMER, focusTimerStateSchema } from "./focus-timer";

/**
 * The timer lives in localStorage: it survives navigation and reloads, and every open tab
 * shows the same session. The server renders the idle timer; the stored state takes over
 * right after hydration.
 */
const focusTimerStore = createLocalStore({
  key: "pane:focus-timer",
  schema: focusTimerStateSchema,
  fallback: IDLE_FOCUS_TIMER,
});

export const getFocusTimerState = focusTimerStore.get;
export const setFocusTimerState = focusTimerStore.set;
export const useFocusTimerState = focusTimerStore.useValue;
