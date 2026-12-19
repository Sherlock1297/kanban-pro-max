"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock, Video, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { RemoveEventButton } from "@/features/event-edit";
import {
  type CalendarEvent,
  EventKindChip,
  EventPlace,
  useFormatEvent,
  useOpenEvent,
} from "@/entities/event";
import { ProjectChip, projectQueries } from "@/entities/project";
import { UserAvatarStack, userQueries } from "@/entities/user";
import { useById } from "@/shared/lib";
import { Button, InfoTile, Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui";

function EventDetails({ event }: { event: CalendarEvent }) {
  const t = useTranslations("EventDrawer");
  const { day, timeRange } = useFormatEvent();
  const project = useById(useQuery(projectQueries.list()).data).get(event.projectId ?? "");
  const usersById = useById(useQuery(userQueries.list()).data);
  const people = event.attendeeIds.flatMap((id) => usersById.get(id) ?? []);
  const when = `${day(event)} · ${timeRange(event)}`;

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <EventKindChip kind={event.kind} />
        </div>
        <SheetClose asChild>
          <Button size="icon" aria-label={t("close")}>
            <X aria-hidden />
          </Button>
        </SheetClose>
      </div>

      <SheetTitle className="-mt-2 text-[28px] leading-tight font-bold tracking-tight">
        {event.title}
      </SheetTitle>

      <dl className="grid grid-cols-2 gap-2.5">
        <InfoTile label={t("when")}>
          <Clock className="size-4 shrink-0" aria-hidden />
          <time dateTime={event.startsAt} className="truncate" title={when}>
            {when}
          </time>
        </InfoTile>
        <InfoTile label={t("where")}>
          {event.location || event.url ? (
            <EventPlace event={event} />
          ) : (
            <span className="font-normal text-fg-muted">{t("nowhere")}</span>
          )}
        </InfoTile>
        <InfoTile label={t("project")}>
          {project ? (
            <ProjectChip project={project} />
          ) : (
            <span className="font-normal text-fg-muted">{t("noProject")}</span>
          )}
        </InfoTile>
        <InfoTile label={t("people")}>
          <UserAvatarStack users={people} size="xs" />
          <span className="tabular-nums">{people.length}</span>
        </InfoTile>
      </dl>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {event.url && (
          <Button asChild variant="primary" size="lg">
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              <Video aria-hidden />
              {t("joinCall")}
            </a>
          </Button>
        )}
        <RemoveEventButton event={event} />
      </div>
    </div>
  );
}

/**
 * Detail panel for the event in `?event=<id>`. The page passes the events it has loaded;
 * the drawer stays closed when the id is not among them.
 */
export function EventDrawer({ events }: { events: readonly CalendarEvent[] }) {
  const { openEventId, closeEvent } = useOpenEvent();
  const event = openEventId ? events.find((item) => item.id === openEventId) : undefined;

  return (
    <Sheet open={Boolean(event)} onOpenChange={(open) => !open && closeEvent()}>
      {event && (
        <SheetContent aria-describedby={undefined}>
          <EventDetails event={event} />
        </SheetContent>
      )}
    </Sheet>
  );
}
