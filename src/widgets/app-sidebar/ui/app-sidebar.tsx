import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Suspense } from "react";

import { prefetchProjects } from "@/entities/project/server";
import { prefetchTasks } from "@/entities/task/server";
import { prefetchMe } from "@/entities/user/server";
import { getQueryClient } from "@/shared/api";
import { Link } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { LogoMark, Skeleton } from "@/shared/ui";

import { MyOpenTasksBadge } from "./my-open-tasks-badge";
import { CurrentUserCard, PinnedProjects } from "./sidebar-account";
import { SidebarDrawer } from "./sidebar-drawer";
import { SidebarNav } from "./sidebar-nav";

async function SidebarData() {
  const queryClient = getQueryClient();
  await Promise.all([prefetchProjects(queryClient), prefetchMe(queryClient)]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PinnedProjects />
      <div className="mt-auto pt-4">
        <CurrentUserCard />
      </div>
    </HydrationBoundary>
  );
}

async function TasksBadgeData() {
  const queryClient = getQueryClient();
  await Promise.all([prefetchTasks(queryClient), prefetchMe(queryClient)]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MyOpenTasksBadge />
    </HydrationBoundary>
  );
}

function SidebarDataSkeleton() {
  return (
    <>
      <div className="mt-6 flex flex-col gap-2 px-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="mt-auto flex items-center gap-3 px-2 py-2">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-8 flex-1" />
      </div>
    </>
  );
}

function Brand({ compact, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3", compact && "gap-2", className)}>
      <LogoMark className={cn(compact && "size-8 rounded-[10px]")} />
      {/* The compact mark drops its word on the narrowest phones (it stays the link's name). */}
      <span
        className={cn(
          "font-bold tracking-tight",
          compact ? "sr-only text-lg min-[380px]:not-sr-only" : "text-[21px]",
        )}
      >
        Pane
      </span>
    </Link>
  );
}

function SidebarContent() {
  return (
    <>
      <Brand className="mb-4 px-2 pt-2" />
      <SidebarNav
        badges={{
          tasks: (
            <Suspense fallback={null}>
              <TasksBadgeData />
            </Suspense>
          ),
        }}
      />
      <Suspense fallback={<SidebarDataSkeleton />}>
        <SidebarData />
      </Suspense>
    </>
  );
}

/** The sidebar on wide screens (lg and up). */
export function AppSidebar() {
  return (
    <aside className="glass sticky top-4 hidden h-[calc(100dvh-2rem)] w-[252px] shrink-0 flex-col rounded-panel p-3 lg:flex">
      <SidebarContent />
    </aside>
  );
}

/** On narrow screens: a menu button that slides the same sidebar in, next to the logo. */
export function AppSidebarDrawer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "glass flex items-center gap-1.5 rounded-full p-1.5 pr-3 min-[380px]:pr-4 lg:hidden",
        className,
      )}
    >
      <SidebarDrawer>
        <SidebarContent />
      </SidebarDrawer>
      <Brand compact />
    </div>
  );
}
