import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { PageHeader, Skeleton } from "@/shared/ui";

import { ProjectsView } from "./projects-view";

async function ProjectsData() {
  const queryClient = getQueryClient();
  await Promise.all([
    prefetchProjects(queryClient),
    prefetchTasks(queryClient),
    prefetchUsers(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProjectsView />
    </HydrationBoundary>
  );
}

function ProjectsSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("projects")} subtitle={<Skeleton className="h-5 w-48" />} />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[360px] rounded-panel" />
        ))}
      </div>
    </>
  );
}

export function ProjectsPage() {
  return (
    <main className="flex flex-col gap-5">
      {/* Project data and the URL filter are request-time data, so they stream in behind a skeleton. */}
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectsData />
      </Suspense>
    </main>
  );
}
