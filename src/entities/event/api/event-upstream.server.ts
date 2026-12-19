import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";
import { z } from "zod";

import { upstreamFetch } from "@/shared/api/server";

import {
  type CalendarEvent,
  type EventRange,
  calendarEventListSchema,
  calendarEventSchema,
} from "../model/event";
import { eventKeys } from "./event-queries";

export const eventUpstream = {
  list: ({ from, to, projectId }: EventRange, signal?: AbortSignal) => {
    // Instants are compared as strings upstream, so normalise them to one format.
    const params = new URLSearchParams({
      "startsAt:gte": new Date(from).toISOString(),
      "startsAt:lt": new Date(to).toISOString(),
      _sort: "startsAt",
    });
    if (projectId) params.set("projectId", projectId);
    return upstreamFetch(`/events?${params}`, calendarEventListSchema, { signal });
  },
  create: (event: Omit<CalendarEvent, "id">) =>
    upstreamFetch("/events", calendarEventSchema, { method: "POST", body: event }),
  remove: (id: string) =>
    upstreamFetch(`/events/${encodeURIComponent(id)}`, z.unknown(), { method: "DELETE" }),
};

export const prefetchEvents = (queryClient: QueryClient, range: EventRange) =>
  queryClient
    .query({ queryKey: eventKeys.range(range), queryFn: () => eventUpstream.list(range) })
    .catch(noop);
