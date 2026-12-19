"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Video } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import {
  type CalendarEvent,
  eventStart,
  eventTone,
  useEventPlaceLabel,
  useFormatEvent,
  useOpenEvent,
} from "@/entities/event";
import { projectQueries } from "@/entities/project";
import { UserAvatarStack, userQueries } from "@/entities/user";
import { Link } from "@/shared/i18n";
import { cn, useById } from "@/shared/lib";
import { Button, Panel, PanelHeader, toneDot } from "@/shared/ui";

const LATER_LIMIT = 3;

function CurrentEvent({ event, now }: { event: CalendarEvent; now: number }) {
  const t = useTranslations("Home.upNext");
  const format = useFormatter();
  const { endTime, timeRange } = useFormatEvent();
  const placeLabel = useEventPlaceLabel();
  const { openEvent } = useOpenEvent();
  const usersById = useById(useQuery(userQueries.list()).data);
  const people = event.attendeeIds.flatMap((id) => usersById.get(id) ?? []);

  const started = eventStart(event) <= now;
  const place = placeLabel(event);

  return (
    <article className="relative flex flex-col gap-1 rounded-tile bg-accent-soft p-4 ring-1 ring-accent/15">
      <p className="text-[13px] font-semibold text-fg-muted">
        {started
          ? t("now", { end: endTime(event) })
          : format.relativeTime(eventStart(event), { now, style: "short" })}
      </p>
      <h3 className="text-[19px] leading-snug font-semibold tracking-tight">
        {/* The whole card opens the event; "Join" sits above this link. */}
        <button
          type="button"
          onClick={() => openEvent(event.id)}
          className="text-left after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
        >
          {event.title}
        </button>
      </h3>
      <p className="text-sm text-fg-muted">
        {timeRange(event)}
        {place && ` · ${place}`}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <UserAvatarStack users={people} />
        {event.url && (
          <Button asChild variant="primary" size="sm" className="relative z-10">
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              <Video aria-hidden />
              {t("join")}
            </a>
          </Button>
        )}
      </div>
    </article>
  );
}

type UpNextPanelProps = {
  current: CalendarEvent | undefined;
  later: readonly CalendarEvent[];
  now: number;
  className?: string;
};

/** The event happening now or next, then the rest of the day. */
export function UpNextPanel({ current, later, now, className }: UpNextPanelProps) {
  const t = useTranslations("Home.upNext");
  const { startTime } = useFormatEvent();
  const { openEvent } = useOpenEvent();
  const projectsById = useById(useQuery(projectQueries.list()).data);

  return (
    <Panel className={cn("flex flex-col gap-4", className)}>
      <PanelHeader
        title={t("title")}
        action={
          <Link href="/calendar" className="text-sm font-semibold text-accent hover:underline">
            {t("calendar")}
          </Link>
        }
      />
      {current ? (
        <>
          <CurrentEvent event={current} now={now} />
          {later.length > 0 && (
            <ul className="flex flex-col">
              {later.slice(0, LATER_LIMIT).map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => openEvent(event.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left transition hover:bg-inset"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "h-5 w-[3px] shrink-0 rounded-full",
                        toneDot[eventTone(event, projectsById.get(event.projectId ?? ""))],
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">
                      {event.title}
                    </span>
                    <time
                      dateTime={event.startsAt}
                      className="shrink-0 text-sm text-fg-muted tabular-nums"
                    >
                      {startTime(event)}
                    </time>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-fg-muted">
          <CalendarCheck className="size-6" aria-hidden />
          <p className="text-sm">{t("empty")}</p>
        </div>
      )}
    </Panel>
  );
}
