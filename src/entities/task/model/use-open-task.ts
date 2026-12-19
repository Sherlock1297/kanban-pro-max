"use client";

import { useCallback } from "react";

import { useUrlState } from "@/shared/lib";

/** Query parameter of the task shown in the detail drawer: `/tasks?task=<id>`. */
export const OPEN_TASK_PARAM = "task";

/** The task drawer lives in the URL, so a reload keeps it open and the link can be shared. */
export function useOpenTask() {
  const [searchParams, setSearchParams] = useUrlState();

  const openTask = useCallback(
    (taskId: string) => setSearchParams({ [OPEN_TASK_PARAM]: taskId }),
    [setSearchParams],
  );
  const closeTask = useCallback(
    () => setSearchParams({ [OPEN_TASK_PARAM]: null }),
    [setSearchParams],
  );

  return { openTaskId: searchParams.get(OPEN_TASK_PARAM), openTask, closeTask };
}
