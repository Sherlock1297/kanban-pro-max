"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Plus, Video } from "lucide-react";
import { useFormatter, useNow, useTimeZone, useTranslations } from "next-intl";
import { useMemo } from "react";

import { EventDrawer } from "@/widgets/event-drawer";
import { TaskDrawer } from "@/widgets/task-drawer";
import { FocusTimerCard, useFormatFocusHours } from "@/features/focus-timer";
import { useCreateTask } from "@/features/task-create";
import { eventQueries, useFormatEvent, useOpenEvent } from "@/entities/event";
import {
  FOCUS_DAILY_GOAL_MINUTES,
  focusSessionQueries,
  sumFocusMinutes,
} from "@/entities/focus-session";
import { taskQueries } from "@/entities/task";
import { firstName, userQueries } from "@/entities/user";
import { capitalize, useToday, useTodayRange } from "@/shared/lib";
import { Button, PageHeader, StatTile } from "@/shared/ui";

import { getCompletionTrend, getDaySchedule, getMyDay } from "../model/home-summary";
import { LastWeekPanel } from "./last-week-panel";
import { MyTasksPanel } from "./my-tasks-panel";
import { TodayRings } from "./today-rings";
import { UpNextPanel } from "./up-next-panel";

type DayPeriod = "morning" | "afternoon" | "evening";

function dayPeriod(now: Date, timeZone: string): DayPeriod {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone }).format(now),
  );
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

/** "пятница, 18 декабря" starts the subtitle, so it starts with a capital letter. */

function Fraction({ value, of }: { value: number; of: number }) {
  return (
    <>
      {value}
      <span className="text-base font-medium text-fg-muted"> / {of}</span>
    </>
  );
}

export function HomeView() {
  const t = useTranslations("Home");
  const format = useFormatter();
  const timeZone = useTimeZone() ?? "UTC";
  const now = useNow({ updateInterval: 30_000 });
  const today = useToday();
  const range = useTodayRange();
  const { openCreateTask } = useCreateTask();
  const { openEvent } = useOpenEvent();
  const { startTime } = useFormatEvent();
  const formatHours = useFormatFocusHours();

  const { data: me } = useQuery(userQueries.me());
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const { data: events = [] } = useQuery(eventQueries.range(range));
  const { data: sessions = [] } = useQuery(focusSessionQueries.range(range));

  const myDay = useMemo(
    () => (me ? getMyDay(tasks, me.id, today, timeZone) : null),
    [me, tasks, today, timeZone],
  );
  const schedule = getDaySchedule(events, now.getTime());
  const trend = useMemo(() => getCompletionTrend(tasks, today, timeZone), [tasks, today, timeZone]);
  const focusMinutes = sumFocusMinutes(sessions);
  const { next } = schedule;

  const dueTasks = myDay?.due ?? [];
  const doneToday = myDay?.doneToday ?? 0;
  const tasksToday = dueTasks.length + doneToday;

  return (
    <>
      <PageHeader
        title={t("greeting", {
          period: dayPeriod(now, timeZone),
          name: me ? firstName(me) : "",
        })}
        subtitle={t("subtitle", {
          date: capitalize(
            format.dateTime(now, { weekday: "long", month: "long", day: "numeric" }),
          ),
          meetings: schedule.meetings,
          tasks: dueTasks.length,
        })}
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <div className="grid grid-cols-3 gap-3 xl:flex-1">
          <StatTile
            label={t("stats.doneToday")}
            value={<Fraction value={doneToday} of={tasksToday} />}
          />
          <StatTile label={t("stats.focusToday")} value={formatHours(focusMinutes)} />
          <StatTile label={t("stats.overdue")} value={myDay?.overdue ?? 0} />
        </div>
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <Button size="lg" onClick={() => openCreateTask()}>
            <Plus aria-hidden />
            {t("newTask")}
          </Button>
          {next && (
            <Button variant="primary" size="lg" onClick={() => openEvent(next.id)}>
              {next.url ? <Video aria-hidden /> : <CalendarClock aria-hidden />}
              {t("next", { time: startTime(next) })}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <TodayRings
          className="min-h-[370px]"
          tasks={{ done: doneToday, total: tasksToday }}
          focus={{
            value: formatHours(focusMinutes),
            goal: formatHours(FOCUS_DAILY_GOAL_MINUTES),
            progress: focusMinutes / FOCUS_DAILY_GOAL_MINUTES,
          }}
          meetings={{ done: schedule.meetingsDone, total: schedule.meetings }}
        />
        <UpNextPanel current={schedule.current} later={schedule.later} now={now.getTime()} />
        <FocusTimerCard tasks={dueTasks} className="md:col-span-2 xl:col-span-1" />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <MyTasksPanel tasks={dueTasks} />
        <LastWeekPanel
          className="self-stretch"
          days={trend.days}
          total={trend.total}
          change={trend.change}
        />
      </div>

      <TaskDrawer />
      <EventDrawer events={events} />
    </>
  );
}
