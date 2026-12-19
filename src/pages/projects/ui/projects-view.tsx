"use client";

import { useQuery } from "@tanstack/react-query";
import { FolderOpen, Plus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";

import { ProjectCard } from "@/widgets/project-card";
import { useCreateProject } from "@/features/project-create";
import {
  type Project,
  getProjectProgress,
  getProjectsSummary,
  isProjectActive,
  projectQueries,
} from "@/entities/project";
import { taskQueries } from "@/entities/task";
import { useToday, useUrlState } from "@/shared/lib";
import { Button, PageHeader, SegmentedControl, StatTile } from "@/shared/ui";

const PROJECT_FILTERS = ["all", "active", "planning", "shipped"] as const;
type ProjectFilter = (typeof PROJECT_FILTERS)[number];

const isProjectFilter = (value: string | null): value is ProjectFilter =>
  PROJECT_FILTERS.some((filter) => filter === value);

const matchesFilter: Record<ProjectFilter, (project: Project) => boolean> = {
  all: () => true,
  active: isProjectActive,
  planning: (project) => project.status === "planning",
  shipped: (project) => project.status === "shipped",
};

export function ProjectsView() {
  const t = useTranslations("Projects");
  const tNav = useTranslations("Nav");
  const format = useFormatter();
  const today = useToday();
  const [searchParams, setSearchParams] = useUrlState();
  const { openCreateProject } = useCreateProject();

  // `/projects` shows every project; other filters live in `?status=`.
  const statusParam = searchParams.get("status");
  const filter: ProjectFilter = isProjectFilter(statusParam) ? statusParam : "all";

  const { data: projects = [] } = useQuery(projectQueries.list());
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const progressOf = useMemo(() => getProjectProgress(tasks), [tasks]);
  const summary = useMemo(
    () => getProjectsSummary(projects, progressOf, today),
    [projects, progressOf, today],
  );
  const visible = projects.filter(matchesFilter[filter]);

  return (
    <>
      <PageHeader
        title={tNav("projects")}
        subtitle={t("subtitle", { inFlight: summary.inFlight, shipped: summary.shipped })}
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex-1">
          <StatTile label={t("stats.active")} value={summary.active} />
          <StatTile label={t("stats.shipped")} value={summary.shipped} />
          <StatTile
            label={t("stats.onTrack")}
            value={
              summary.onTrack === null
                ? "—"
                : format.number(summary.onTrack, { style: "percent", maximumFractionDigits: 0 })
            }
          />
          <StatTile label={t("stats.dueThisMonth")} value={summary.dueThisMonth} />
        </div>
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <SegmentedControl
            aria-label={t("filter.label")}
            value={filter}
            onValueChange={(next) => setSearchParams({ status: next === "all" ? null : next })}
            options={PROJECT_FILTERS.map((value) => ({ value, label: t(`filter.${value}`) }))}
          />
          <Button variant="primary" size="lg" onClick={openCreateProject}>
            <Plus aria-hidden />
            {t("newProject")}
          </Button>
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((project) => (
            <li key={project.id} className="flex flex-col *:flex-1">
              <ProjectCard project={project} progress={progressOf(project.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="glass flex flex-col items-center gap-2 rounded-panel py-16 text-fg-muted">
          <FolderOpen aria-hidden className="size-8" />
          <p className="text-[15px]">{t("empty")}</p>
        </div>
      )}
    </>
  );
}
