import { z } from "zod";

export const TASK_STATUSES = ["todo", "in_progress", "in_review", "done"] as const;
export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export const taskStatusSchema = z.enum(TASK_STATUSES);
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskPrioritySchema = z.enum(TASK_PRIORITIES);
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

export const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  done: z.boolean(),
});
export type Subtask = z.infer<typeof subtaskSchema>;

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  projectId: z.string(),
  assigneeId: z.string(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  /** Plain calendar date, "YYYY-MM-DD". */
  dueDate: z.iso.date(),
  estimateHours: z.number(),
  subtasks: z.array(subtaskSchema),
  commentCount: z.number().int(),
  createdAt: z.iso.datetime(),
  /** Set by the BFF when the task moves to "done". */
  completedAt: z.iso.datetime().nullable(),
});
export type Task = z.infer<typeof taskSchema>;

export const taskListSchema = z.array(taskSchema);

/** One schema for the "New task" form and the BFF validation. */
export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  projectId: z.string().min(1),
  assigneeId: z.string().min(1),
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  dueDate: z.iso.date(),
  estimateHours: z.number().min(0).max(999),
});
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = createTaskSchema
  .extend({ subtasks: z.array(subtaskSchema).max(50) })
  .partial();
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const subtaskFormSchema = subtaskSchema.pick({ title: true });

export const isTaskOpen = (task: Pick<Task, "status">) => task.status !== "done";
