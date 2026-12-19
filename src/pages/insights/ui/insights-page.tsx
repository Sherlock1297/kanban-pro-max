import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { connection } from "next/server";
import { getTimeZone } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchFocusSessions } from "@/entities/focus-session/server";
import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { userKeys } from "@/entities/user";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { toIsoDate } from "@/shared/lib";
import { PageHeader, Skeleton } from "@/shared/ui";

import { insightsFetchRange, parseInsightRange } from "../model/insights";
import { InsightsView } from "./insights-view";

type SearchParams = Record<string, string | string[] | undefined>;
type InsightsPageProps = { searchParams: Promise<SearchParams> };

async function InsightsData({ searchParams }: InsightsPageProps) {
  const { range } = await searchParams;
  // The period ends today, which depends on the request time.
  await connection();
  const timeZone = await getTimeZone();
  const today = toIsoDate(new Date(), timeZone);
  const days = Number(parseInsightRange(Array.isArray(range) ? range[0] : range));

  const queryClient = getQueryClient();
  await prefetchMe(queryClient);
  const meId = queryClient.getQueryData<{ id: string }>(userKeys.me())?.id;
  await Promise.all([
    prefetchTasks(queryClient),
    prefetchUsers(queryClient),
    prefetchProjects(queryClient),
    meId && prefetchFocusSessions(queryClient, insightsFetchRange(today, days, timeZone), meId),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InsightsView />
    </HydrationBoundary>
  );
}

function InsightsSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("insights")} subtitle={<Skeleton className="h-5 w-72 max-w-full" />} />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Skeleton className="h-[440px] rounded-panel" />
        <Skeleton className="h-[440px] rounded-panel" />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Skeleton className="h-[360px] rounded-panel" />
        <Skeleton className="h-[360px] rounded-panel" />
      </div>
    </>
  );
}

export function InsightsPage({ searchParams }: InsightsPageProps) {
  return (
    <main className="flex flex-col gap-5">
      {/* The URL period and the clock are request-time data. */}
      <Suspense fallback={<InsightsSkeleton />}>
        <InsightsData searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
