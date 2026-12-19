import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";

import { upstreamFetch } from "@/shared/api/server";

import { type Project, projectListSchema, projectSchema } from "../model/project";
import { projectKeys } from "./project-queries";

const projectPath = (id: string) => `/projects/${encodeURIComponent(id)}` as const;

export const projectUpstream = {
  list: (signal?: AbortSignal) => upstreamFetch("/projects", projectListSchema, { signal }),
  get: (id: string, signal?: AbortSignal) =>
    upstreamFetch(projectPath(id), projectSchema, { signal }),
  /** The upstream assigns the id. */
  create: (project: Omit<Project, "id">) =>
    upstreamFetch("/projects", projectSchema, { method: "POST", body: project }),
  update: (id: string, patch: Partial<Omit<Project, "id">>) =>
    upstreamFetch(projectPath(id), projectSchema, { method: "PATCH", body: patch }),
};

export const prefetchProjects = (queryClient: QueryClient) =>
  queryClient
    .query({ queryKey: projectKeys.list(), queryFn: () => projectUpstream.list() })
    .catch(noop);
