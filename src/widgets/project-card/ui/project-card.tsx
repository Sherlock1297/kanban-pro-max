"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { PinProjectButton } from "@/features/project-edit";
import {
  type Project,
  type ProjectColor,
  type ProjectProgress,
  ProjectIconTile,
  ProjectStatusChip,
  nextMilestone,
} from "@/entities/project";
import { UserAvatarStack, userQueries } from "@/entities/user";
import { Link } from "@/shared/i18n";
import { cn, useById, useFormatIsoDate, useToday } from "@/shared/lib";
import { ProgressRing, toneText } from "@/shared/ui";

// A soft wash of the project color in the card's corner (literal classes for Tailwind).
const wash: Record<ProjectColor, string> = {
  blue: "from-blue/12",
  purple: "from-purple/12",
  pink: "from-pink/12",
  green: "from-green/12",
  orange: "from-orange/12",
  teal: "from-teal/12",
};

function Milestone({ project, progress }: { project: Project; progress: ProjectProgress }) {
  const t = useTranslations("Projects.card");
  const format = useFormatter();
  const today = useToday();
  const { formatDate, formatFromToday } = useFormatIsoDate();
  const next = nextMilestone(project);
  const percent = format.number(progress.ratio, { style: "percent", maximumFractionDigits: 0 });

  let label: string;
  let title: string;
  let detail: string;
  if (project.status === "shipped") {
    label = t("shipped");
    title = next ? next.title : t("allMilestonesMet");
    detail = formatDate(project.dueDate);
  } else if (next) {
    label = t("nextMilestone");
    title = next.title;
    detail = `${formatDate(next.date)} · ${formatFromToday(next.date, today)}`;
  } else {
    label = t("nextMilestone");
    title = t("noMilestones");
    detail = t("due", { date: formatDate(project.dueDate) });
  }

  return (
    <div className="flex items-center gap-4 rounded-tile bg-inset p-3.5">
      <ProgressRing
        value={progress.ratio}
        size={60}
        thickness={5}
        indicatorClassName={toneText[project.color]}
      >
        <span className="text-[13px] font-bold tracking-tight tabular-nums">{percent}</span>
      </ProgressRing>
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-fg-muted">{label}</span>
        <span className="truncate text-[15px] font-semibold">{title}</span>
        <span className="text-[13px] text-fg-muted">{detail}</span>
      </div>
    </div>
  );
}

/** A project in the Projects grid: status, next milestone, people and task progress. */
export function ProjectCard({
  project,
  progress,
}: {
  project: Project;
  progress: ProjectProgress;
}) {
  const t = useTranslations("Projects.card");
  const { formatDate } = useFormatIsoDate();
  const usersById = useById(useQuery(userQueries.list()).data);
  const members = project.memberIds.flatMap((id) => usersById.get(id) ?? []);

  return (
    <article className="glass relative isolate flex flex-col gap-4 overflow-hidden rounded-panel p-5">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 bg-linear-to-br to-transparent to-45%",
          wash[project.color],
        )}
      />
      <header className="flex items-start gap-3.5">
        <ProjectIconTile project={project} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <h2 className="text-[19px] leading-tight font-semibold tracking-tight">
            {/* The whole card links to the project; the star sits above the link. */}
            <Link
              href={`/projects/${encodeURIComponent(project.id)}`}
              className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
            >
              {project.name}
            </Link>
          </h2>
          <ProjectStatusChip status={project.status} />
        </div>
        <PinProjectButton project={project} className="relative z-10 -mt-1 -mr-1" />
      </header>

      <p className="line-clamp-2 min-h-[2lh] text-[15px] text-fg-muted">{project.description}</p>

      <Milestone project={project} progress={progress} />

      <footer className="flex items-center gap-3 text-[13px] font-medium text-fg-muted">
        <UserAvatarStack users={members} />
        <span className="tabular-nums">
          {t("tasks", { done: progress.done, total: progress.total })}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <Calendar className="size-3.5" aria-hidden />
          <time dateTime={project.dueDate}>{formatDate(project.dueDate)}</time>
        </span>
      </footer>
    </article>
  );
}
