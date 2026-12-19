import { useMemo } from "react";

/** Memoized `id → item` lookup for a list (e.g. users or projects from a query). */
export function useById<T extends { id: string }>(items: readonly T[] | undefined) {
  return useMemo(() => new Map((items ?? []).map((item) => [item.id, item])), [items]);
}
