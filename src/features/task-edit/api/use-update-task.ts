"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { type Task, type UpdateTaskInput, taskKeys } from "@/entities/task";
import { bffFetch } from "@/shared/api";

const UPDATE_TASK_KEY = [...taskKeys.all, "update"] as const;

/** Mirrors the BFF: `completedAt` follows the status. */
function applyPatch(task: Task, patch: UpdateTaskInput): Task {
  const next = { ...task, ...patch };
  if (patch.status && patch.status !== task.status) {
    next.completedAt = patch.status === "done" ? new Date().toISOString() : null;
  }
  return next;
}

/** Optimistic task update: the board reacts at once and rolls back if the BFF fails. */
export function useUpdateTask() {
  const queryClient = useQueryClient();
  const listKey = taskKeys.list();

  return useMutation({
    mutationKey: UPDATE_TASK_KEY,
    mutationFn: ({ id, patch }: { id: string; patch: UpdateTaskInput }) =>
      bffFetch(`/api/tasks/${encodeURIComponent(id)}`, z.null(), { method: "PATCH", body: patch }),
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<Task[]>(listKey);
      queryClient.setQueryData<Task[]>(listKey, (tasks) =>
        tasks?.map((task) => (task.id === id ? applyPatch(task, patch) : task)),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(listKey, context?.previous);
    },
    onSettled: () => {
      // Refetch once the last of several quick edits settles, so an older response
      // cannot overwrite a newer optimistic state.
      if (queryClient.isMutating({ mutationKey: UPDATE_TASK_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: listKey });
      }
    },
  });
}
