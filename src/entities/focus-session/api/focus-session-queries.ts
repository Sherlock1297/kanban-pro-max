import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { type FocusSessionRange, focusSessionListSchema } from "../model/focus-session";

export const focusSessionKeys = {
  all: ["focus-sessions"] as const,
  range: ({ from, to, scope = "me" }: FocusSessionRange) =>
    [...focusSessionKeys.all, "range", scope, from, to] as const,
};

export const focusSessionQueries = {
  range: (range: FocusSessionRange) =>
    queryOptions({
      queryKey: focusSessionKeys.range(range),
      queryFn: ({ signal }) =>
        bffFetch(
          `/api/focus-sessions?${new URLSearchParams({ scope: "me", ...range })}`,
          focusSessionListSchema,
          {
            signal,
          },
        ),
    }),
};
