"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  type NotificationSettings,
  type UpdateNotificationSettingsInput,
  notificationKeys,
  notificationSettingsSchema,
} from "@/entities/notification";
import { bffFetch } from "@/shared/api";

const UPDATE_SETTINGS_KEY = [...notificationKeys.settings(), "update"] as const;

/** Flips switches optimistically; a failed save puts them back. */
export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  const queryKey = notificationKeys.settings();

  return useMutation({
    mutationKey: UPDATE_SETTINGS_KEY,
    mutationFn: (input: UpdateNotificationSettingsInput) =>
      bffFetch("/api/me/notification-settings", notificationSettingsSchema, {
        method: "PATCH",
        body: input,
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<NotificationSettings>(queryKey);
      queryClient.setQueryData<NotificationSettings>(queryKey, (settings) =>
        settings ? { ...settings, ...input } : settings,
      );
      return { previous };
    },
    onError: (_error, _input, context) => queryClient.setQueryData(queryKey, context?.previous),
    onSettled: () => {
      // Refetch after the last of several quick flips.
      if (queryClient.isMutating({ mutationKey: UPDATE_SETTINGS_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
