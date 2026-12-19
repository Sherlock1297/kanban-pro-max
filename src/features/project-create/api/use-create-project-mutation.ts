"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  type CreateProjectInput,
  type Project,
  projectKeys,
  projectSchema,
} from "@/entities/project";
import { bffFetch } from "@/shared/api";

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  const listKey = projectKeys.list();

  return useMutation({
    mutationFn: (input: CreateProjectInput) =>
      bffFetch("/api/projects", projectSchema, { method: "POST", body: input }),
    onSuccess: (project) => {
      queryClient.setQueryData<Project[]>(
        listKey,
        (projects) => projects && [...projects, project],
      );
      return queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
}
