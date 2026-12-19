"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { type CreateEventInput, calendarEventSchema, eventKeys } from "@/entities/event";
import { bffFetch } from "@/shared/api";

export function useCreateEventMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEventInput) =>
      bffFetch("/api/events", calendarEventSchema, { method: "POST", body: input }),
    // The new event may belong to any cached range (today, a week, a month, a project).
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}
