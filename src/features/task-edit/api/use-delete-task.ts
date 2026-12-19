"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { type Task, taskKeys } from "@/entities/task";
import { bffFetch } from "@/shared/api";

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const listKey = taskKeys.list();

  return useMutation({
    mutationFn: (id: string) =>
      bffFetch(`/api/tasks/${encodeURIComponent(id)}`, z.null(), { method: "DELETE" }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<Task[]>(listKey);
      queryClient.setQueryData<Task[]>(listKey, (tasks) => tasks?.filter((task) => task.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(listKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: listKey }),
  });
}
