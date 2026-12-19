import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";

import { upstreamFetch } from "@/shared/api/server";

import {
  type FocusSession,
  type FocusSessionRange,
  focusSessionListSchema,
  focusSessionSchema,
} from "../model/focus-session";
import { focusSessionKeys } from "./focus-session-queries";

export const focusSessionUpstream = {
  /** `userId` limits the list to one person; the scope is resolved by the caller. */
  list: ({ from, to }: FocusSessionRange, userId: string | null, signal?: AbortSignal) => {
    const params = new URLSearchParams({
      "startedAt:gte": new Date(from).toISOString(),
      "startedAt:lt": new Date(to).toISOString(),
      _sort: "startedAt",
    });
    if (userId) params.set("userId", userId);
    return upstreamFetch(`/focusSessions?${params}`, focusSessionListSchema, { signal });
  },
  findByStart: async (userId: string, startedAt: string) =>
    (
      await upstreamFetch(
        `/focusSessions?${new URLSearchParams({ userId, startedAt })}`,
        focusSessionListSchema,
      )
    ).at(0),
  /** The upstream assigns the id. */
  create: (session: Omit<FocusSession, "id">) =>
    upstreamFetch("/focusSessions", focusSessionSchema, { method: "POST", body: session }),
};

/**
 * `meId` is the signed-in user, needed for the default "me" scope. The key does not carry it:
 * "me" stands for whoever is signed in, and the server cache lives for one request.
 */
export const prefetchFocusSessions = (
  queryClient: QueryClient,
  range: FocusSessionRange,
  meId: string,
) => {
  const userId = range.scope === "team" ? null : meId;
  const queryFn = () => focusSessionUpstream.list(range, userId);
  return queryClient.query({ queryKey: focusSessionKeys.range(range), queryFn }).catch(noop);
};
