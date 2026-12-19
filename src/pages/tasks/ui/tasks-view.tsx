"use client";

import { useQuery } from "@tanstack/react-query";
import { Kanban, List, Plus } from "lucide-react";
import { useTimeZone, useTranslations } from "next-intl";
import { useMemo } from "react";

import { TaskBoard } from "@/widgets/task-board";
import { TaskDrawer } from "@/widgets/task-drawer";
import { TaskList } from "@/widgets/task-list";
import { useCreateTask } from "@/features/task-create";
import { TaskFiltersBar, useFilteredTasks, useTaskFilters } from "@/features/task-filters";
import { type TaskSort, getTaskStats, taskQueries } from "@/entities/task";
import { useToday, useUrlState } from "@/shared/lib";
import { Button, PageHeader, SegmentedControl, StatTile } from "@/shared/ui";

type TasksViewMode = "board" | "list";

export function TasksView() {
  const t = useTranslations("Tasks");
  const tNav = useTranslations("Nav");
  const today = useToday();
  const timeZone = useTimeZone() ?? "UTC";
  const [searchParams, setSearchParams] = useUrlState();
  const { filters } = useTaskFilters();
  const { openCreateTask } = useCreateTask();

  // Defaults are left out of the URL: `/tasks` is the board sorted by due date.
  const view: TasksViewMode = searchParams.get("view") === "list" ? "list" : "board";
  const sort: TaskSort = searchParams.get("sort") === "priority" ? "priority" : "due";

  const { data: tasks = [] } = useQuery(taskQueries.list());
  const filteredTasks = useFilteredTasks(tasks);
  const stats = useMemo(() => getTaskStats(tasks, today, timeZone), [tasks, today, timeZone]);

  return (
    <>
      <PageHeader
        title={tNav("tasks")}
        subtitle={t("subtitle", { open: stats.open, projects: stats.openProjects })}
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex-1">
          <StatTile label={t("stats.open")} value={stats.open} />
          <StatTile label={t("stats.dueThisWeek")} value={stats.dueThisWeek} />
          <StatTile label={t("stats.overdue")} value={stats.overdue} />
          <StatTile label={t("stats.doneThisWeek")} value={stats.doneThisWeek} />
        </div>
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <SegmentedControl
            aria-label={t("view.label")}
            value={view}
            onValueChange={(next) => setSearchParams({ view: next === "board" ? null : next })}
            options={[
              { value: "board", label: t("view.board"), icon: <Kanban aria-hidden /> },
              { value: "list", label: t("view.list"), icon: <List aria-hidden /> },
            ]}
          />
          <Button
            variant="primary"
            size="lg"
            onClick={() => openCreateTask({ projectId: filters.projectId ?? undefined })}
          >
            <Plus aria-hidden />
            {t("newTask")}
          </Button>
        </div>
      </div>

      <TaskFiltersBar />

      {view === "board" ? (
        <TaskBoard tasks={filteredTasks} />
      ) : (
        <TaskList
          tasks={filteredTasks}
          sort={sort}
          onSortChange={(next) => setSearchParams({ sort: next === "due" ? null : next })}
        />
      )}

      <TaskDrawer />
    </>
  );
}
