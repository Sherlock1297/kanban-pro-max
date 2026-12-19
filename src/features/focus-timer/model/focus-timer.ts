import { z } from "zod";

import type { CreateFocusSessionInput } from "@/entities/focus-session";

/** Session lengths offered on Home, in minutes. */
export const FOCUS_PRESETS = [15, 25, 50] as const;
export const DEFAULT_FOCUS_MINUTES = 25;
/** A break follows every finished session. */
export const DEFAULT_BREAK_MINUTES = 5;

/** Limits and steps of the lengths in Settings, in minutes. */
export const FOCUS_LIMITS = {
  session: { min: 5, max: 120, step: 5 },
  break: { min: 5, max: 30, step: 5 },
} as const;

const MINUTE_MS = 60_000;

const focusRunSchema = z.object({
  phase: z.enum(["focus", "break"]),
  taskId: z.string().nullable(),
  /** Copied at start, so the island can show it on any page without loading tasks. */
  taskTitle: z.string().nullable(),
  /** When the phase first started (pauses do not move it). */
  startedAt: z.iso.datetime(),
  durationMs: z.number().positive(),
  /** Epoch ms when the phase ends; `null` while paused. */
  endsAt: z.number().nullable(),
  /** Time left at the moment of pausing. */
  remainingMs: z.number().nonnegative(),
});
export type FocusRun = z.infer<typeof focusRunSchema>;

export const focusTimerStateSchema = z.object({
  /** Session length for the next start, in minutes (Home presets or Settings). */
  preset: z.number().int().min(FOCUS_LIMITS.session.min).max(FOCUS_LIMITS.session.max),
  /** Length of the break after a session, in minutes. */
  breakMinutes: z
    .number()
    .int()
    .min(FOCUS_LIMITS.break.min)
    .max(FOCUS_LIMITS.break.max)
    .default(DEFAULT_BREAK_MINUTES),
  /** Chosen task for the next start. */
  taskId: z.string().nullable(),
  run: focusRunSchema.nullable(),
});
export type FocusTimerState = z.infer<typeof focusTimerStateSchema>;

export const IDLE_FOCUS_TIMER: FocusTimerState = {
  preset: DEFAULT_FOCUS_MINUTES,
  breakMinutes: DEFAULT_BREAK_MINUTES,
  taskId: null,
  run: null,
};

/** Clamped to the phase length: a clock that has not ticked yet may lag behind the start. */
export const remainingMs = (run: FocusRun, now: number) =>
  run.endsAt === null ? run.remainingMs : Math.min(run.durationMs, Math.max(0, run.endsAt - now));

export const isPaused = (run: FocusRun) => run.endsAt === null;

/** Share of the phase that has passed, 0…1. */
export const runProgress = (run: FocusRun, now: number) =>
  1 - remainingMs(run, now) / run.durationMs;

/** The session to record when a focus phase ends or is stopped (`null` if under a minute). */
export function sessionOf(run: FocusRun, now: number): CreateFocusSessionInput | null {
  if (run.phase !== "focus") return null;
  const minutes = Math.round((run.durationMs - remainingMs(run, now)) / MINUTE_MS);
  return minutes >= 1 ? { taskId: run.taskId, startedAt: run.startedAt, minutes } : null;
}

export function startRun(
  phase: FocusRun["phase"],
  minutes: number,
  task: { id: string; title: string } | null,
  startMs: number,
): FocusRun {
  const durationMs = minutes * MINUTE_MS;
  return {
    phase,
    taskId: task?.id ?? null,
    taskTitle: task?.title ?? null,
    startedAt: new Date(startMs).toISOString(),
    durationMs,
    endsAt: startMs + durationMs,
    remainingMs: durationMs,
  };
}

export const pauseRun = (run: FocusRun, now: number): FocusRun => ({
  ...run,
  endsAt: null,
  remainingMs: remainingMs(run, now),
});

export const resumeRun = (run: FocusRun, now: number): FocusRun => ({
  ...run,
  endsAt: now + run.remainingMs,
});

/**
 * Moves an expired phase on: a finished focus phase is recorded and followed by a break
 * that starts when the session ended (the tab may have been closed meanwhile).
 */
export function advance(
  state: FocusTimerState,
  now: number,
): { state: FocusTimerState; finished: CreateFocusSessionInput | null } {
  const { run } = state;
  if (!run || run.endsAt === null || run.endsAt > now) return { state, finished: null };

  if (run.phase === "break") return { state: { ...state, run: null }, finished: null };

  const finished = sessionOf(run, run.endsAt);
  const breakRun = startRun("break", state.breakMinutes, null, run.endsAt);
  const next = breakRun.endsAt !== null && breakRun.endsAt > now ? breakRun : null;
  return { state: { ...state, run: next }, finished };
}
