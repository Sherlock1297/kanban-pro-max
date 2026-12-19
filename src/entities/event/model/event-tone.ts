import type { Tone } from "@/shared/ui";

import type { CalendarEvent, EventKind } from "./event";

const kindTone: Record<EventKind, Tone> = {
  meeting: "blue",
  review: "teal",
  team: "pink",
  focus: "purple",
};

/** Color of an event: its project's color, otherwise the color of its kind. */
export function eventTone(
  event: Pick<CalendarEvent, "kind">,
  project?: { color: Tone } | undefined,
): Tone {
  return project?.color ?? kindTone[event.kind];
}
