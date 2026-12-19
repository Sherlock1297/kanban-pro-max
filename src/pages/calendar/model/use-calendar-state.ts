"use client";

import { useCallback, useMemo } from "react";

import { useToday, useUrlState } from "@/shared/lib";

import { type CalendarView, resolveCalendarState, shiftAnchor } from "./calendar";

/** The calendar's view, shown period and selected day, kept in the URL. */
export function useCalendarState() {
  const today = useToday();
  const [searchParams, setSearchParams] = useUrlState();
  const view = searchParams.get("view");
  const date = searchParams.get("date");
  const day = searchParams.get("day");
  const state = useMemo(
    () => resolveCalendarState({ view, date, day }, today),
    [view, date, day, today],
  );

  const goTo = useCallback(
    (step: -1 | 1) =>
      setSearchParams({ date: shiftAnchor(state.view, state.anchor, step), day: null }),
    [setSearchParams, state.anchor, state.view],
  );
  const goToToday = useCallback(
    () => setSearchParams({ date: null, day: null }),
    [setSearchParams],
  );
  // The week view opens on the week of the selected day.
  const setView = useCallback(
    (next: CalendarView) =>
      setSearchParams(
        next === "week"
          ? { view: "week", date: state.selectedDay, day: null }
          : { view: null, date: state.anchor, day: null },
      ),
    [setSearchParams, state.anchor, state.selectedDay],
  );
  const selectDay = useCallback(
    (isoDate: string) => setSearchParams({ day: isoDate }),
    [setSearchParams],
  );

  return { ...state, today, goTo, goToToday, setView, selectDay };
}
