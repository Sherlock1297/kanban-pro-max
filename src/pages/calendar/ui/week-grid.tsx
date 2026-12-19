import type { MouseEvent } from "react";
import { useFormatter, useNow, useTimeZone, useTranslations } from "next-intl";

import {
  type CalendarEvent,
  eventStart,
  eventTone,
  useEventPlaceLabel,
  useFormatEvent,
  useOpenEvent,
} from "@/entities/event";
import type { Project } from "@/entities/project";
import { cn, isoDateToUtc, toIsoDate } from "@/shared/lib";
import { Panel, toneDot, toneSoft } from "@/shared/ui";

import { layoutLanes, minutesOfDay } from "../model/calendar";

const HOUR_PX = 52;
/** Working hours always on screen; earlier or later events widen the range. */
const DEFAULT_START_HOUR = 8;
const DEFAULT_END_HOUR = 19;

type WeekGridProps = {
  dates: string[];
  today: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  projectsById: Map<string, Project>;
  onCreateAt: (date: string, time: string) => void;
};

const pad = (value: number) => String(value).padStart(2, "0");

function EventBlock({
  event,
  project,
  top,
  height,
  lane,
  lanes,
}: {
  event: CalendarEvent;
  project?: Project;
  top: number;
  height: number;
  lane: number;
  lanes: number;
}) {
  const { startTime } = useFormatEvent();
  const placeLabel = useEventPlaceLabel();
  const { openEvent } = useOpenEvent();
  const tone = eventTone(event, project);
  const place = placeLabel(event);

  return (
    <button
      type="button"
      onClick={() => openEvent(event.id)}
      className={cn(
        "absolute z-10 flex overflow-hidden rounded-lg text-left transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-accent",
        toneSoft[tone],
      )}
      style={{
        top,
        height,
        left: `calc(${(lane / lanes) * 100}% + 3px)`,
        width: `calc(${100 / lanes}% - 6px)`,
      }}
    >
      <span aria-hidden className={cn("w-[3px] shrink-0", toneDot[tone])} />
      {/* Short events get one centered line. */}
      <span
        className={cn(
          "flex min-w-0 flex-col justify-center px-2",
          height >= 36 ? "justify-start py-1" : "py-0",
        )}
      >
        <span className="truncate text-[13px] leading-tight font-semibold">{event.title}</span>
        {height >= 36 && (
          <span className="truncate text-xs opacity-80">
            {[startTime(event), place].filter(Boolean).join(" · ")}
          </span>
        )}
      </span>
    </button>
  );
}

