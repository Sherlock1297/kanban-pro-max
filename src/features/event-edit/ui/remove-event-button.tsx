"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { type CalendarEvent, useOpenEvent } from "@/entities/event";
import { Button } from "@/shared/ui";

import { useDeleteEvent } from "../api/use-delete-event";

/** Removes the event shown in the drawer and closes the drawer. */
export function RemoveEventButton({ event }: { event: Pick<CalendarEvent, "id"> }) {
  const t = useTranslations("EventDrawer");
  const deleteEvent = useDeleteEvent();
  const { closeEvent } = useOpenEvent();

  return (
    <Button
      size="lg"
      disabled={deleteEvent.isPending}
      onClick={() => {
        closeEvent();
        deleteEvent.mutate(event.id);
      }}
    >
      <Trash2 aria-hidden />
      {t("remove")}
    </Button>
  );
}
