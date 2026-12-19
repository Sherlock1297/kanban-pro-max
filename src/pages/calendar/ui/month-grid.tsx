import { Flag } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { type CalendarEvent, eventTone, useOpenEvent } from "@/entities/event";
import type { Project } from "@/entities/project";
import { Link } from "@/shared/i18n";
import { cn, isoDateToUtc } from "@/shared/lib";
import { toneDot, toneSoft } from "@/shared/ui";

import type { DatedMilestone } from "../model/group-by-date";

/** Events listed in a day cell; the rest are counted as "+N more". */
const VISIBLE_EVENTS = 3;

type MonthGridProps = {
  dates: string[];
  month: string;
  today: string;
  selectedDay: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  milestonesByDate: Map<string, DatedMilestone[]>;
  projectsById: Map<string, Project>;
  onSelectDay: (isoDate: string) => void;
};

function MilestoneFlag({ milestone }: { milestone: DatedMilestone }) {
  const t = useTranslations("Calendar");
  const label = t("milestone", { title: milestone.title, project: milestone.project.name });
  return (
    <Link
      href={`/projects/${encodeURIComponent(milestone.project.id)}`}
      title={label}
      aria-label={label}
      className={cn(
        "relative z-10 flex size-5 items-center justify-center rounded-md transition hover:brightness-95 [&_svg]:size-3",
        toneSoft[milestone.project.color],
      )}
    >
      <Flag aria-hidden className={cn(milestone.done && "fill-current")} />
    </Link>
  );
}

function EventChip({ event, project }: { event: CalendarEvent; project?: Project }) {
  const { openEvent } = useOpenEvent();
  const tone = eventTone(event, project);
  return (
    <button
      type="button"
      onClick={() => openEvent(event.id)}
      className={cn(
        "relative z-10 flex h-[19px] w-full min-w-0 items-center gap-1.5 overflow-hidden rounded-md pr-1.5 text-left text-xs font-semibold transition hover:brightness-95",
        toneSoft[tone],
      )}
    >
      <span aria-hidden className={cn("h-full w-[3px] shrink-0", toneDot[tone])} />
      <span className="truncate">{event.title}</span>
    </button>
  );
}

export function MonthGrid({
  dates,
  month,
  today,
  selectedDay,
  eventsByDate,
  milestonesByDate,
  projectsById,
  onSelectDay,
}: MonthGridProps) {
  const t = useTranslations("Calendar");
  const format = useFormatter();

  return (
    <div className="flex flex-col gap-2">
      <ol aria-hidden className="grid grid-cols-7 gap-1 px-1 sm:gap-1.5 sm:px-2.5">
        {dates.slice(0, 7).map((date) => (
          <li
            key={date}
            className="text-center text-xs font-semibold text-fg-muted uppercase sm:text-left"
          >
            {format.dateTime(isoDateToUtc(date), { weekday: "short", timeZone: "UTC" })}
          </li>
        ))}
      </ol>
      <ol className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {dates.map((date) => {
          const events = eventsByDate.get(date) ?? [];
          const milestones = milestonesByDate.get(date) ?? [];
          const inMonth = date.startsWith(month);
          const isToday = date === today;
          const selected = date === selectedDay;
          const hidden = events.length - VISIBLE_EVENTS;
          const longDate = format.dateTime(isoDateToUtc(date), {
            weekday: "long",
            month: "long",
            day: "numeric",
            timeZone: "UTC",
          });

          return (
            <li
              key={date}
              className={cn(
                "relative flex h-[4.5rem] min-w-0 flex-col gap-1 rounded-xl p-1 transition sm:h-[104px] sm:rounded-2xl sm:p-2.5",
                inMonth && "bg-inset",
                selected && "ring-2 ring-accent",
              )}
            >
              {/* The whole cell selects the day; events and flags sit above this button. */}
              <button
                type="button"
                aria-pressed={selected}
                aria-label={t("dayLabel", { date: longDate, count: events.length })}
                onClick={() => onSelectDay(date)}
                className="absolute inset-0 rounded-2xl hover:bg-inset-strong/50 focus-visible:outline-2 focus-visible:outline-accent"
              />
              <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-1.5">
                <span
                  aria-hidden
                  className={cn(
                    "flex h-6 min-w-6 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                    isToday
                      ? "bg-accent px-1.5 text-accent-fg"
                      : inMonth
                        ? "text-fg"
                        : "text-fg-subtle",
                  )}
                >
                  {Number(date.slice(8))}
                </span>
                <span className="flex items-center gap-1 sm:ml-auto">
                  {hidden > 0 && (
                    <span
                      aria-hidden
                      className="hidden text-xs font-medium text-fg-muted sm:inline"
                    >
                      {t("more", { count: hidden })}
                    </span>
                  )}
                  {milestones.map((milestone) => (
                    <MilestoneFlag key={milestone.id} milestone={milestone} />
                  ))}
                </span>
              </div>
              {/* Phones: one dot per event (the day panel lists them). */}
              {events.length > 0 && (
                <span aria-hidden className="flex justify-center gap-0.5 sm:hidden">
                  {events.slice(0, VISIBLE_EVENTS).map((event) => (
                    <span
                      key={event.id}
                      className={cn(
                        "size-1.5 rounded-full",
                        toneDot[
                          eventTone(
                            event,
                            event.projectId ? projectsById.get(event.projectId) : undefined,
                          )
                        ],
                      )}
                    />
                  ))}
                </span>
              )}
              <ul className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {events.slice(0, VISIBLE_EVENTS).map((event) => (
                  <li key={event.id} className="min-w-0">
                    <EventChip
                      event={event}
                      project={event.projectId ? projectsById.get(event.projectId) : undefined}
                    />
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
