import { z } from "zod";

/** Daily focus goal shown on Home ("1.1h / 2h"). */
export const FOCUS_DAILY_GOAL_MINUTES = 120;

export const focusSessionSchema = z.object({
  id: z.string(),
  /** Who focused; the BFF sets it to the signed-in user. */
  userId: z.string(),
  /** The task the session was spent on; `null` for "just focus". */
  taskId: z.string().nullable(),
  startedAt: z.iso.datetime(),
  /** Minutes actually focused. */
  minutes: z.number().int().positive(),
});
export type FocusSession = z.infer<typeof focusSessionSchema>;

export const focusSessionListSchema = z.array(focusSessionSchema);

export const createFocusSessionSchema = focusSessionSchema.omit({ id: true, userId: true }).extend({
  minutes: z
    .number()
    .int()
    .min(1)
    .max(24 * 60),
});
export type CreateFocusSessionInput = z.infer<typeof createFocusSessionSchema>;

/**
 * Query of `GET /api/focus-sessions`: sessions that started in `[from, to)`,
 * mine (the default) or the whole team's.
 */
export const focusSessionRangeSchema = z.object({
  from: z.iso.datetime(),
  to: z.iso.datetime(),
  scope: z.enum(["me", "team"]).optional(),
});
export type FocusSessionRange = z.infer<typeof focusSessionRangeSchema>;

export const sumFocusMinutes = (sessions: readonly Pick<FocusSession, "minutes">[]) =>
  sessions.reduce((total, session) => total + session.minutes, 0);
