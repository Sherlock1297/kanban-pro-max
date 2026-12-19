import type { ReactNode } from "react";

import { AppSidebar, AppSidebarDrawer } from "@/widgets/app-sidebar";
import { AppTopbar } from "@/widgets/app-topbar";
import { FocusIsland } from "@/features/focus-timer";

import { AppCommandPalette } from "./app-command-palette";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mx-auto flex min-h-dvh max-w-[1880px] gap-8 p-3 sm:p-4 xl:px-12">
        <AppSidebar />
        <div className="relative min-w-0 flex-1 pb-24 xl:pb-10">
          {/*
           * Sticky row on top of the page. From xl it has zero height, so the topbar (and the
           * focus island) float over the page header; below xl it takes its own row.
           */}
          <div className="sticky top-3 z-30 mb-5 flex items-start justify-end gap-3 sm:top-4 xl:mb-0 xl:h-0">
            <AppSidebarDrawer className="mr-auto" />
            {/* Below xl the island floats at the bottom of the screen instead. */}
            <div className="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center *:pointer-events-auto xl:pointer-events-auto xl:static xl:contents">
              <FocusIsland />
            </div>
            <AppTopbar />
          </div>
          {children}
        </div>
      </div>
      <AppCommandPalette />
    </>
  );
}
