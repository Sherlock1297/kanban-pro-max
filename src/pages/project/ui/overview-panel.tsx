"use client";

import { useTranslations } from "next-intl";

import { type Project, ProjectStatusChip, sortMilestones, timeElapsed } from "@/entities/project";
import { type User, UserAvatar } from "@/entities/user";
import { cn, daysBetween, useFormatIsoDate, useToday } from "@/shared/lib";
import { CountBadge, InfoTile, Panel, PanelHeader, toneText } from "@/shared/ui";

// Literal classes for Tailwind: the elapsed part of the timeline in the project color.
const timelineFill: Record<Project["color"], string> = {
  blue: "from-blue/35 to-blue",
  purple: "from-purple/35 to-purple",
  pink: "from-pink/35 to-pink",
  green: "from-green/35 to-green",
  orange: "from-orange/35 to-orange",
  teal: "from-teal/35 to-teal",
};

/** Started → Due with today's position and the milestones on it. */
function Timeline({ project }: { project: Project }) {
  const t = useTranslations("ProjectPage.overview");
  const today = useToday();
  const { formatDate } = useFormatIsoDate();
  const length = Math.max(1, daysBetween(project.startDate, project.dueDate));
  const position = (date: string) =>
    Math.min(100, Math.max(0, (daysBetween(project.startDate, date) / length) * 100));
  const elapsed = timeElapsed(project, today) * 100;
  const showToday = today >= project.startDate && today <= project.dueDate;

  return (
    <div className="flex flex-col gap-2">
      <div className={cn("relative mx-2 h-2", showToday ? "mt-9" : "mt-3")}>
        <div className="absolute inset-0 rounded-full bg-inset-strong" />
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full bg-linear-to-r",
            timelineFill[project.color],
          )}
          style={{ width: `${elapsed}%` }}
        />
        {sortMilestones(project.milestones).map((milestone) => (
          <span
            key={milestone.id}
            title={`${milestone.title} · ${formatDate(milestone.date)}`}
            className={cn(
              "absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-current",
              toneText[project.color],
              milestone.done ? "bg-current" : "bg-surface-strong",
            )}
            style={{ left: `${position(milestone.date)}%` }}
          />
        ))}
        {showToday && (
          <div
            className="absolute -top-1.5 -bottom-1.5 w-0.5 -translate-x-1/2 rounded-full bg-fg"
            style={{ left: `${position(today)}%` }}
          >
            {/* Centered over the marker, but kept inside the bar near either end. */}
            <span
              className={cn(
                "absolute bottom-full mb-1.5 rounded-full bg-fg px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-canvas",
                position(today) < 10
                  ? "-left-2"
                  : position(today) > 90
                    ? "-right-2"
                    : "left-1/2 -translate-x-1/2",
              )}
            >
              {t("today")}
            </span>
          </div>
        )}
      </div>
      <dl className="flex justify-between text-sm">
        <div>
          <dt className="text-xs text-fg-muted">{t("started")}</dt>
          <dd className="font-semibold">
            <time dateTime={project.startDate}>{formatDate(project.startDate)}</time>
          </dd>
        </div>
        <div className="text-right">
          <dt className="text-xs text-fg-muted">{t("due")}</dt>
          <dd className="font-semibold">
            <time dateTime={project.dueDate}>{formatDate(project.dueDate)}</time>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function People({ project, members }: { project: Project; members: User[] }) {
  const t = useTranslations("ProjectPage.overview");
  const tStatus = useTranslations("User.status");

  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold">
        {t("people")}
        <CountBadge>{members.length}</CountBadge>
      </h3>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
        {members.map((user) => (
          <li key={user.id} className="flex min-w-0 items-center gap-3">
            <UserAvatar user={user} showStatus />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[15px] font-semibold">{user.name}</span>
              <span className="truncate text-[13px] text-fg-muted">
                {user.id === project.leadId
                  ? t("leadStatus", { status: tStatus(user.status) })
                  : tStatus(user.status)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OverviewPanel({ project, members }: { project: Project; members: User[] }) {
  const t = useTranslations("ProjectPage.overview");
  const lead = members.find((user) => user.id === project.leadId);

  return (
    <Panel className="flex flex-col gap-4">
      <PanelHeader title={t("title")} />
      <dl className="grid grid-cols-2 gap-3">
        <InfoTile label={t("lead")}>
          {lead ? (
            <span className="flex items-center gap-2">
              <UserAvatar user={lead} size="sm" />
              <span className="truncate font-semibold text-accent">{lead.name}</span>
            </span>
          ) : (
            "—"
          )}
        </InfoTile>
        <InfoTile label={t("status")}>
          <ProjectStatusChip status={project.status} />
        </InfoTile>
      </dl>
      <Timeline project={project} />
      <People project={project} members={members} />
    </Panel>
  );
}
