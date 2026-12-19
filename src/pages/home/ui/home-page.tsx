import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { connection } from "next/server";
import { getTimeZone } from "next-intl/server";
import { Suspense } from "react";

import { prefetchEvents } from "@/entities/event/server";
import { prefetchFocusSessions } from "@/entities/focus-session/server";
import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { userKeys } from "@/entities/user";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { dayRange, toIsoDate } from "@/shared/lib";
import { PageHeader, Skeleton } from "@/shared/ui";

import { HomeView } from "./home-view";

async function HomeData() {
  // "Today" depends on the request time.
  await connection();
  const timeZone = await getTimeZone();
  const today = dayRange(toIsoDate(new Date(), timeZone), timeZone);

  const queryClient = getQueryClient();
  // Focus sessions are per person, so the signed-in user comes first.
  await prefetchMe(queryClient);
  const meId = queryClient.getQueryData<{ id: string }>(userKeys.me())?.id;
  await Promise.all([
    prefetchUsers(queryClient),
    prefetchProjects(queryClient),
    prefetchTasks(queryClient),
    prefetchEvents(queryClient, today),
    meId && prefetchFocusSessions(queryClient, today, meId),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeView />
    </HydrationBoundary>
  );
}

function HomeSkeleton() {
  return (
    <>
      <PageHeader
        title={<Skeleton className="h-[59px] w-[420px] max-w-full rounded-2xl" />}
        subtitle={<Skeleton className="h-5 w-80 max-w-full" />}
      />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-[370px] rounded-panel" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Skeleton className="h-96 rounded-panel" />
        <Skeleton className="h-96 rounded-panel" />
      </div>
    </>
  );
}

export function HomePage() {
  return (
    <main className="flex flex-col gap-5">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeData />
      </Suspense>
    </main>
  );
}
