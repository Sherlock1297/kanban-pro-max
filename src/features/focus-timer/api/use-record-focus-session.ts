"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  type CreateFocusSessionInput,
  focusSessionKeys,
  focusSessionSchema,
} from "@/entities/focus-session";
import { bffFetch } from "@/shared/api";

export function useRecordFocusSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateFocusSessionInput) =>
      bffFetch("/api/focus-sessions", focusSessionSchema, { method: "POST", body: input }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: focusSessionKeys.all }),
  });
}
