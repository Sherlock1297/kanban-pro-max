"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { type CreateTaskInput, type Task, taskKeys, taskSchema } from "@/entities/task";
import { bffFetch } from "@/shared/api";

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  const listKey = taskKeys.list();

  return useMutation({
    mutationFn: (input: CreateTaskInput) =>
      bffFetch("/api/tasks", taskSchema, { method: "POST", body: input }),
    onSuccess: (task) => {
      // Show the new card right away, then sync with the server.
      queryClient.setQueryData<Task[]>(listKey, (tasks) => tasks && [...tasks, task]);
      return queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
}
