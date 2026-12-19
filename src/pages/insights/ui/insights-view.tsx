"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useFormatter, useTimeZone, useTranslations } from "next-intl";
import { type ReactNode, useMemo } from "react";

import { TaskDrawer } from "@/widgets/task-drawer";
import { focusSessionQueries } from "@/entities/focus-session";
import { type Project, projectQueries } from "@/entities/project";
import { taskQueries } from "@/entities/task";
import { userQueries } from "@/entities/user";
import { cn, downloadTextFile, useById, useToday, useUrlState } from "@/shared/lib";
import { Button, PageHeader, SegmentedControl, StatTile } from "@/shared/ui";

import {
  INSIGHT_RANGES,
  type Insights,
  getInsights,
  insightsFetchRange,
  insightsToCsv,
  parseInsightRange,
} from "../model/insights";
import { ByProjectPanel } from "./by-project-panel";
import { FocusPanel } from "./focus-panel";
import { OnTimePanel } from "./on-time-panel";
import { ThroughputPanel } from "./throughput-panel";
import { WorkloadPanel } from "./workload-panel";

function Delta({ good, children }: { good: boolean; children: ReactNode }) {
  return (
    <span
      className={cn("ml-1.5 text-[13px] font-semibold", good ? "text-green-ink" : "text-red-ink")}
    >
      {children}
    </span>
  );
}

function StatTiles({ insights }: { insights: Insights }) {
  const t = useTranslations("Insights.stats");
  const format = useFormatter();
  const { current, deltas } = insights;
  const percentChange = (value: number) =>
    format.number(value, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 0 });
  const signed = (value: number) =>
    format.number(value, { signDisplay: "exceptZero", maximumFractionDigits: 1 });
  const unit = (text: string) => (
    <span className="text-base font-medium text-fg-muted">{text}</span>
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex-1">
      <StatTile
        label={t("completed")}
        value={
          <>
            {current.completed}
            {deltas.completed !== null && (
              <Delta good={deltas.completed >= 0}>{percentChange(deltas.completed)}</Delta>
            )}
          </>
        }
      />
      <StatTile
        label={t("onTimeRate")}
        value={
          <>
            {current.onTimeRate === null
              ? "—"
              : format.number(current.onTimeRate, { style: "percent", maximumFractionDigits: 0 })}
            {deltas.onTimeRate !== null && (
              <Delta good={deltas.onTimeRate >= 0}>
                {t("points", { value: signed(Math.round(deltas.onTimeRate * 100)) })}
              </Delta>
            )}
          </>
        }
      />
      <StatTile
        label={t("focusHours")}
        value={
          <>
            {format.number(Math.round(current.focusHours))}
            {unit(t("hoursUnit"))}
            {deltas.focusHours !== null && (
              <Delta good={deltas.focusHours >= 0}>{percentChange(deltas.focusHours)}</Delta>
            )}
          </>
        }
      />
      <StatTile
        label={t("cycleTime")}
        value={
          <>
            {current.cycleDays === null
              ? "—"
              : t("days", {
                  value: format.number(current.cycleDays, { maximumFractionDigits: 1 }),
                })}
            {/* A longer cycle is worse. */}
            {deltas.cycleDays !== null && (
              <Delta good={deltas.cycleDays <= 0}>
                {t("days", { value: signed(deltas.cycleDays) })}
              </Delta>
            )}
          </>
        }
      />
    </div>
  );
}

export function InsightsView() {
  const t = useTranslations("Insights");
  const timeZone = useTimeZone() ?? "UTC";
  const today = useToday();
  const [searchParams, setSearchParams] = useUrlState();
  const range = parseInsightRange(searchParams.get("range"));
  const days = Number(range);

  const { data: tasks = [] } = useQuery(taskQueries.list());
  const { data: users = [] } = useQuery(userQueries.list());
  const { data: projects } = useQuery(projectQueries.list());
  const projectsById = useById(projects);
  const { data: sessions = [] } = useQuery({
    ...focusSessionQueries.range(insightsFetchRange(today, days, timeZone)),
    placeholderData: keepPreviousData,
  });

  const insights = useMemo(
    () => getInsights({ tasks, sessions, users, today, days, timeZone }),
    [tasks, sessions, users, today, days, timeZone],
  );
  const slices = insights.byProject.flatMap(({ projectId, count }) => {
    const project: Project | undefined = projectsById.get(projectId);
    return project ? [{ project, count }] : [];
  });

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle", { days })} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <StatTiles insights={insights} />
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <SegmentedControl
            aria-label={t("range")}
            value={range}
            onValueChange={(next) => setSearchParams({ range: next === "30" ? null : next })}
            options={INSIGHT_RANGES.map((value) => ({
              value,
              label: t("rangeOption", { days: value }),
            }))}
          />
          <Button
            size="lg"
            onClick={() =>
              downloadTextFile(`insights-${insights.days}d-${today}.csv`, insightsToCsv(insights))
            }
          >
            <Download aria-hidden />
            {t("exportCsv")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ThroughputPanel
          points={insights.throughput}
          total={insights.current.completed}
          change={insights.deltas.completed}
          days={days}
        />
        <ByProjectPanel slices={slices} total={insights.current.completed} />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <div className="flex flex-col gap-5">
          <FocusPanel days={insights.focus} totalHours={insights.current.focusHours} />
          <OnTimePanel
            onTime={insights.current.onTime}
            late={insights.current.completed - insights.current.onTime}
            days={days}
            slowestOpen={insights.slowestOpen}
          />
        </div>
        <WorkloadPanel rows={insights.workload} />
      </div>

      <TaskDrawer />
    </>
  );
}
