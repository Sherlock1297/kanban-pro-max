"use client";

import { type QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { type Project, type UpdateProjectInput, projectKeys } from "@/entities/project";
import { bffFetch } from "@/shared/api";

const UPDATE_PROJECT_KEY = [...projectKeys.all, "update"] as const;

/** Optimistic edit of one project in the list cache; returns the rollback. */
async function patchCachedProject(
  queryClient: QueryClient,
  id: string,
  update: (project: Project) => Project,
) {
  const listKey = projectKeys.list();
  await queryClient.cancelQueries({ queryKey: listKey });
  const previous = queryClient.getQueryData<Project[]>(listKey);
  queryClient.setQueryData<Project[]>(listKey, (projects) =>
    projects?.map((project) => (project.id === id ? update(project) : project)),
  );
  return () => queryClient.setQueryData(listKey, previous);
}

function useProjectMutation<TVariables>(options: {
  request: (variables: TVariables) => Promise<unknown>;
  optimistic: (variables: TVariables) => { id: string; update: (project: Project) => Project };
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: UPDATE_PROJECT_KEY,
    mutationFn: options.request,
    onMutate: (variables) => {
      const { id, update } = options.optimistic(variables);
      return patchCachedProject(queryClient, id, update).then((rollback) => ({ rollback }));
    },
    onError: (_error, _variables, context) => context?.rollback(),
    onSettled: () => {
      // Refetch after the last of several quick edits (see useUpdateTask).
      if (queryClient.isMutating({ mutationKey: UPDATE_PROJECT_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      }
    },
  });
}

/** Pin or unpin a project (pinned projects are listed in the sidebar). */
export const useUpdateProject = () =>
  useProjectMutation({
    request: ({ id, patch }: { id: string; patch: UpdateProjectInput }) =>
      bffFetch(`/api/projects/${encodeURIComponent(id)}`, z.null(), {
        method: "PATCH",
        body: patch,
      }),
    optimistic: ({ id, patch }) => ({ id, update: (project) => ({ ...project, ...patch }) }),
  });

/** Mark a milestone reached (or not). */
export const useToggleMilestone = () =>
  useProjectMutation({
    request: ({
      projectId,
      milestoneId,
      done,
    }: {
      projectId: string;
      milestoneId: string;
      done: boolean;
    }) =>
      bffFetch(
        `/api/projects/${encodeURIComponent(projectId)}/milestones/${encodeURIComponent(milestoneId)}`,
        z.null(),
        { method: "PATCH", body: { done } },
      ),
    optimistic: ({ projectId, milestoneId, done }) => ({
      id: projectId,
      update: (project) => ({
        ...project,
        milestones: project.milestones.map((milestone) =>
          milestone.id === milestoneId ? { ...milestone, done } : milestone,
        ),
      }),
    }),
  });
