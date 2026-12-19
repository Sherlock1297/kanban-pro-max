import { z } from "zod";

export const EVENT_KINDS = ["meeting", "review", "team", "focus"] as const;

export const eventKindSchema = z.enum(EVENT_KINDS);
export type EventKind = z.infer<typeof eventKindSchema>;

export const calendarEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: eventKindSchema,
  startsAt: z.iso.datetime(),
  durationMinutes: z.number().int().positive(),
  /** A room or place; `null` for video-only events. */
  location: z.string().nullable(),
  /** Video call link. */
  url: z.url().nullable(),
  projectId: z.string().nullable(),
  attendeeIds: z.array(z.string()),
});
export type CalendarEvent = z.infer<typeof calendarEventSchema>;

export const calendarEventListSchema = z.array(calendarEventSchema);

/** Query of `GET /api/events`: events that start in `[from, to)`, optionally of one project. */
export const eventRangeSchema = z.object({
  from: z.iso.datetime(),
  to: z.iso.datetime(),
  projectId: z.string().min(1).optional(),
});
export type EventRange = z.infer<typeof eventRangeSchema>;

export const eventStart = (event: Pick<CalendarEvent, "startsAt">) => Date.parse(event.startsAt);

export const eventEnd = (event: Pick<CalendarEvent, "startsAt" | "durationMinutes">) =>
  eventStart(event) + event.durationMinutes * 60_000;

/** Focus blocks are time for yourself; every other kind is a meeting with people. */
export const isMeeting = (event: Pick<CalendarEvent, "kind">) => event.kind !== "focus";

/** Durations offered by the "New event" form, in minutes. */
export const EVENT_DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240, 480] as const;

/** `POST /api/events`: the BFF validates this and adds the video link. */
export const createEventSchema = z.object({
  title: z.string().trim().min(1).max(120),
  kind: eventKindSchema,
  startsAt: z.iso.datetime(),
  durationMinutes: z
    .number()
    .int()
    .min(5)
    .max(24 * 60),
  location: z.string().trim().max(80).nullable(),
  /** Add a video call link. */
  video: z.boolean(),
  projectId: z.string().min(1).nullable(),
  attendeeIds: z.array(z.string().min(1)).min(1).max(30),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;

/**
 * The "New event" form: a wall-clock date and time in the app time zone instead of an instant.
 * An empty project or place means none.
 */
export const eventFormSchema = createEventSchema.omit({ startsAt: true }).extend({
  date: z.iso.date(),
  time: z.iso.time({ precision: -1 }),
  location: z.string().trim().max(80),
  projectId: z.string(),
});
export type EventFormValues = z.infer<typeof eventFormSchema>;
