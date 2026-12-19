"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { type Notification, notificationKeys } from "@/entities/notification";
import { bffFetch } from "@/shared/api";

/** Optimistically marks everything read, rolls back on failure. */
export function useMarkAllRead() {
  const queryClient = useQueryClient();
  const listKey = notificationKeys.list();

  return useMutation({
    mutationFn: () => bffFetch("/api/notifications/read-all", z.null(), { method: "POST" }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<Notification[]>(listKey);
      queryClient.setQueryData<Notification[]>(listKey, (list) =>
        list?.map((notification) => ({ ...notification, read: true })),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(listKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
