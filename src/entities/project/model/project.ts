import { z } from "zod";

export const PROJECT_STATUSES = ["planning", "in_progress", "in_review", "shipped"] as const;
export const PROJECT_COLORS = ["blue", "purple", "pink", "green", "orange", "teal"] as const;
export const PROJECT_ICONS = [
  "rocket",
  "smartphone",
  "layout-grid",
  "leaf",
  "flame",
  "chart-column",
] as const;

export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectColorSchema = z.enum(PROJECT_COLORS);
export type ProjectColor = z.infer<typeof projectColorSchema>;

export const projectIconSchema = z.enum(PROJECT_ICONS);
export type ProjectIcon = z.infer<typeof projectIconSchema>;

export const milestoneSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.iso.date(),
  done: z.boolean(),
});
export type Milestone = z.infer<typeof milestoneSchema>;

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  status: projectStatusSchema,
  color: projectColorSchema,
  icon: projectIconSchema,
  pinned: z.boolean(),
  leadId: z.string(),
  memberIds: z.array(z.string()),
  startDate: z.iso.date(),
  dueDate: z.iso.date(),
  milestones: z.array(milestoneSchema),
});
export type Project = z.infer<typeof projectSchema>;

export const projectListSchema = z.array(projectSchema);

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    description: z.string().trim().max(240),
    status: projectStatusSchema,
    color: projectColorSchema,
    icon: projectIconSchema,
    leadId: z.string().min(1),
    startDate: z.iso.date(),
    dueDate: z.iso.date(),
  })
  .refine((project) => project.dueDate >= project.startDate, {
    path: ["dueDate"],
    params: { code: "dueBeforeStart" },
  });
export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({ pinned: z.boolean() }).partial();
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const updateMilestoneSchema = z.object({ done: z.boolean() });
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;

/** Projects that are being worked on (not planning, not shipped). */
export const isProjectActive = (project: Pick<Project, "status">) =>
  project.status === "in_progress" || project.status === "in_review";

/** Milestones by date; the next one is the first that is not reached. */
export function sortMilestones(milestones: readonly Milestone[]) {
  return [...milestones].sort((a, b) => a.date.localeCompare(b.date));
}

export const nextMilestone = (project: Pick<Project, "milestones">) =>
  sortMilestones(project.milestones).find((milestone) => !milestone.done);
