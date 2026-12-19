import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { PageHeader, Skeleton } from "@/shared/ui";

import { TasksView } from "./tasks-view";

async function TasksData() {
  const queryClient = getQueryClient();
  await Promise.all([
    prefetchTasks(queryClient),
    prefetchProjects(queryClient),
    prefetchUsers(queryClient),
    prefetchMe(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TasksView />
    </HydrationBoundary>
  );
}

function TasksSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("tasks")} subtitle={<Skeleton className="h-5 w-56" />} />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <Skeleton className="h-[52px] w-full rounded-full" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-96 rounded-panel" />
        ))}
      </div>
    </>
  );
}

export function TasksPage() {
  return (
    <main className="flex flex-col gap-5">
      {/* Task data and URL filters are request-time data, so they stream in behind a skeleton. */}
      <Suspense fallback={<TasksSkeleton />}>
        <TasksData />
      </Suspense>
    </main>
  );
}
