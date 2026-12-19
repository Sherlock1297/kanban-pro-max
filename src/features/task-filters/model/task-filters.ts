"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useDeferredValue, useMemo } from "react";

import { projectQueries } from "@/entities/project";
import { TASK_PRIORITIES, type Task, type TaskPriority } from "@/entities/task";
import { userQueries } from "@/entities/user";
import { useById, useUrlState } from "@/shared/lib";

export type TaskFilters = {
  projectId: string | null;
  mine: boolean;
  priority: TaskPriority | null;
  query: string;
};

const isPriority = (value: string | null): value is TaskPriority =>
  TASK_PRIORITIES.includes(value as TaskPriority);

/** Filters live in the URL: `?project=tide&mine=1&priority=high&q=sync`. */
export function useTaskFilters() {
  const [searchParams, setSearchParams] = useUrlState();
  const priority = searchParams.get("priority");

  const filters: TaskFilters = {
    projectId: searchParams.get("project"),
    mine: searchParams.get("mine") === "1",
    priority: isPriority(priority) ? priority : null,
    query: searchParams.get("q") ?? "",
  };

  const setFilters = useCallback(
    (next: Partial<TaskFilters>) =>
      setSearchParams({
        ...("projectId" in next && { project: next.projectId }),
        ...("mine" in next && { mine: next.mine ? "1" : null }),
        ...("priority" in next && { priority: next.priority }),
        ...("query" in next && { q: next.query }),
      }),
    [setSearchParams],
  );

  return { filters, setFilters };
}

/** Tasks that match the URL filters. Text search covers title, project and assignee names. */
export function useFilteredTasks(tasks: Task[]) {
  const { filters } = useTaskFilters();
  const query = useDeferredValue(filters.query.trim().toLocaleLowerCase());
  const projects = useById(useQuery(projectQueries.list()).data);
  const users = useById(useQuery(userQueries.list()).data);
  const meId = useQuery(userQueries.me()).data?.id;
  const { projectId, mine, priority } = filters;

  return useMemo(
    () =>
      tasks.filter((task) => {
        if (projectId && task.projectId !== projectId) return false;
        if (mine && task.assigneeId !== meId) return false;
        if (priority && task.priority !== priority) return false;
        if (!query) return true;
        return [task.title, projects.get(task.projectId)?.name, users.get(task.assigneeId)?.name]
          .filter(Boolean)
          .some((text) => text!.toLocaleLowerCase().includes(query));
      }),
    [tasks, projectId, mine, meId, priority, query, projects, users],
  );
}
