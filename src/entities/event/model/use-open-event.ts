"use client";

import { useCallback } from "react";

import { useUrlState } from "@/shared/lib";

/** Query parameter of the event shown in the detail drawer: `?event=<id>`. */
export const OPEN_EVENT_PARAM = "event";

/** Like the task drawer, the event drawer lives in the URL. */
export function useOpenEvent() {
  const [searchParams, setSearchParams] = useUrlState();

  const openEvent = useCallback(
    (eventId: string) => setSearchParams({ [OPEN_EVENT_PARAM]: eventId }),
    [setSearchParams],
  );
  const closeEvent = useCallback(
    () => setSearchParams({ [OPEN_EVENT_PARAM]: null }),
    [setSearchParams],
  );

  return { openEventId: searchParams.get(OPEN_EVENT_PARAM), openEvent, closeEvent };
}
