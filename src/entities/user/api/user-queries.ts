import { queryOptions } from "@tanstack/react-query";

import { bffFetch } from "@/shared/api";

import { userListSchema, userSchema } from "../model/user";

export const userKeys = {
  all: ["users"] as const,
  me: () => [...userKeys.all, "me"] as const,
  list: () => [...userKeys.all, "list"] as const,
};

export const userQueries = {
  me: () =>
    queryOptions({
      queryKey: userKeys.me(),
      queryFn: ({ signal }) => bffFetch("/api/me", userSchema, { signal }),
      staleTime: Infinity,
    }),
  list: () =>
    queryOptions({
      queryKey: userKeys.list(),
      queryFn: ({ signal }) => bffFetch("/api/users", userListSchema, { signal }),
      staleTime: 5 * 60 * 1000,
    }),
};
