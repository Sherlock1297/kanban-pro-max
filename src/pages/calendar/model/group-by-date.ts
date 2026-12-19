import type { CalendarEvent } from "@/entities/event";
import type { Milestone, Project } from "@/entities/project";
import { toIsoDate } from "@/shared/lib";

/** Events by their start date in the time zone, each day ordered by start. */
export function groupEventsByDate(events: readonly CalendarEvent[], timeZone: string) {
  const byDate = new Map<string, CalendarEvent[]>();
  for (const event of [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt))) {
    const date = toIsoDate(new Date(event.startsAt), timeZone);
    byDate.set(date, [...(byDate.get(date) ?? []), event]);
  }
  return byDate;
}

export type DatedMilestone = Milestone & { project: Project };

/** Every project's milestones by date. */
export function groupMilestonesByDate(projects: readonly Project[]) {
  const byDate = new Map<string, DatedMilestone[]>();
  for (const project of projects) {
    for (const milestone of project.milestones) {
      byDate.set(milestone.date, [
        ...(byDate.get(milestone.date) ?? []),
        { ...milestone, project },
      ]);
    }
  }
  return byDate;
}
