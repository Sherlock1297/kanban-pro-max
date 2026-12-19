import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { PageHeader, Skeleton } from "@/shared/ui";

import { TeamView } from "./team-view";

async function TeamData() {
  const queryClient = getQueryClient();
  await Promise.all([
    prefetchUsers(queryClient),
    prefetchMe(queryClient),
    prefetchTasks(queryClient),
    prefetchProjects(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TeamView />
    </HydrationBoundary>
  );
}

function TeamSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("team")} subtitle={<Skeleton className="h-5 w-40" />} />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-64 rounded-panel" />
        ))}
      </div>
    </>
  );
}

export function TeamPage() {
  return (
    <main className="flex flex-col gap-5">
      {/* People, their status and the URL filter are request-time data. */}
      <Suspense fallback={<TeamSkeleton />}>
        <TeamData />
      </Suspense>
    </main>
  );
}
