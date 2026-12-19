import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTimeZone } from "next-intl/server";
import { Suspense } from "react";

import { prefetchEvents } from "@/entities/event/server";
import { prefetchProjects, projectUpstream } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { UpstreamError } from "@/shared/api/server";
import { dayRange, toIsoDate } from "@/shared/lib";
import { PageHeader, Skeleton } from "@/shared/ui";

import { COMING_UP_DAYS } from "../model/coming-up";
import { ProjectView } from "./project-view";

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

async function ProjectData({ params }: ProjectPageProps) {
  const { projectId } = await params;
  // "Coming up" starts today, which depends on the request time.
  await connection();
  await projectUpstream.get(projectId).catch((error: unknown) => {
    if (error instanceof UpstreamError && error.status === 404) notFound();
    throw error;
  });

  const timeZone = await getTimeZone();
  const range = dayRange(toIsoDate(new Date(), timeZone), timeZone, COMING_UP_DAYS);
  const queryClient = getQueryClient();
  await Promise.all([
    prefetchProjects(queryClient),
    prefetchTasks(queryClient),
    prefetchUsers(queryClient),
    prefetchMe(queryClient),
    prefetchEvents(queryClient, { ...range, projectId }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProjectView projectId={projectId} />
    </HydrationBoundary>
  );
}

function ProjectSkeleton() {
  return (
    <>
      <PageHeader
        leading={<Skeleton className="mt-2 size-14 rounded-2xl" />}
        title={<Skeleton className="h-[59px] w-[420px] max-w-full rounded-2xl" />}
        subtitle={<Skeleton className="h-5 w-96 max-w-full" />}
      />
      <Skeleton className="h-[66px] w-full rounded-tile" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Skeleton className="h-[460px] rounded-panel" />
        <Skeleton className="h-[390px] rounded-panel" />
      </div>
    </>
  );
}

export function ProjectPage({ params }: ProjectPageProps) {
  return (
    <main className="flex flex-col gap-5">
      {/* Route params are request data under Cache Components, so read them inside Suspense. */}
      <Suspense fallback={<ProjectSkeleton />}>
        <ProjectData params={params} />
      </Suspense>
    </main>
  );
}
