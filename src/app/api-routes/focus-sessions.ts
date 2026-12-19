import "server-only";

import {
  type FocusSession,
  createFocusSessionSchema,
  focusSessionRangeSchema,
} from "@/entities/focus-session";
import { focusSessionUpstream } from "@/entities/focus-session/server";
import { userUpstream } from "@/entities/user/server";
import { parseJsonBody, parseSearchParams, withBffErrorHandling } from "@/shared/api/server";

/**
 * GET /api/focus-sessions?from=<instant>&to=<instant>&scope=me|team
 * — my sessions (default) or the whole team's that started in the range.
 */
export const getFocusSessions = withBffErrorHandling(async (request: Request) => {
  const range = parseSearchParams(request, focusSessionRangeSchema);
  const userId = range.scope === "team" ? null : (await userUpstream.me(request.signal)).id;
  return Response.json(await focusSessionUpstream.list(range, userId, request.signal));
});

/**
 * POST /api/focus-sessions — records a finished session.
 * Idempotent per start time: two open tabs that both see the timer end record it once.
 */
export const createFocusSession = withBffErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, createFocusSessionSchema);
  const startedAt = new Date(input.startedAt).toISOString();

  const me = await userUpstream.me();
  const existing = await focusSessionUpstream.findByStart(me.id, startedAt);
  if (existing) return Response.json(existing satisfies FocusSession);

  const session = await focusSessionUpstream.create({ ...input, userId: me.id, startedAt });
  return Response.json(session satisfies FocusSession, { status: 201 });
});
