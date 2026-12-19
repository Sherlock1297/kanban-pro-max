import "server-only";

import {
  createTaskCommentSchema,
  createTaskSchema,
  type Task,
  updateTaskSchema,
} from "@/entities/task";
import { taskUpstream } from "@/entities/task/server";
import { userUpstream } from "@/entities/user/server";
import { parseJsonBody, withBffErrorHandling } from "@/shared/api/server";

type TaskRouteContext = RouteContext<"/api/tasks/[taskId]">;

/** GET /api/tasks — the whole board with comment counts. */
export const getTasks = withBffErrorHandling(async (request: Request) =>
  Response.json(await taskUpstream.list(request.signal)),
);

/** POST /api/tasks */
export const createTask = withBffErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, createTaskSchema);
  const now = new Date().toISOString();
  const task = await taskUpstream.create({
    ...input,
    subtasks: [],
    createdAt: now,
    completedAt: input.status === "done" ? now : null,
  });
  return Response.json(task satisfies Task, { status: 201 });
});

/**
 * PATCH /api/tasks/:taskId
 * The BFF owns `completedAt`: it is set when a task moves to "done" and cleared when it reopens.
 */
export const updateTask = withBffErrorHandling(
  async (request: Request, { params }: TaskRouteContext) => {
    const { taskId } = await params;
    const patch = await parseJsonBody(request, updateTaskSchema);

    let completedAt: string | null | undefined;
    if (patch.status) {
      const current = await taskUpstream.get(taskId);
      if (patch.status !== "done") completedAt = null;
      else completedAt = current.status === "done" ? current.completedAt : new Date().toISOString();
    }

    await taskUpstream.update(taskId, {
      ...patch,
      ...(completedAt !== undefined && { completedAt }),
    });
    return new Response(null, { status: 204 });
  },
);

/** DELETE /api/tasks/:taskId — also removes its comments. */
export const deleteTask = withBffErrorHandling(
  async (_request: Request, { params }: TaskRouteContext) => {
    const { taskId } = await params;
    await taskUpstream.remove(taskId);
    return new Response(null, { status: 204 });
  },
);

type CommentsRouteContext = RouteContext<"/api/tasks/[taskId]/comments">;

/** GET /api/tasks/:taskId/comments — oldest first. */
export const getTaskComments = withBffErrorHandling(
  async (request: Request, { params }: CommentsRouteContext) => {
    const { taskId } = await params;
    return Response.json(await taskUpstream.comments(taskId, request.signal));
  },
);

/** POST /api/tasks/:taskId/comments — authored by the signed-in user. */
export const addTaskComment = withBffErrorHandling(
  async (request: Request, { params }: CommentsRouteContext) => {
    const { taskId } = await params;
    const { text } = await parseJsonBody(request, createTaskCommentSchema);
    // 404 for an unknown task instead of an orphan comment.
    const [me] = await Promise.all([userUpstream.me(), taskUpstream.get(taskId)]);
    const comment = await taskUpstream.addComment({
      taskId,
      authorId: me.id,
      text,
      createdAt: new Date().toISOString(),
    });
    return Response.json(comment, { status: 201 });
  },
);
