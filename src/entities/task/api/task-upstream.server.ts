import "server-only";

import type { QueryClient } from "@tanstack/react-query";
import { noop } from "@tanstack/react-query";
import { z } from "zod";

import { upstreamFetch } from "@/shared/api/server";

import { type TaskComment, taskCommentListSchema, taskCommentSchema } from "../model/comment";
import { type Task, taskSchema } from "../model/task";
import { taskKeys } from "./task-queries";

/** Task as stored upstream: the comment count is derived. */
const taskRecordSchema = taskSchema.omit({ commentCount: true });
type TaskRecord = z.infer<typeof taskRecordSchema>;

const taskWithCommentsSchema = taskRecordSchema.extend({
  comments: z.array(z.object({ id: z.string() })).optional(),
});

const toTask = ({ comments, ...task }: z.infer<typeof taskWithCommentsSchema>): Task => ({
  ...task,
  commentCount: comments?.length ?? 0,
});

const taskPath = (id: string) => `/tasks/${encodeURIComponent(id)}` as const;

export const taskUpstream = {
  list: async (signal?: AbortSignal) =>
    (
      await upstreamFetch("/tasks?_embed=comments", z.array(taskWithCommentsSchema), { signal })
    ).map(toTask),
  get: async (id: string, signal?: AbortSignal) =>
    toTask(
      await upstreamFetch(`${taskPath(id)}?_embed=comments`, taskWithCommentsSchema, { signal }),
    ),
  /** The upstream assigns the id. */
  create: async (task: Omit<TaskRecord, "id">): Promise<Task> => ({
    ...(await upstreamFetch("/tasks", taskRecordSchema, { method: "POST", body: task })),
    commentCount: 0,
  }),
  update: (id: string, patch: Partial<Omit<TaskRecord, "id">>) =>
    upstreamFetch(taskPath(id), taskRecordSchema, { method: "PATCH", body: patch }),
  remove: (id: string) =>
    upstreamFetch(`${taskPath(id)}?_dependent=comments`, z.unknown(), { method: "DELETE" }),

  comments: (taskId: string, signal?: AbortSignal) =>
    upstreamFetch(
      `/comments?taskId=${encodeURIComponent(taskId)}&_sort=createdAt`,
      taskCommentListSchema,
      { signal },
    ),
  addComment: (comment: Omit<TaskComment, "id">) =>
    upstreamFetch("/comments", taskCommentSchema, { method: "POST", body: comment }),
};

export const prefetchTasks = (queryClient: QueryClient) =>
  queryClient.query({ queryKey: taskKeys.list(), queryFn: () => taskUpstream.list() }).catch(noop);
