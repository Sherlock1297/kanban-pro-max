"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { type CreateTaskCommentInput, taskCommentSchema, taskKeys } from "@/entities/task";
import { bffFetch } from "@/shared/api";

export function useAddComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskCommentInput) =>
      bffFetch(`/api/tasks/${encodeURIComponent(taskId)}/comments`, taskCommentSchema, {
        method: "POST",
        body: input,
      }),
    // Comments and the comment count on the board.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: taskKeys.comments(taskId) }),
        queryClient.invalidateQueries({ queryKey: taskKeys.list() }),
      ]),
  });
}