export function WeekGrid({ dates, today, eventsByDate, projectsById, onCreateAt }: WeekGridProps) {
  const t = useTranslations("Calendar.week");
  const format = useFormatter();
  const timeZone = useTimeZone() ?? "UTC";
  const now = useNow({ updateInterval: 60_000 });

  // Minutes of each event on its start day (a late event is cut at midnight).
  const days = dates.map((date) => ({
    date,
    items: layoutLanes(
      (eventsByDate.get(date) ?? []).map((event) => {
        const start = minutesOfDay(eventStart(event), timeZone);
        return { event, start, end: Math.min(24 * 60, start + event.durationMinutes) };
      }),
    ),
  }));
  const allItems = days.flatMap((day) => day.items);
  const startHour = Math.min(
    DEFAULT_START_HOUR,
    ...allItems.map((item) => Math.floor(item.start / 60)),
  );
  const endHour = Math.max(DEFAULT_END_HOUR, ...allItems.map((item) => Math.ceil(item.end / 60)));
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index);
  const top = (minutes: number) => ((minutes - startHour * 60) / 60) * HOUR_PX;

  const nowMinutes = minutesOfDay(now.getTime(), timeZone);
  const showNow =
    toIsoDate(now, timeZone) === today &&
    nowMinutes >= startHour * 60 &&
    nowMinutes <= endHour * 60;
  const count = allItems.length;
  // "8 AM" in 12-hour locales; a bare "8" in 24-hour ones reads better as "8:00".
  const hourLabel = (hour: number) => {
    const label = format.dateTime(Date.UTC(2000, 0, 1, hour), { hour: "numeric", timeZone: "UTC" });
    return /^\d+$/.test(label) ? `${label}:00` : label;
  };

  const onSlotClick = (date: string, hour: number) => (event: MouseEvent<HTMLButtonElement>) => {
    const half = event.nativeEvent.offsetY > HOUR_PX / 2;
    onCreateAt(date, `${pad(hour)}:${half ? "30" : "00"}`);
  };

  return (
    <Panel className="flex flex-col gap-4">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">
            {format.dateTimeRange(isoDateToUtc(dates[0]), isoDateToUtc(dates[6]), {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </h2>
          <p className="mt-0.5 text-sm text-fg-muted">{t("count", { count })}</p>
        </div>
        <p className="text-[13px] text-fg-muted">{t("hint")}</p>
      </header>

      {/* Below lg the week scrolls sideways rather than squeezing seven columns. */}
      <div className="-mx-5 overflow-x-auto overflow-y-hidden px-5 lg:mx-0 lg:overflow-visible lg:px-0">
        <div className="grid min-w-[46rem] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] lg:min-w-0">
          {/* Day headings */}
          <span />
          {dates.map((date) => {
            const isToday = date === today;
            const utc = isoDateToUtc(date);
            return (
              <div
                key={date}
                className={cn(
                  "flex items-center justify-center gap-2 pb-3 text-xs font-semibold uppercase",
                  isToday ? "text-accent" : "text-fg-muted",
                )}
              >
                {format.dateTime(utc, { weekday: "short", timeZone: "UTC" })}
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-[15px] font-bold tabular-nums",
                    isToday ? "bg-accent text-accent-fg" : "text-fg",
                  )}
                >
                  {format.dateTime(utc, { day: "numeric", timeZone: "UTC" })}
                </span>
              </div>
            );
          })}

          {/* Hour labels */}
          <div className="relative" style={{ height: hours.length * HOUR_PX }}>
            {hours.map((hour, index) => (
              <span
                key={hour}
                className="absolute right-2.5 -translate-y-1/2 text-xs font-medium whitespace-nowrap text-fg-muted"
                style={{ top: index * HOUR_PX + (index === 0 ? 8 : 0) }}
              >
                {hourLabel(hour)}
              </span>
            ))}
          </div>

          {days.map(({ date, items }, dayIndex) => {
            const isToday = date === today;
            const weekend = dayIndex >= 5;
            const dayName = format.dateTime(isoDateToUtc(date), {
              weekday: "long",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            });
            return (
              <div
                key={date}
                className={cn(
                  "relative border-t border-l border-line",
                  weekend && "bg-inset/60",
                  isToday && "bg-accent-soft/50",
                )}
                style={{ height: hours.length * HOUR_PX }}
              >
                {/* Empty slots: a click adds an event at that hour (or half hour). */}
                {hours.map((hour, index) => (
                  <button
                    key={hour}
                    type="button"
                    tabIndex={-1}
                    aria-label={t("addAt", { day: dayName, time: hourLabel(hour) })}
                    onClick={onSlotClick(date, hour)}
                    className="absolute inset-x-0 border-b border-line hover:bg-inset-strong/40"
                    style={{ top: index * HOUR_PX, height: HOUR_PX }}
                  />
                ))}
                {items.map(({ event, start, end, lane, lanes }) => (
                  <EventBlock
                    key={event.id}
                    event={event}
                    project={event.projectId ? projectsById.get(event.projectId) : undefined}
                    top={top(start) + 1}
                    height={Math.max(20, top(end) - top(start) - 2)}
                    lane={lane}
                    lanes={lanes}
                  />
                ))}
                {isToday && showNow && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-red"
                    style={{ top: top(nowMinutes) }}
                  >
                    <span className="absolute top-1/2 -left-1.5 size-3 -translate-y-1/2 rounded-full bg-red" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
