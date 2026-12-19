"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useNow, useTimeZone, useTranslations } from "next-intl";

import {
  type CalendarEvent,
  eventStart,
  useEventPlaceLabel,
  useFormatEvent,
  useOpenEvent,
} from "@/entities/event";
import type { Project } from "@/entities/project";
import { UserAvatar, UserAvatarStack, firstName, userQueries } from "@/entities/user";
import { Link } from "@/shared/i18n";
import { cn, isoDateToUtc, toIsoDate, useById } from "@/shared/lib";
import { Panel, PanelHeader, toneSoft } from "@/shared/ui";

import type { ProjectActivity } from "../model/project-detail";

const EVENT_LIMIT = 4;

function DateBadge({ event, project }: { event: CalendarEvent; project: Project }) {
  const format = useFormatter();
  const timeZone = useTimeZone() ?? "UTC";
  const date = isoDateToUtc(toIsoDate(new Date(eventStart(event)), timeZone));
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-11 shrink-0 flex-col items-center justify-center rounded-xl leading-none",
        toneSoft[project.color],
      )}
    >
      <span className="text-[10px] font-semibold uppercase">
        {format.dateTime(date, { month: "short", timeZone: "UTC" })}
      </span>
      <span className="text-lg font-bold">
        {format.dateTime(date, { day: "numeric", timeZone: "UTC" })}
      </span>
    </span>
  );
}

function Activity({ items }: { items: ProjectActivity[] }) {
  const t = useTranslations("ProjectPage.activity");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const usersById = useById(useQuery(userQueries.list()).data);

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[15px] font-semibold">{t("title")}</h3>
      {items.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const user = usersById.get(item.userId);
            return (
              <li key={item.id} className="flex items-start gap-3">
                {user && <UserAvatar user={user} size="sm" />}
                <div className="flex min-w-0 flex-col">
                  <p className="text-[15px]">
                    {t.rich("completed", {
                      name: user ? firstName(user) : "—",
                      title: item.title,
                      strong: (chunks) => <strong className="font-semibold">{chunks}</strong>,
                    })}
                  </p>
                  <time dateTime={item.at} className="text-[13px] text-fg-muted">
                    {format.relativeTime(new Date(item.at), { now, style: "short" })}
                  </time>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-fg-muted">{t("empty")}</p>
      )}
    </section>
  );
}

/** The project's next events, then what happened lately. */
export function ComingUpPanel({
  project,
  events,
  activity,
}: {
  project: Project;
  events: CalendarEvent[];
  activity: ProjectActivity[];
}) {
  const t = useTranslations("ProjectPage.comingUp");
  const { startTime, day } = useFormatEvent();
  const placeLabel = useEventPlaceLabel();
  const { openEvent } = useOpenEvent();
  const usersById = useById(useQuery(userQueries.list()).data);

  return (
    <Panel className="flex flex-col gap-4">
      <PanelHeader
        title={t("title")}
        action={
          <Link href="/calendar" className="text-sm font-semibold text-accent hover:underline">
            {t("calendar")}
          </Link>
        }
      />
      {events.length > 0 ? (
        <ul className="-mx-2 flex flex-col">
          {events.slice(0, EVENT_LIMIT).map((event) => {
            const place = placeLabel(event);
            return (
              <li
                key={event.id}
                className="relative flex items-center gap-3 rounded-tile p-2 hover:bg-inset"
              >
                <DateBadge event={event} project={project} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <button
                    type="button"
                    onClick={() => openEvent(event.id)}
                    className="truncate text-left text-[15px] font-semibold after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
                  >
                    {event.title}
                  </button>
                  <span className="truncate text-[13px] text-fg-muted">
                    {[day(event), startTime(event), place].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <UserAvatarStack
                  users={event.attendeeIds.flatMap((id) => usersById.get(id) ?? [])}
                  max={3}
                  size="xs"
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-fg-muted">{t("empty")}</p>
      )}
      <Activity items={activity} />
    </Panel>
  );
}
