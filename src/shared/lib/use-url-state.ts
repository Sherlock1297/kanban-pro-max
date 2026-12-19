"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

// `useSearchParams` is typed as nullable because a `pages/` directory exists (Pages Router compat).
const EMPTY_PARAMS: Pick<URLSearchParams, "get" | "has" | "toString"> = new URLSearchParams();

type SearchParamUpdates = Record<string, string | null | undefined>;

type UpdateOptions = {
  /** `push` adds a history entry (Back undoes it); `replace` does not. */
  history?: "push" | "replace";
};

/**
 * UI state kept in the URL (filters, view, open item) so it survives reloads and can be shared.
 * Updates use the native History API: Next.js syncs it with `useSearchParams`
 * without a server round trip.
 */
export function useUrlState() {
  const searchParams = useSearchParams() ?? EMPTY_PARAMS;

  const setSearchParams = useCallback(
    (updates: SearchParamUpdates, { history = "replace" }: UpdateOptions = {}) => {
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") params.delete(key);
        else params.set(key, value);
      }
      const query = params.toString();
      const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
      if (history === "push") window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    },
    [],
  );

  return [searchParams, setSearchParams] as const;
}
