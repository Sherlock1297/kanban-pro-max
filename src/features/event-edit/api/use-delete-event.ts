"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { type CalendarEvent, eventKeys } from "@/entities/event";
import { bffFetch } from "@/shared/api";

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      bffFetch(`/api/events/${encodeURIComponent(id)}`, z.null(), { method: "DELETE" }),
    // The event may be cached in several ranges (today, this week, this month).
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: eventKeys.all });
      const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: eventKeys.all });
      queryClient.setQueriesData<CalendarEvent[]>({ queryKey: eventKeys.all }, (events) =>
        events?.filter((event) => event.id !== id),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      for (const [key, data] of context?.previous ?? []) queryClient.setQueryData(key, data);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}
