import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { type Project, ProjectDot } from "@/entities/project";
import { cn } from "@/shared/lib";
import { Panel, PanelHeader, type Tone } from "@/shared/ui";

// Literal classes so Tailwind keeps them.
const toneStroke: Record<Tone, string> = {
  blue: "stroke-blue",
  purple: "stroke-purple",
  pink: "stroke-pink",
  green: "stroke-green",
  orange: "stroke-orange",
  teal: "stroke-teal",
  red: "stroke-red",
  gray: "stroke-gray",
};

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Surface gap between segments, in the same units as the radius. */
const GAP = 2.5;

type Slice = { project: Project; count: number };

type ByProjectPanelProps = {
  slices: readonly Slice[];
  total: number;
  className?: string;
};

/** Where the finished work went: a donut of finished tasks by project. */
export function ByProjectPanel({ slices, total, className }: ByProjectPanelProps) {
  const t = useTranslations("Insights.byProject");
  const format = useFormatter();
  const [activeId, setActiveId] = useState<string | null>(null);
  const percent = (count: number) =>
    format.number(total ? count / total : 0, { style: "percent", maximumFractionDigits: 0 });

  // Each segment starts where the ones before it end.
  const segments = slices.map((slice, index) => ({
    ...slice,
    length: (slice.count / total) * CIRCUMFERENCE,
    offset:
      (slices.slice(0, index).reduce((sum, before) => sum + before.count, 0) / total) *
      CIRCUMFERENCE,
  }));
  const dimmed = (projectId: string) => activeId !== null && activeId !== projectId;

  return (
    <Panel className={cn("@container flex flex-col gap-4", className)}>
      <PanelHeader title={t("title")} description={t("description")} />

      {total === 0 ? (
        <p className="flex flex-1 items-center justify-center text-sm text-fg-muted">
          {t("empty")}
        </p>
      ) : (
        // Donut beside the table when the panel is wide enough, above it otherwise.
        <div className="flex flex-1 flex-col items-center gap-6 @md:flex-row">
          <div className="relative size-40 shrink-0">
            <svg aria-hidden viewBox="0 0 160 160" className="size-full -rotate-90">
              {segments.map(({ project, length, offset: start }) => (
                <circle
                  key={project.id}
                  cx="80"
                  cy="80"
                  r={RADIUS}
                  fill="none"
                  strokeWidth={dimmed(project.id) ? 14 : 18}
                  strokeDasharray={`${Math.max(0.5, length - (segments.length > 1 ? GAP : 0))} ${CIRCUMFERENCE}`}
                  strokeDashoffset={-start}
                  onPointerEnter={() => setActiveId(project.id)}
                  onPointerLeave={() => setActiveId(null)}
                  className={cn(
                    "transition-[opacity,stroke-width]",
                    toneStroke[project.color],
                    dimmed(project.id) && "opacity-30",
                  )}
                />
              ))}
            </svg>
            <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] leading-tight font-bold tracking-tight tabular-nums">
                {total}
              </span>
              <span className="text-xs text-fg-muted">{t("finished")}</span>
            </p>
          </div>

          <table className="w-full min-w-0 text-sm @md:w-auto @md:flex-1">
            <caption className="sr-only">{t("description")}</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">{t("project")}</th>
                <th scope="col">{t("tasks")}</th>
                <th scope="col">{t("share")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {slices.map(({ project, count }) => (
                <tr
                  key={project.id}
                  onPointerEnter={() => setActiveId(project.id)}
                  onPointerLeave={() => setActiveId(null)}
                  className={cn("transition-opacity", dimmed(project.id) && "opacity-45")}
                >
                  <th scope="row" className="py-2 pr-2 text-left font-medium">
                    <span className="flex min-w-0 items-center gap-2">
                      <ProjectDot color={project.color} className="size-2.5 rounded-[3px]" />
                      <span className="truncate">{project.name}</span>
                    </span>
                  </th>
                  <td className="py-2 pl-2 text-right font-semibold tabular-nums">{count}</td>
                  <td className="w-12 py-2 pl-2 text-right text-fg-muted tabular-nums">
                    {percent(count)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
