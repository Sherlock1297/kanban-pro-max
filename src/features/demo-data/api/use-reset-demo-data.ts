"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { bffFetch } from "@/shared/api";

/** Puts the demo workspace back to the sample data and refetches everything shown. */
export function useResetDemoData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => bffFetch("/api/demo/reset", z.null(), { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
