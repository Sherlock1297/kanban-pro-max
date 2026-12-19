import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { connection } from "next/server";
import { getTimeZone } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchEvents } from "@/entities/event/server";
import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { dayRange, startOfWeek, toIsoDate } from "@/shared/lib";
import { PageHeader, Skeleton } from "@/shared/ui";

import { resolveCalendarState, visibleRange } from "../model/calendar";
import { CalendarView } from "./calendar-view";

type SearchParams = Record<string, string | string[] | undefined>;
type CalendarPageProps = { searchParams: Promise<SearchParams> };

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function CalendarData({ searchParams }: CalendarPageProps) {
  const params = await searchParams;
  // "Today" and the shown month depend on the request.
  await connection();
  const timeZone = await getTimeZone();
  const today = toIsoDate(new Date(), timeZone);
  const { view, anchor } = resolveCalendarState(
    { view: single(params.view), date: single(params.date), day: single(params.day) },
    today,
  );

  const queryClient = getQueryClient();
  await Promise.all([
    prefetchEvents(queryClient, visibleRange(view, anchor, timeZone)),
    prefetchEvents(queryClient, dayRange(startOfWeek(today), timeZone, 7)),
    prefetchProjects(queryClient),
    prefetchTasks(queryClient),
    prefetchUsers(queryClient),
    prefetchMe(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CalendarView />
    </HydrationBoundary>
  );
}

function CalendarSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("calendar")} subtitle={<Skeleton className="h-5 w-40" />} />
      <Skeleton className="h-12 w-[28rem] max-w-full rounded-full" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <Skeleton className="h-[720px] rounded-panel" />
        <Skeleton className="h-[560px] rounded-panel" />
      </div>
    </>
  );
}

export function CalendarPage({ searchParams }: CalendarPageProps) {
  return (
    <main className="flex flex-col gap-5">
      {/* The URL and the clock are request-time data, so the calendar streams in behind a skeleton. */}
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarData searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
