"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { useFormatter, useTimeZone, useTranslations } from "next-intl";
import { useMemo } from "react";

import { EventDrawer } from "@/widgets/event-drawer";
import { TaskDrawer } from "@/widgets/task-drawer";
import { useCreateEvent } from "@/features/event-create";
import { eventQueries } from "@/entities/event";
import { projectQueries } from "@/entities/project";
import { taskQueries } from "@/entities/task";
import { capitalize, dayRange, isoDateToUtc, startOfWeek, useById } from "@/shared/lib";
import { Button, PageHeader, SegmentedControl } from "@/shared/ui";

import { CALENDAR_VIEWS, visibleDates, visibleRange } from "../model/calendar";
import { groupEventsByDate, groupMilestonesByDate } from "../model/group-by-date";
import { useCalendarState } from "../model/use-calendar-state";
import { DayPanel } from "./day-panel";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";

export function CalendarView() {
  const t = useTranslations("Calendar");
  const format = useFormatter();
  const timeZone = useTimeZone() ?? "UTC";
  const { view, anchor, selectedDay, today, goTo, goToToday, setView, selectDay } =
    useCalendarState();
  const { openCreateEvent } = useCreateEvent();

  const dates = useMemo(() => visibleDates(view, anchor), [view, anchor]);
  const range = useMemo(() => visibleRange(view, anchor, timeZone), [view, anchor, timeZone]);
  const thisWeek = useMemo(() => dayRange(startOfWeek(today), timeZone, 7), [today, timeZone]);

  // While the next month loads, keep showing the previous one instead of an empty grid.
  const { data: events = [] } = useQuery({
    ...eventQueries.range(range),
    placeholderData: keepPreviousData,
  });
  const { data: weekEvents = [] } = useQuery(eventQueries.range(thisWeek));
  const { data: projects = [] } = useQuery(projectQueries.list());
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const projectsById = useById(projects);

  const eventsByDate = useMemo(() => groupEventsByDate(events, timeZone), [events, timeZone]);
  const milestonesByDate = useMemo(() => groupMilestonesByDate(projects), [projects]);
  const dueTasks = useMemo(
    () => tasks.filter((task) => task.dueDate === selectedDay),
    [tasks, selectedDay],
  );

  // Month and year apart: "December 2026", not "декабрь 2026 г.".
  const shownMonth = isoDateToUtc(view === "week" ? dates[0] : anchor);
  const monthTitle = `${capitalize(format.dateTime(shownMonth, { month: "long", timeZone: "UTC" }))} ${shownMonth.getUTCFullYear()}`;

  return (
    <>
      <PageHeader title={monthTitle} subtitle={t("subtitle", { count: weekEvents.length })} />

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass flex items-center rounded-full p-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={view === "month" ? t("previousMonth") : t("previousWeek")}
            onClick={() => goTo(-1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" onClick={goToToday}>
            {t("today")}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={view === "month" ? t("nextMonth") : t("nextWeek")}
            onClick={() => goTo(1)}
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <SegmentedControl
          aria-label={t("view.label")}
          value={view}
          onValueChange={setView}
          options={CALENDAR_VIEWS.map((value) => ({ value, label: t(`view.${value}`) }))}
        />
        <Button
          variant="primary"
          size="lg"
          onClick={() => openCreateEvent(view === "month" ? { date: selectedDay } : {})}
        >
          <CalendarPlus aria-hidden />
          {t("newEvent")}
        </Button>
      </div>

      {view === "month" ? (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
          <section aria-label={monthTitle} className="glass rounded-panel p-2 sm:p-4">
            <MonthGrid
              dates={dates}
              month={anchor.slice(0, 7)}
              today={today}
              selectedDay={selectedDay}
              eventsByDate={eventsByDate}
              milestonesByDate={milestonesByDate}
              projectsById={projectsById}
              onSelectDay={selectDay}
            />
          </section>
          <DayPanel
            day={selectedDay}
            today={today}
            events={eventsByDate.get(selectedDay) ?? []}
            tasks={dueTasks}
            projectsById={projectsById}
          />
        </div>
      ) : (
        <WeekGrid
          dates={dates}
          today={today}
          eventsByDate={eventsByDate}
          projectsById={projectsById}
          onCreateAt={(date, time) => openCreateEvent({ date, time })}
        />
      )}

      <TaskDrawer />
      <EventDrawer events={events} />
    </>
  );
}
