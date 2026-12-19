"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Flag, Folder, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { ProjectDot, projectQueries } from "@/entities/project";
import { TASK_PRIORITIES, type TaskPriority } from "@/entities/task";
import { UserAvatar, userQueries } from "@/entities/user";
import { cn } from "@/shared/lib";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui";

import { useTaskFilters } from "../model/task-filters";

const ALL = "all";

const pillClass = (active: boolean) =>
  cn(
    "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition outline-none",
    "focus-visible:ring-2 focus-visible:ring-accent [&_svg]:size-4",
    active ? "bg-accent-soft text-accent" : "bg-inset hover:bg-inset-strong",
  );

function ProjectFilter() {
  const t = useTranslations("TaskFilters");
  const { filters, setFilters } = useTaskFilters();
  const { data: projects = [] } = useQuery(projectQueries.list());
  const selected = projects.find((project) => project.id === filters.projectId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={pillClass(Boolean(selected))}>
        <Folder aria-hidden />
        {selected?.name ?? t("allProjects")}
        <ChevronDown aria-hidden className="text-fg-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={filters.projectId ?? ALL}
          onValueChange={(value) => setFilters({ projectId: value === ALL ? null : value })}
        >
          <DropdownMenuRadioItem value={ALL}>{t("allProjects")}</DropdownMenuRadioItem>
          {projects.map((project) => (
            <DropdownMenuRadioItem key={project.id} value={project.id}>
              <ProjectDot color={project.color} />
              {project.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PriorityFilter() {
  const t = useTranslations("TaskFilters");
  const tPriority = useTranslations("Task.priority");
  const { filters, setFilters } = useTaskFilters();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={pillClass(Boolean(filters.priority))}>
        <Flag aria-hidden />
        {filters.priority ? tPriority(filters.priority) : t("anyPriority")}
        <ChevronDown aria-hidden className="text-fg-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={filters.priority ?? ALL}
          onValueChange={(value) =>
            setFilters({ priority: value === ALL ? null : (value as TaskPriority) })
          }
        >
          <DropdownMenuRadioItem value={ALL}>{t("anyPriority")}</DropdownMenuRadioItem>
          {[...TASK_PRIORITIES].reverse().map((priority) => (
            <DropdownMenuRadioItem key={priority} value={priority}>
              {tPriority(priority)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MineToggle() {
  const t = useTranslations("TaskFilters");
  const { filters, setFilters } = useTaskFilters();
  const { data: me } = useQuery(userQueries.me());

  return (
    <button
      type="button"
      aria-pressed={filters.mine}
      onClick={() => setFilters({ mine: !filters.mine })}
      className={cn(pillClass(filters.mine), "pl-1.5")}
    >
      {me && <UserAvatar user={me} size="xs" className="[&>span]:ring-0" />}
      {t("mineOnly")}
    </button>
  );
}

function SearchFilter() {
  const t = useTranslations("TaskFilters");
  const { filters, setFilters } = useTaskFilters();
  const inputId = useId();

  return (
    <div className="relative min-w-0 flex-1 basis-full md:basis-0">
      <label htmlFor={inputId} className="sr-only">
        {t("search")}
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-muted"
      />
      <input
        id={inputId}
        type="search"
        value={filters.query}
        onChange={(event) => setFilters({ query: event.target.value })}
        placeholder={t("search")}
        autoComplete="off"
        className="h-10 w-full rounded-full bg-inset pr-4 pl-10 text-[15px] outline-none placeholder:text-fg-muted focus-visible:ring-2 focus-visible:ring-accent"
      />
    </div>
  );
}

export function TaskFiltersBar() {
  const t = useTranslations("TaskFilters");

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="glass flex flex-wrap items-center gap-2 rounded-[26px] p-1.5 md:flex-nowrap md:rounded-full"
    >
      {/* Phones: the pills share one row that scrolls sideways, the search goes below. */}
      <div className="flex min-w-0 basis-full gap-2 overflow-x-auto [scrollbar-width:none] md:contents">
        <ProjectFilter />
        <MineToggle />
        <PriorityFilter />
      </div>
      <SearchFilter />
    </div>
  );
}
