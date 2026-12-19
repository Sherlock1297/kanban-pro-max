import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";
import { z } from "zod";

import { upstreamFetch } from "@/shared/api/server";

import { type Invite, inviteSchema, userListSchema, userSchema } from "../model/user";
import { userKeys } from "./user-queries";

const sessionSchema = z.object({ userId: z.string() });

export const userUpstream = {
  /** No auth yet: the mock upstream exposes the signed-in user via `/session`. */
  me: async (signal?: AbortSignal) => {
    const { userId } = await upstreamFetch("/session", sessionSchema, { signal });
    return upstreamFetch(`/users/${encodeURIComponent(userId)}`, userSchema, { signal });
  },
  list: (signal?: AbortSignal) => upstreamFetch("/users", userListSchema, { signal }),
};

export const inviteUpstream = {
  findByEmail: async (email: string) =>
    (await upstreamFetch(`/invites?${new URLSearchParams({ email })}`, z.array(inviteSchema))).at(
      0,
    ),
  /** The upstream assigns the id. */
  create: (invite: Omit<Invite, "id">) =>
    upstreamFetch("/invites", inviteSchema, { method: "POST", body: invite }),
};

export const prefetchMe = (queryClient: QueryClient) =>
  queryClient.query({ queryKey: userKeys.me(), queryFn: () => userUpstream.me() }).catch(noop);

export const prefetchUsers = (queryClient: QueryClient) =>
  queryClient.query({ queryKey: userKeys.list(), queryFn: () => userUpstream.list() }).catch(noop);
