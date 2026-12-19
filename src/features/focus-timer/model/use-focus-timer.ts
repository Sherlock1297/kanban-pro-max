"use client";

import { useNow } from "next-intl";
import { useMemo } from "react";

import { useRecordFocusSession } from "../api/use-record-focus-session";
import {
  type FocusRun,
  advance,
  isPaused,
  pauseRun,
  resumeRun,
  sessionOf,
  startRun,
} from "./focus-timer";
import { getFocusTimerState, setFocusTimerState, useFocusTimerState } from "./focus-timer-store";

type StartOptions = {
  /** Defaults to the task chosen on Home ("just focus" when none). */
  task?: { id: string; title: string } | null;
  /** Defaults to the chosen preset. */
  minutes?: number;
};

/** State and commands of the focus timer. Commands read the latest state, never a stale one. */
export function useFocusTimer() {
  const state = useFocusTimerState();
  const { mutate: record } = useRecordFocusSession();

  const actions = useMemo(() => {
    /** Ends the current phase now; a focus phase of a minute or more is recorded. */
    const stop = () => {
      const { run } = getFocusTimerState();
      if (!run) return;
      const session = sessionOf(run, Date.now());
      setFocusTimerState((current) => ({ ...current, run: null }));
      if (session) record(session);
    };

    return {
      setPreset: (preset: number) => setFocusTimerState((current) => ({ ...current, preset })),
      setBreakMinutes: (breakMinutes: number) =>
        setFocusTimerState((current) => ({ ...current, breakMinutes })),
      setTaskId: (taskId: string | null) =>
        setFocusTimerState((current) => ({ ...current, taskId })),
      start: ({ task = null, minutes }: StartOptions = {}) => {
        stop();
        setFocusTimerState((current) => ({
          ...current,
          taskId: task?.id ?? null,
          run: startRun("focus", minutes ?? current.preset, task, Date.now()),
        }));
      },
      pause: () =>
        setFocusTimerState((current) =>
          current.run && !isPaused(current.run)
            ? { ...current, run: pauseRun(current.run, Date.now()) }
            : current,
        ),
      resume: () =>
        setFocusTimerState((current) =>
          current.run && isPaused(current.run)
            ? { ...current, run: resumeRun(current.run, Date.now()) }
            : current,
        ),
      stop,
      /** Moves an expired phase on (focus → break → idle) and records a finished session. */
      advance: () => {
        const { state: next, finished } = advance(getFocusTimerState(), Date.now());
        if (next === getFocusTimerState()) return;
        setFocusTimerState(next);
        if (finished) record(finished);
      },
    };
  }, [record]);

  return { ...state, ...actions };
}

/** Current time, ticking every second while the run is counting down. */
export function useRunClock(run: FocusRun | null): number {
  const ticking = run !== null && !isPaused(run);
  const now = useNow(ticking ? { updateInterval: 1000 } : undefined);
  return now.getTime();
}

/** "24:59" */
export function formatCountdown(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
