import { MapPin, Video } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib";

import type { CalendarEvent } from "../model/event";

/** Where the event happens: the room, or "Video call" for online-only events. */
export function EventPlace({
  event,
  className,
}: {
  event: Pick<CalendarEvent, "location" | "url">;
  className?: string;
}) {
  const t = useTranslations("Event");
  if (!event.location && !event.url) return null;
  const Icon = event.location ? MapPin : Video;
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      <Icon className="size-[1em] shrink-0" aria-hidden />
      <span className="truncate">{event.location ?? t("videoCall")}</span>
    </span>
  );
}

/** Plain-text place for one-line summaries ("11:00 AM – 11:45 AM · Video call"). */
export function useEventPlaceLabel() {
  const t = useTranslations("Event");
  return (event: Pick<CalendarEvent, "location" | "url">) =>
    event.location ?? (event.url ? t("videoCall") : null);
}
