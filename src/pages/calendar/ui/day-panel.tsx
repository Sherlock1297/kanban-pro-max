"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useFormatter, useNow, useTranslations } from "next-intl";
import { Fragment } from "react";

import { useCreateEvent } from "@/features/event-create";
import { TaskDoneToggle } from "@/features/task-edit";
import {
  type CalendarEvent,
  EventKindChip,
  EventPlace,
  eventStart,
  eventTone,
  useFormatDuration,
  useFormatEvent,
  useOpenEvent,
} from "@/entities/event";
import type { Project } from "@/entities/project";
import { type Task, isTaskOpen, useOpenTask } from "@/entities/task";
import { UserAvatarStack, userQueries } from "@/entities/user";
import { capitalize, cn, isoDateToUtc, useById } from "@/shared/lib";
import { Button, CountBadge, Panel, PanelHeader, toneDot } from "@/shared/ui";

type DayPanelProps = {
  day: string;
  today: string;
  events: CalendarEvent[];
  tasks: Task[];
  projectsById: Map<string, Project>;
};

function NowLine({ now }: { now: Date }) {
  const format = useFormatter();
  return (
    <li className="flex items-center gap-2 py-1" aria-hidden>
      <span className="w-[4.5rem] shrink-0 text-xs font-semibold text-red">
        {format.dateTime(now, { hour: "numeric", minute: "2-digit" })}
      </span>
      <span className="size-2 rounded-full bg-red" />
      <span className="h-0.5 flex-1 rounded-full bg-red" />
    </li>
  );
}

function EventRow({ event, project }: { event: CalendarEvent; project?: Project }) {
  const { startTime } = useFormatEvent();
  const formatDuration = useFormatDuration();
  const { openEvent } = useOpenEvent();
  const usersById = useById(useQuery(userQueries.list()).data);
  const people = event.attendeeIds.flatMap((id) => usersById.get(id) ?? []);

  return (
    <li className="relative flex gap-3 rounded-tile py-2.5 pr-2 hover:bg-inset">
      <div className="flex w-[4.5rem] shrink-0 flex-col pl-2">
        <span className="text-sm font-semibold whitespace-nowrap">{startTime(event)}</span>
        <span className="text-xs text-fg-muted">{formatDuration(event.durationMinutes)}</span>
      </div>
      <span
        aria-hidden
        className={cn("w-1 shrink-0 rounded-full", toneDot[eventTone(event, project)])}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <button
          type="button"
          onClick={() => openEvent(event.id)}
          className="truncate text-left text-[15px] font-semibold after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
        >
          {event.title}
        </button>
        <EventPlace event={event} className="text-[13px] text-fg-muted" />
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {people.length > 0 && <UserAvatarStack users={people} size="xs" />}
          <EventKindChip kind={event.kind} />
        </div>
      </div>
    </li>
  );
}

function DueTasks({ day, today, tasks, projectsById }: Omit<DayPanelProps, "events">) {
  const t = useTranslations("Calendar.dayPanel");
  const format = useFormatter();
  const { openTask } = useOpenTask();
  // Open work first; finished tasks stay listed (struck through) until the day changes.
  const sorted = [...tasks].sort((a, b) => Number(!isTaskOpen(a)) - Number(!isTaskOpen(b)));

  return (
    <section className="flex flex-col gap-2 border-t border-line pt-4">
      <h3 className="flex items-center gap-2 px-2 text-[15px] font-semibold">
        {day === today
          ? t("dueToday")
          : t("dueOn", {
              date: format.dateTime(isoDateToUtc(day), {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              }),
            })}
        <CountBadge>{tasks.filter(isTaskOpen).length}</CountBadge>
      </h3>
      {sorted.length > 0 ? (
        <ul className="flex flex-col">
          {sorted.map((task) => {
            const project = projectsById.get(task.projectId);
            return (
              <li
                key={task.id}
                className="flex items-start gap-3 rounded-tile px-2 py-2 hover:bg-inset"
              >
                <TaskDoneToggle task={task} />
                <div className="flex min-w-0 flex-col">
                  <button
                    type="button"
                    onClick={() => openTask(task.id)}
                    className={cn(
                      "truncate text-left text-[15px] font-semibold hover:underline",
                      !isTaskOpen(task) && "text-fg-muted line-through",
                    )}
                  >
                    {task.title}
                  </button>
                  {project && (
                    <span className="flex items-center gap-1.5 text-[13px] text-fg-muted">
                      <span
                        aria-hidden
                        className={cn("size-2 rounded-full", toneDot[project.color])}
                      />
                      {project.name}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-2 text-sm text-fg-muted">{t("noTasks")}</p>
      )}
    </section>
  );
}

/** The selected day: its schedule with a "now" line, then the tasks due that day. */
export function DayPanel({ day, today, events, tasks, projectsById }: DayPanelProps) {
  const t = useTranslations("Calendar.dayPanel");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const { openCreateEvent } = useCreateEvent();
  const isToday = day === today;
  const date = isoDateToUtc(day);
  // The "now" line goes before the first event that has not started yet.
  const nowIndex = isToday ? events.findIndex((event) => eventStart(event) > now.getTime()) : -1;

  return (
    <Panel className="flex flex-col gap-3 self-start">
      <PanelHeader
        title={
          <span className="text-[26px] font-bold tracking-tight">
            {isToday
              ? t("today")
              : capitalize(format.dateTime(date, { weekday: "long", timeZone: "UTC" }))}
          </span>
        }
        description={t("summary", {
          date: format.dateTime(date, { month: "long", day: "numeric", timeZone: "UTC" }),
          count: events.length,
        })}
        action={
          <Button onClick={() => openCreateEvent({ date: day })}>
            <Plus aria-hidden />
            {t("addEvent")}
          </Button>
        }
      />
      {events.length > 0 ? (
        <ol className="flex flex-col">
          {events.map((event, index) => (
            <Fragment key={event.id}>
              {index === nowIndex && <NowLine now={now} />}
              <EventRow
                event={event}
                project={event.projectId ? projectsById.get(event.projectId) : undefined}
              />
            </Fragment>
          ))}
          {isToday && nowIndex === -1 && <NowLine now={now} />}
        </ol>
      ) : (
        <p className="px-2 py-4 text-sm text-fg-muted">{t("noEvents")}</p>
      )}
      <DueTasks day={day} today={today} tasks={tasks} projectsById={projectsById} />
    </Panel>
  );
}
