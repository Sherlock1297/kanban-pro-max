"use client";

import { useQuery } from "@tanstack/react-query";
import { Pause, Play, SkipForward, Square } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useId } from "react";

import {
  FOCUS_DAILY_GOAL_MINUTES,
  focusSessionQueries,
  sumFocusMinutes,
} from "@/entities/focus-session";
import type { Task } from "@/entities/task";
import { cn, useTodayRange } from "@/shared/lib";
import {
  Button,
  NativeSelect,
  Panel,
  PanelHeader,
  ProgressRing,
  SegmentedControl,
} from "@/shared/ui";

import { FOCUS_PRESETS, isPaused, remainingMs, runProgress } from "../model/focus-timer";
import { formatCountdown, useFocusTimer, useRunClock } from "../model/use-focus-timer";

/** "1.1h" */
export function useFormatFocusHours() {
  const t = useTranslations("Focus");
  const format = useFormatter();
  return (minutes: number) =>
    t("hours", { value: format.number(minutes / 60, { maximumFractionDigits: 1 }) });
}

function FocusedToday() {
  const t = useTranslations("Focus");
  const formatHours = useFormatFocusHours();
  const { data: sessions = [] } = useQuery(focusSessionQueries.range(useTodayRange()));
  const minutes = sumFocusMinutes(sessions);

  return (
    <div className="mt-auto flex flex-col gap-2.5 rounded-tile bg-inset px-3.5 py-3">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="text-fg-muted">{t("focusedToday")}</span>
        <span className="font-semibold tabular-nums">
          {t("focusedSummary", { hours: formatHours(minutes), sessions: sessions.length })}
        </span>
      </div>
      <div
        role="meter"
        aria-label={t("focusedToday")}
        aria-valuemin={0}
        aria-valuemax={FOCUS_DAILY_GOAL_MINUTES}
        aria-valuenow={Math.min(minutes, FOCUS_DAILY_GOAL_MINUTES)}
        aria-valuetext={t("goalProgress", {
          hours: formatHours(minutes),
          goal: formatHours(FOCUS_DAILY_GOAL_MINUTES),
        })}
        className="h-1.5 overflow-hidden rounded-full bg-inset-strong"
      >
        <div
          className="h-full rounded-full bg-orange transition-[width]"
          style={{ width: `${Math.min(1, minutes / FOCUS_DAILY_GOAL_MINUTES) * 100}%` }}
        />
      </div>
    </div>
  );
}

type FocusTimerCardProps = {
  /** Tasks offered in "Focus on". */
  tasks: readonly Pick<Task, "id" | "title">[];
  className?: string;
};

/** Home panel: choose a length and a task, start, pause and stop; shows today's focus time. */
export function FocusTimerCard({ tasks, className }: FocusTimerCardProps) {
  const t = useTranslations("Focus");
  const selectId = useId();
  const timer = useFocusTimer();
  const { run } = timer;
  const now = useRunClock(run);

  const paused = run !== null && isPaused(run);
  const isBreak = run?.phase === "break";
  const selectedTaskId = run ? run.taskId : timer.taskId;
  // A task chosen earlier may be done or deleted by now.
  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? null;
  const missingRunTask =
    run?.taskId && !selectedTask ? { id: run.taskId, title: run.taskTitle ?? run.taskId } : null;

  const status = !run ? t("ready") : isBreak ? t("break") : paused ? t("paused") : t("focusing");

  return (
    <Panel className={cn("flex flex-col gap-5", className)}>
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          <SegmentedControl
            size="sm"
            aria-label={t("length")}
            value={String(timer.preset)}
            disabled={run !== null}
            onValueChange={(value) => timer.setPreset(Number(value))}
            // A length chosen in Settings joins the presets.
            options={[...new Set([...FOCUS_PRESETS, timer.preset])]
              .sort((a, b) => a - b)
              .map((minutes) => ({
                value: String(minutes),
                label: t("preset", { minutes }),
              }))}
          />
        }
      />

      <div className="flex items-center gap-6">
        <ProgressRing
          value={run ? runProgress(run, now) : 0}
          size={116}
          thickness={7}
          indicatorClassName={isBreak ? "text-green" : "text-accent"}
        >
          <span className="flex flex-col items-center">
            <span className="text-[28px] leading-none font-bold tracking-tight tabular-nums">
              {formatCountdown(run ? remainingMs(run, now) : timer.preset * 60_000)}
            </span>
            <span className="mt-1 text-xs font-medium text-fg-muted">{status}</span>
          </span>
        </ProgressRing>

        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <label htmlFor={selectId} className="text-[13px] font-medium text-fg-muted">
            {t("focusOn")}
          </label>
          <NativeSelect
            id={selectId}
            className="h-11 text-[15px]"
            value={selectedTaskId ?? ""}
            disabled={run !== null}
            onChange={(event) => timer.setTaskId(event.target.value || null)}
          >
            <option value="">{t("noTask")}</option>
            {missingRunTask && <option value={missingRunTask.id}>{missingRunTask.title}</option>}
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </NativeSelect>

          {!run ? (
            <Button variant="primary" size="lg" onClick={() => timer.start({ task: selectedTask })}>
              <Play aria-hidden className="fill-current" />
              {t("start")}
            </Button>
          ) : isBreak ? (
            <Button size="lg" onClick={timer.stop}>
              <SkipForward aria-hidden />
              {t("skipBreak")}
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={paused ? timer.resume : timer.pause}
              >
                {paused ? (
                  <Play aria-hidden className="fill-current" />
                ) : (
                  <Pause aria-hidden className="fill-current" />
                )}
                {paused ? t("resume") : t("pause")}
              </Button>
              <Button size="lg" onClick={timer.stop}>
                <Square aria-hidden className="fill-current" />
                {t("stop")}
              </Button>
            </div>
          )}
        </div>
      </div>

      <FocusedToday />
    </Panel>
  );
}
