"use client";

import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { type PointerEvent, useId, useState } from "react";

import type { Project } from "@/entities/project";
import { Link } from "@/shared/i18n";
import { cn, useFormatIsoDate } from "@/shared/lib";
import { Button, Panel, PanelHeader, toneText } from "@/shared/ui";

import { type BurnUpPoint, niceMax } from "../model/project-detail";

const MAX_X_LABELS = 8;
const NARROW_X_LABELS = 3;

/** Evenly spaced point indexes for the date axis, first and last included. */
function spreadIndexes(length: number, max: number) {
  const count = Math.min(length, max);
  if (count < 2) return [0];
  return Array.from({ length: count }, (_, k) => Math.round((k * (length - 1)) / (count - 1)));
}

/** X labels: MAX_X_LABELS from sm up, fewer on phones; each with the classes that show it. */
function xLabelIndexes(length: number) {
  const wide = new Set(spreadIndexes(length, MAX_X_LABELS));
  const narrow = new Set(spreadIndexes(length, NARROW_X_LABELS));
  return [...new Set([...wide, ...narrow])]
    .sort((a, b) => a - b)
    .map((index) => ({
      index,
      className: !narrow.has(index) ? "hidden sm:block" : !wide.has(index) ? "sm:hidden" : "",
    }));
}

function Legend({ project }: { project: Project }) {
  const t = useTranslations("ProjectPage.burnUp");
  return (
    <ul className="flex items-center gap-4 text-[13px] font-medium text-fg-muted">
      <li className="flex items-center gap-1.5">
        <span
          aria-hidden
          className={cn("h-0.5 w-4 rounded-full bg-current", toneText[project.color])}
        />
        {t("done")}
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="w-4 border-t-2 border-dashed border-fg-muted" />
        {t("total")}
      </li>
    </ul>
  );
}

function Chart({ project, points }: { project: Project; points: BurnUpPoint[] }) {
  const t = useTranslations("ProjectPage.burnUp");
  const { formatDate } = useFormatIsoDate();
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);

  const max = niceMax(Math.max(...points.map((point) => point.total)));
  const x = (index: number) => (index / (points.length - 1)) * 100;
  const y = (value: number) => 100 - (value / max) * 100;
  const line = (key: "done" | "total") =>
    points.map((point, index) => `${index ? "L" : "M"}${x(index)} ${y(point[key])}`).join(" ");
  const doneLine = line("done");

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setActive(Math.round(share * (points.length - 1)));
  };

  const activePoint = active === null ? null : points[active];
  const last = points[points.length - 1];

  return (
    <figure className="mt-2">
      <figcaption className="sr-only">
        {t("summary", {
          done: last.done,
          total: last.total,
          from: formatDate(points[0].date),
          to: formatDate(last.date),
        })}
      </figcaption>
      <div aria-hidden className="relative mr-1 mb-7 ml-16 h-60">
        {/* Y axis: recessive gridlines with labels in the gutter. */}
        {[max, max / 2, 0].map((value) => (
          <div
            key={value}
            className="absolute inset-x-0 border-t border-dashed border-line"
            style={{ top: `${y(value)}%` }}
          >
            <span className="absolute right-full mr-2 -translate-y-1/2 text-xs whitespace-nowrap text-fg-muted tabular-nums">
              {t("tasks", { count: value })}
            </span>
          </div>
        ))}

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={cn("absolute inset-0 size-full overflow-visible", toneText[project.color])}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={0.28} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <path d={`${doneLine} L100 100 L0 100 Z`} fill={`url(#${gradientId})`} />
          <path
            d={line("total")}
            fill="none"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-fg-muted"
          />
          <path
            d={doneLine}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* X axis labels. */}
        {xLabelIndexes(points.length).map(({ index, className }) => (
          <span
            key={index}
            className={cn(
              "absolute top-full mt-2 text-xs whitespace-nowrap text-fg-muted",
              className,
              index === 0
                ? ""
                : index === points.length - 1
                  ? "-translate-x-full"
                  : "-translate-x-1/2",
            )}
            style={{ left: `${x(index)}%` }}
          >
            {formatDate(points[index].date)}
          </span>
        ))}

        {/* Hover layer: a crosshair with both values for the nearest day. */}
        {activePoint && active !== null && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 border-l border-fg-subtle"
              style={{ left: `${x(active)}%` }}
            />
            {(["total", "done"] as const).map((key) => (
              <span
                key={key}
                className={cn(
                  "pointer-events-none absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-surface-strong",
                  key === "done" ? cn("bg-current", toneText[project.color]) : "bg-fg-muted",
                )}
                style={{ left: `${x(active)}%`, top: `${y(activePoint[key])}%` }}
              />
            ))}
            <div
              className={cn(
                "pointer-events-none absolute top-0 z-10 flex flex-col gap-0.5 rounded-lg bg-surface-strong px-3 py-2 text-[13px] whitespace-nowrap shadow-pop",
                active > (points.length - 1) / 2
                  ? "-translate-x-[calc(100%+12px)]"
                  : "translate-x-3",
              )}
              style={{ left: `${x(active)}%` }}
            >
              <span className="font-semibold">{formatDate(activePoint.date)}</span>
              <span className="flex items-center gap-1.5 text-fg-muted">
                <span
                  className={cn("h-0.5 w-3 rounded-full bg-current", toneText[project.color])}
                />
                {t("done")}
                <span className="ml-auto pl-3 font-semibold text-fg tabular-nums">
                  {activePoint.done}
                </span>
              </span>
              <span className="flex items-center gap-1.5 text-fg-muted">
                <span className="w-3 border-t-2 border-dashed border-fg-muted" />
                {t("total")}
                <span className="ml-auto pl-3 font-semibold text-fg tabular-nums">
                  {activePoint.total}
                </span>
              </span>
            </div>
          </>
        )}
        <div
          className="absolute inset-0"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
        />
      </div>
    </figure>
  );
}

/** Tasks done against all tasks, day by day over the project's life. */
export function BurnUpPanel({ project, points }: { project: Project; points: BurnUpPoint[] }) {
  const t = useTranslations("ProjectPage.burnUp");
  const { formatDate } = useFormatIsoDate();

  return (
    <Panel className="flex flex-col gap-3">
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button asChild variant="ghost" size="icon-sm">
            <Link
              href={`/tasks?project=${encodeURIComponent(project.id)}`}
              aria-label={t("openTasks", { name: project.name })}
            >
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
        }
      />
      <Legend project={project} />
      {points.length > 1 ? (
        <Chart project={project} points={points} />
      ) : (
        <p className="flex h-60 items-center justify-center text-sm text-fg-muted">
          {t("notStarted", { date: formatDate(project.startDate) })}
        </p>
      )}
    </Panel>
  );
}
