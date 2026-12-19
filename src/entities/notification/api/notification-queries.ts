import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { notificationListSchema } from "../model/notification";
import { notificationSettingsSchema } from "../model/notification-settings";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: () => [...notificationKeys.all, "list"] as const,
  /** The signed-in user’s switches. */
  settings: () => [...notificationKeys.all, "settings"] as const,
};

export const notificationQueries = {
  list: () =>
    queryOptions({
      queryKey: notificationKeys.list(),
      queryFn: ({ signal }) => bffFetch("/api/notifications", notificationListSchema, { signal }),
      refetchInterval: 60 * 1000,
    }),
  settings: () =>
    queryOptions({
      queryKey: notificationKeys.settings(),
      queryFn: ({ signal }) =>
        bffFetch("/api/me/notification-settings", notificationSettingsSchema, { signal }),
    }),
};
