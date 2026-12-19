import { z } from "zod";

export const taskCommentSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  authorId: z.string(),
  text: z.string(),
  createdAt: z.iso.datetime(),
});
export type TaskComment = z.infer<typeof taskCommentSchema>;

export const taskCommentListSchema = z.array(taskCommentSchema);

/** One schema for the comment form and the BFF validation. */
export const createTaskCommentSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});
export type CreateTaskCommentInput = z.infer<typeof createTaskCommentSchema>;
