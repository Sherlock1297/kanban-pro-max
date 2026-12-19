import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { taskCommentListSchema } from "../model/comment";
import { taskListSchema } from "../model/task";

export const taskKeys = {
  all: ["tasks"] as const,
  list: () => [...taskKeys.all, "list"] as const,
  comments: (taskId: string) => [...taskKeys.all, "comments", taskId] as const,
};

export const taskQueries = {
  /** The whole board: small enough to filter and sort on the client. */
  list: () =>
    queryOptions({
      queryKey: taskKeys.list(),
      queryFn: ({ signal }) => bffFetch("/api/tasks", taskListSchema, { signal }),
    }),
  comments: (taskId: string) =>
    queryOptions({
      queryKey: taskKeys.comments(taskId),
      queryFn: ({ signal }) =>
        bffFetch(`/api/tasks/${encodeURIComponent(taskId)}/comments`, taskCommentListSchema, {
          signal,
        }),
    }),
};
