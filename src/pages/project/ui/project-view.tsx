"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, ChevronLeft } from "lucide-react";
import { useFormatter, useTimeZone, useTranslations } from "next-intl";
import { useMemo } from "react";

import { EventDrawer } from "@/widgets/event-drawer";
import { TaskDrawer } from "@/widgets/task-drawer";
import { useCreateEvent } from "@/features/event-create";
import { PinProjectButton } from "@/features/project-edit";
import { eventQueries } from "@/entities/event";
import { ProjectIconTile, daysLeft, getProjectProgress, projectQueries } from "@/entities/project";
import { taskQueries } from "@/entities/task";
import { userQueries } from "@/entities/user";
import { Link } from "@/shared/i18n";
import { useById, useToday } from "@/shared/lib";
import { Button, PageHeader, StatTile } from "@/shared/ui";

import { getBurnUp, getRecentActivity } from "../model/project-detail";
import { useComingUpRange } from "../model/use-coming-up-range";
import { BurnUpPanel } from "./burn-up-panel";
import { ComingUpPanel } from "./coming-up-panel";
import { MilestonesPanel } from "./milestones-panel";
import { OverviewPanel } from "./overview-panel";
import { ProjectTasksPanel } from "./project-tasks-panel";

export function ProjectView({ projectId }: { projectId: string }) {
  const t = useTranslations("ProjectPage");
  const format = useFormatter();
  const today = useToday();
  const timeZone = useTimeZone() ?? "UTC";
  const range = useComingUpRange();
  const { openCreateEvent } = useCreateEvent();

  const { data: projects = [] } = useQuery(projectQueries.list());
  const { data: allTasks = [] } = useQuery(taskQueries.list());
  const usersById = useById(useQuery(userQueries.list()).data);
  const { data: events = [] } = useQuery(eventQueries.range({ ...range, projectId }));

  const project = projects.find((item) => item.id === projectId);
  const tasks = useMemo(
    () => allTasks.filter((task) => task.projectId === projectId),
    [allTasks, projectId],
  );
  const burnUp = useMemo(
    () => (project ? getBurnUp(project, tasks, today, timeZone) : []),
    [project, tasks, today, timeZone],
  );
  const activity = useMemo(() => getRecentActivity(tasks), [tasks]);

  // The project was deleted while the page was open.
  if (!project) return <PageHeader title={t("missing")} />;

  const progress = getProjectProgress(tasks)(project.id);
  const members = project.memberIds.flatMap((id) => usersById.get(id) ?? []);

  return (
    <>
      <PageHeader
        leading={
          <div className="flex shrink-0 items-center gap-4 sm:pt-2">
            <Button asChild size="icon">
              <Link href="/projects" aria-label={t("back")}>
                <ChevronLeft aria-hidden />
              </Link>
            </Button>
            <ProjectIconTile project={project} size="lg" className="hidden sm:inline-flex" />
          </div>
        }
        title={project.name}
        subtitle={project.description}
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex-1">
          <StatTile
            label={t("stats.progress")}
            value={format.number(progress.ratio, { style: "percent", maximumFractionDigits: 0 })}
          />
          <StatTile label={t("stats.open")} value={progress.open} />
          <StatTile label={t("stats.done")} value={progress.done} />
          <StatTile label={t("stats.daysLeft")} value={daysLeft(project, today)} />
        </div>
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <PinProjectButton project={project} variant="labeled" />
          <Button size="lg" onClick={() => openCreateEvent({ projectId: project.id })}>
            <CalendarPlus aria-hidden />
            {t("newEvent")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-5">
          <OverviewPanel project={project} members={members} />
          <MilestonesPanel project={project} />
          <ComingUpPanel project={project} events={events} activity={activity} />
        </div>
        <div className="flex flex-col gap-5">
          <BurnUpPanel project={project} points={burnUp} />
          <ProjectTasksPanel projectId={project.id} tasks={tasks} />
        </div>
      </div>

      <TaskDrawer />
      <EventDrawer events={events} />
    </>
  );
}
