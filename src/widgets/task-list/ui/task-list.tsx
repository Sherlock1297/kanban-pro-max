import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";

import { TaskDoneToggle } from "@/features/task-edit";
import { ProjectChip, projectQueries } from "@/entities/project";
import {
  TASK_STATUSES,
  type Task,
  type TaskSort,
  type TaskStatus,
  TaskDueDate,
  TaskPriorityBadge,
  TaskStatusIcon,
  compareTasks,
  useOpenTask,
} from "@/entities/task";
import { UserAvatar, userQueries } from "@/entities/user";
import { cn, useById } from "@/shared/lib";
import { CountBadge, Panel, PanelHeader, SegmentedControl } from "@/shared/ui";

// Narrow screens keep the title, due date and assignee; project and priority join from md.
const ROW_GRID =
  "grid grid-cols-[auto_minmax(0,1fr)_auto_2rem] items-center gap-3 md:grid-cols-[auto_minmax(0,1fr)_11rem_7rem_6rem_2rem] md:gap-4";

function TaskGroup({ status, tasks }: { status: TaskStatus; tasks: Task[] }) {
  const t = useTranslations("Tasks.list");
  const tStatus = useTranslations("Task.status");
  const [expanded, setExpanded] = useState(true);
  const listId = useId();
  const { openTask } = useOpenTask();
  const projects = useById(useQuery(projectQueries.list()).data);
  const users = useById(useQuery(userQueries.list()).data);

  return (
    <section>
      <h3>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-label={t("toggleGroup", { status: tStatus(status) })}
          onClick={() => setExpanded((value) => !value)}
          className="flex items-center gap-2.5 rounded-full py-2 pr-3 text-[15px] font-semibold"
        >
          <ChevronDown
            aria-hidden
            className={cn("size-4 text-fg-muted transition", !expanded && "-rotate-90")}
          />
          <TaskStatusIcon status={status} />
          <span>{tStatus(status)}</span>
          <CountBadge>{tasks.length}</CountBadge>
        </button>
      </h3>

      <ul id={listId} hidden={!expanded}>
        {tasks.map((task) => {
          const project = projects.get(task.projectId);
          const assignee = users.get(task.assigneeId);
          return (
            <li key={task.id} className={cn(ROW_GRID, "border-b border-line py-2.5 last:border-0")}>
              <TaskDoneToggle task={task} />
              <button
                type="button"
                onClick={() => openTask(task.id)}
                className={cn(
                  "truncate text-left text-base font-medium outline-none hover:underline focus-visible:underline",
                  task.status === "done" && "text-fg-muted",
                )}
              >
                {task.title}
              </button>
              <span className="hidden min-w-0 md:block">
                {project && <ProjectChip project={project} />}
              </span>
              <TaskDueDate task={task} />
              <span className="hidden md:block">
                <TaskPriorityBadge priority={task.priority} />
              </span>
              {assignee ? <UserAvatar user={assignee} size="sm" /> : <span />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type TaskListProps = {
  tasks: Task[];
  sort: TaskSort;
  onSortChange: (sort: TaskSort) => void;
};

/** All tasks grouped by status, sorted by due date or priority. */
export function TaskList({ tasks, sort, onSortChange }: TaskListProps) {
  const t = useTranslations("Tasks");

  const groups = useMemo(() => {
    const compare = compareTasks(sort);
    return TASK_STATUSES.map((status) => ({
      status,
      tasks: tasks.filter((task) => task.status === status).sort(compare),
    })).filter((group) => group.tasks.length > 0);
  }, [tasks, sort]);

  return (
    <Panel className="flex flex-col gap-3">
      <PanelHeader
        title={t("list.title")}
        description={t("list.count", { count: tasks.length })}
        action={
          <SegmentedControl
            aria-label={t("list.sortLabel")}
            size="sm"
            value={sort}
            onValueChange={onSortChange}
            options={[
              { value: "due", label: t("list.sortDue") },
              { value: "priority", label: t("list.sortPriority") },
            ]}
          />
        }
      />
      {groups.length === 0 ? (
        <p className="py-10 text-center text-fg-muted">{t("empty")}</p>
      ) : (
        groups.map((group) => <TaskGroup key={group.status} {...group} />)
      )}
    </Panel>
  );
}
