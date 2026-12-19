import "server-only";

import { type CalendarEvent, createEventSchema, eventRangeSchema } from "@/entities/event";
import { eventUpstream } from "@/entities/event/server";
import { parseJsonBody, parseSearchParams, withBffErrorHandling } from "@/shared/api/server";

/** GET /api/events?from=<instant>&to=<instant> — events that start in the range. */
export const getEvents = withBffErrorHandling(async (request: Request) => {
  const range = parseSearchParams(request, eventRangeSchema);
  return Response.json(await eventUpstream.list(range, request.signal));
});

/** POST /api/events — a placeholder video link stands in for a real meeting provider. */
export const createEvent = withBffErrorHandling(async (request: Request) => {
  const { video, ...input } = await parseJsonBody(request, createEventSchema);
  const event = await eventUpstream.create({
    ...input,
    location: input.location || null,
    url: video ? `https://meet.example.com/${crypto.randomUUID().slice(0, 8)}` : null,
  });
  return Response.json(event satisfies CalendarEvent, { status: 201 });
});

/** DELETE /api/events/:eventId */
export const deleteEvent = withBffErrorHandling(
  async (_request: Request, { params }: RouteContext<"/api/events/[eventId]">) => {
    const { eventId } = await params;
    await eventUpstream.remove(eventId);
    return new Response(null, { status: 204 });
  },
);
