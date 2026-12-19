"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock, Mail, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { ProjectDot, projectQueries } from "@/entities/project";
import {
  OPEN_TASK_PARAM,
  TaskDueDate,
  compareTasks,
  getWorkload,
  isTaskOpen,
  taskQueries,
} from "@/entities/task";
import {
  OPEN_PERSON_PARAM,
  TeamChip,
  type User,
  UserAvatar,
  UserStatusLabel,
  useLocalTime,
  useOpenPerson,
  userQueries,
} from "@/entities/user";
import { useById, useUrlState } from "@/shared/lib";
import { Button, InfoTile, Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui";

function PersonDetails({ user, me }: { user: User; me: User }) {
  const t = useTranslations("PersonDrawer");
  const format = useFormatter();
  const [, setSearchParams] = useUrlState();
  const { time, relation } = useLocalTime(user, me);
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const projectsById = useById(useQuery(projectQueries.list()).data);
  const workload = getWorkload(tasks)(user.id);
  const openTasks = tasks
    .filter((task) => task.assigneeId === user.id && isTaskOpen(task))
    .sort(compareTasks("due"));

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <TeamChip team={user.team} />
        <SheetClose asChild>
          <Button size="icon" aria-label={t("close")}>
            <X aria-hidden />
          </Button>
        </SheetClose>
      </div>

      <div className="flex items-center gap-4">
        <UserAvatar user={user} size="xl" showStatus />
        <div className="flex min-w-0 flex-col">
          <SheetTitle className="text-[28px] leading-tight font-bold tracking-tight">
            {user.name}
          </SheetTitle>
          <p className="text-[15px] text-fg-muted">{user.role}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2.5">
        <InfoTile label={t("status")}>
          <UserStatusLabel status={user.status} className="text-[15px] text-fg" />
        </InfoTile>
        <InfoTile label={t("localTime")}>
          <Clock aria-hidden className="size-4 shrink-0" />
          <span className="truncate" title={`${user.city} · ${relation}`}>
            {time} · {user.city}
          </span>
        </InfoTile>
        <InfoTile label={t("email")}>
          <a href={`mailto:${user.email}`} className="truncate text-accent hover:underline">
            {user.email}
          </a>
        </InfoTile>
        <InfoTile label={t("workload")}>
          <span className="tabular-nums">
            {t("load", { hours: format.number(workload.hours), capacity: user.capacityHours })}
          </span>
        </InfoTile>
      </dl>

      <section className="flex flex-col gap-2">
        <h3 className="text-[15px] font-semibold">{t("openTasks", { count: openTasks.length })}</h3>
        {openTasks.length > 0 ? (
          <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-tile bg-inset">
            {openTasks.map((task) => {
              const project = projectsById.get(task.projectId);
              return (
                <li
                  key={task.id}
                  className="relative flex items-center gap-3 px-3.5 py-2.5 hover:bg-inset-strong/60"
                >
                  {project && <ProjectDot color={project.color} />}
                  {/* Opening a task swaps this drawer for the task drawer. */}
                  <button
                    type="button"
                    onClick={() =>
                      setSearchParams({ [OPEN_PERSON_PARAM]: null, [OPEN_TASK_PARAM]: task.id })
                    }
                    className="min-w-0 flex-1 truncate text-left text-[15px] font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
                  >
                    {task.title}
                  </button>
                  <TaskDueDate task={task} />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-fg-muted">{t("noTasks")}</p>
        )}
      </section>

      {user.id !== me.id && (
        <Button asChild variant="primary" size="lg" className="self-start">
          <a href={`mailto:${user.email}`}>
            <Mail aria-hidden />
            {t("sendEmail")}
          </a>
        </Button>
      )}
    </div>
  );
}

/** Profile panel for the person in `?person=<id>`. */
export function PersonDrawer() {
  const { openPersonId, closePerson } = useOpenPerson();
  const usersById = useById(useQuery(userQueries.list()).data);
  const { data: me } = useQuery(userQueries.me());
  const user = openPersonId ? usersById.get(openPersonId) : undefined;

  return (
    <Sheet open={Boolean(user && me)} onOpenChange={(open) => !open && closePerson()}>
      {user && me && (
        <SheetContent aria-describedby={undefined}>
          <PersonDetails user={user} me={me} />
        </SheetContent>
      )}
    </Sheet>
  );
}
