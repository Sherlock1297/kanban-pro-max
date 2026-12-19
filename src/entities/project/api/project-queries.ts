import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { projectListSchema } from "../model/project";

export const projectKeys = {
  all: ["projects"] as const,
  list: () => [...projectKeys.all, "list"] as const,
};

export const projectQueries = {
  /** All projects (a handful): pages pick one by id from this list. */
  list: () =>
    queryOptions({
      queryKey: projectKeys.list(),
      queryFn: ({ signal }) => bffFetch("/api/projects", projectListSchema, { signal }),
    }),
};
