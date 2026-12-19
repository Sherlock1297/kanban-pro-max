import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";

import { upstreamFetch } from "@/shared/api/server";

import { notificationListSchema, notificationSchema } from "../model/notification";
import {
  type UpdateNotificationSettingsInput,
  notificationSettingsSchema,
} from "../model/notification-settings";
import { notificationKeys } from "./notification-queries";

export const notificationUpstream = {
  list: (signal?: AbortSignal) =>
    upstreamFetch("/notifications?_sort=-createdAt", notificationListSchema, { signal }),
  markRead: (id: string) =>
    upstreamFetch(`/notifications/${encodeURIComponent(id)}`, notificationSchema, {
      method: "PATCH",
      body: { read: true },
    }),
  /** Stored per user: `/notificationSettings/<userId>`. */
  settings: (userId: string, signal?: AbortSignal) =>
    upstreamFetch(
      `/notificationSettings/${encodeURIComponent(userId)}`,
      notificationSettingsSchema,
      { signal },
    ),
  updateSettings: (userId: string, input: UpdateNotificationSettingsInput) =>
    upstreamFetch(
      `/notificationSettings/${encodeURIComponent(userId)}`,
      notificationSettingsSchema,
      { method: "PATCH", body: input },
    ),
};

export const prefetchNotifications = (queryClient: QueryClient) =>
  queryClient
    .query({ queryKey: notificationKeys.list(), queryFn: () => notificationUpstream.list() })
    .catch(noop);

/** `meId` is the signed-in user; the key does not carry it (the cache lives for one request). */
export const prefetchNotificationSettings = (queryClient: QueryClient, meId: string) => {
  const queryFn = () => notificationUpstream.settings(meId);
  return queryClient.query({ queryKey: notificationKeys.settings(), queryFn }).catch(noop);
};
