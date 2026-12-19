import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { type EventRange, calendarEventListSchema } from "../model/event";

export const eventKeys = {
  all: ["events"] as const,
  range: ({ from, to, projectId }: EventRange) =>
    [...eventKeys.all, "range", from, to, projectId ?? null] as const,
};

export const eventQueries = {
  /** Events that start in `[from, to)`, ordered by start. */
  range: (range: EventRange) =>
    queryOptions({
      queryKey: eventKeys.range(range),
      queryFn: ({ signal }) => {
        const params = new URLSearchParams({ from: range.from, to: range.to });
        if (range.projectId) params.set("projectId", range.projectId);
        return bffFetch(`/api/events?${params}`, calendarEventListSchema, { signal });
      },
    }),
};
