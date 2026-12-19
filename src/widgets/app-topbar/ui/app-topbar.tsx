import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Suspense } from "react";

import { SearchTrigger } from "@/features/command-palette";
import { NotificationsPopover } from "@/features/notifications-inbox";
import { ThemeToggle } from "@/features/theme-toggle";
import { prefetchNotifications } from "@/entities/notification/server";
import { prefetchUsers } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { Button } from "@/shared/ui";

import { QuickCreateMenu } from "./quick-create-menu";

async function Notifications() {
  const queryClient = getQueryClient();
  await Promise.all([prefetchNotifications(queryClient), prefetchUsers(queryClient)]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotificationsPopover />
    </HydrationBoundary>
  );
}

/** Floating glass bar pinned to the top-right corner of the content area. */
export function AppTopbar() {
  return (
    <div className="glass flex items-center gap-1 rounded-full p-1.5">
      <SearchTrigger />
      <QuickCreateMenu />
      <ThemeToggle />
      <Suspense
        fallback={
          <Button variant="ghost" size="icon" disabled aria-hidden>
            <Bell />
          </Button>
        }
      >
        <Notifications />
      </Suspense>
    </div>
  );
}
