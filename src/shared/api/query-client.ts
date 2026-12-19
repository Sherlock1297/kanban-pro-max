import {
  QueryClient,
  defaultShouldDehydrateQuery,
  environmentManager,
} from "@tanstack/react-query";

import { ApiError } from "./api-error";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // With SSR keep staleTime above 0 to avoid refetching right after hydration.
        staleTime: 60 * 1000,
        // Do not retry client errors (4xx): they will not fix themselves.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) && failureCount < 2,
      },
      dehydrate: {
        // Also dehydrate pending queries so prefetches can be streamed.
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === "pending",
        // Let Next.js handle server errors (e.g. dynamic API usage) itself.
        shouldRedactErrors: () => false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a new client per call (per request), so data is never shared between users.
 * Browser: a singleton, so the client survives React suspending during the first render.
 */
export function getQueryClient() {
  if (environmentManager.isServer()) return makeQueryClient();
  return (browserQueryClient ??= makeQueryClient());
}
