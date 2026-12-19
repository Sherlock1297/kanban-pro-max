import "server-only";

import {
  type Project,
  createProjectSchema,
  updateMilestoneSchema,
  updateProjectSchema,
} from "@/entities/project";
import { projectUpstream } from "@/entities/project/server";
import { userUpstream } from "@/entities/user/server";
import { BffError, parseJsonBody, withBffErrorHandling } from "@/shared/api/server";

/** GET /api/projects */
export const getProjects = withBffErrorHandling(async (request: Request) =>
  Response.json(await projectUpstream.list(request.signal)),
);

/** POST /api/projects — the lead and the creator become its first members. */
export const createProject = withBffErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, createProjectSchema);
  const me = await userUpstream.me();
  const project = await projectUpstream.create({
    ...input,
    pinned: false,
    memberIds: [...new Set([input.leadId, me.id])],
    milestones: [],
  });
  return Response.json(project satisfies Project, { status: 201 });
});

/** PATCH /api/projects/:projectId — currently only pinning. */
export const updateProject = withBffErrorHandling(
  async (request: Request, { params }: RouteContext<"/api/projects/[projectId]">) => {
    const { projectId } = await params;
    const patch = await parseJsonBody(request, updateProjectSchema);
    await projectUpstream.update(projectId, patch);
    return new Response(null, { status: 204 });
  },
);

/** PATCH /api/projects/:projectId/milestones/:milestoneId — mark a milestone reached or not. */
export const updateMilestone = withBffErrorHandling(
  async (
    request: Request,
    { params }: RouteContext<"/api/projects/[projectId]/milestones/[milestoneId]">,
  ) => {
    const { projectId, milestoneId } = await params;
    const { done } = await parseJsonBody(request, updateMilestoneSchema);
    const project = await projectUpstream.get(projectId);
    if (!project.milestones.some((milestone) => milestone.id === milestoneId)) {
      throw new BffError(404, "NOT_FOUND", "Not found");
    }
    await projectUpstream.update(projectId, {
      milestones: project.milestones.map((milestone) =>
        milestone.id === milestoneId ? { ...milestone, done } : milestone,
      ),
    });
    return new Response(null, { status: 204 });
  },
);
