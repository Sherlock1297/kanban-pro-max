import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

import { prefetchNotificationSettings } from "@/entities/notification/server";
import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { userKeys } from "@/entities/user";
import { prefetchMe, prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { PageHeader, Skeleton } from "@/shared/ui";

import { SettingsView } from "./settings-view";

async function SettingsData() {
  const queryClient = getQueryClient();
  // Notification settings are per person, so the signed-in user comes first.
  await prefetchMe(queryClient);
  const meId = queryClient.getQueryData<{ id: string }>(userKeys.me())?.id;
  await Promise.all([
    meId && prefetchNotificationSettings(queryClient, meId),
    // For "Export tasks as CSV".
    prefetchTasks(queryClient),
    prefetchProjects(queryClient),
    prefetchUsers(queryClient),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SettingsView />
    </HydrationBoundary>
  );
}

function SettingsSkeleton() {
  const t = useTranslations("Nav");
  return (
    <>
      <PageHeader title={t("settings")} subtitle={<Skeleton className="h-5 w-96 max-w-full" />} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <Skeleton className="hidden h-96 rounded-panel xl:block" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Skeleton className="h-96 rounded-panel" />
          <Skeleton className="h-96 rounded-panel" />
        </div>
      </div>
    </>
  );
}

export function SettingsPage() {
  return (
    <main className="flex flex-col gap-5">
      {/* The profile and the switches are request-time data. */}
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsData />
      </Suspense>
    </main>
  );
}
