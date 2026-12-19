"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ReactNode } from "react";

import { getQueryClient } from "@/shared/api";

export function QueryProvider({ children }: { children: ReactNode }) {
  // No useState here: getQueryClient() returns a browser singleton, which stays stable
  // even if React suspends and throws away this component during the first render.
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Tree-shaken out of production builds. */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
