"use client";

import { useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { ChevronRight, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";

import { ProjectDot, projectQueries } from "@/entities/project";
import { TaskStatusIcon, taskQueries } from "@/entities/task";
import { UserAvatar, userQueries } from "@/entities/user";
import { APP_PAGES } from "@/shared/config";
import { useRouter } from "@/shared/i18n";
import { Dialog, DialogContent, DialogTitle, Kbd } from "@/shared/ui";

import { useCommandPalette } from "../model/command-palette-context";

const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-fg-muted [&_[cmdk-group-heading]]:uppercase";

const itemClass =
  "group flex cursor-default items-center gap-3 rounded-2xl px-3 py-2 outline-none data-[selected=true]:accent-fill";

function PaletteItem({
  value,
  onSelect,
  leading,
  title,
  subtitle,
}: {
  value: string;
  onSelect: () => void;
  leading: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <Command.Item value={value} onSelect={onSelect} className={itemClass}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-inset group-data-[selected=true]:bg-white/20 [&_svg]:size-[18px]">
        {leading}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        {subtitle && (
          <span className="block truncate text-xs text-fg-muted group-data-[selected=true]:text-white/85">
            {subtitle}
          </span>
        )}
      </span>
      <ChevronRight className="hidden size-4 group-data-[selected=true]:block" aria-hidden />
    </Command.Item>
  );
}

/**
 * Mounted only while searching, so the queries are created lazily. Creating them earlier
 * (even disabled) would put empty entries in the cache before the layout's
 * HydrationBoundary hydrates them, and the first client render would then mismatch the server.
 */
function EntityGroups({ onNavigate }: { onNavigate: (href: string) => void }) {
  const t = useTranslations("CommandPalette");
  const tNav = useTranslations("Nav");
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const { data: projects = [] } = useQuery(projectQueries.list());
  const { data: users = [] } = useQuery(userQueries.list());
  const projectNames = new Map(projects.map((project) => [project.id, project.name]));

  return (
    <>
      {tasks.length > 0 && (
        <Command.Group heading={t("tasks")} className={groupClass}>
          {tasks.map((task) => (
            <PaletteItem
              key={task.id}
              value={`task ${task.title} ${task.id}`}
              onSelect={() => onNavigate(`/tasks?task=${encodeURIComponent(task.id)}`)}
              leading={<TaskStatusIcon status={task.status} />}
              title={task.title}
              subtitle={projectNames.get(task.projectId)}
            />
          ))}
        </Command.Group>
      )}

      {projects.length > 0 && (
        <Command.Group heading={t("projects")} className={groupClass}>
          {projects.map((project) => (
            <PaletteItem
              key={project.id}
              value={`project ${project.name}`}
              onSelect={() => onNavigate(`/projects/${project.id}`)}
              leading={<ProjectDot color={project.color} className="size-2.5" />}
              title={project.name}
              subtitle={tNav("projects")}
            />
          ))}
        </Command.Group>
      )}

      {users.length > 0 && (
        <Command.Group heading={t("people")} className={groupClass}>
          {users.map((user) => (
            <PaletteItem
              key={user.id}
              value={`person ${user.name} ${user.role}`}
              onSelect={() => onNavigate("/team")}
              leading={<UserAvatar user={user} size="sm" />}
              title={user.name}
              subtitle={user.role}
            />
          ))}
        </Command.Group>
      )}
    </>
  );
}

export type PaletteAction = {
  id: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  onSelect: () => void;
};

type CommandPaletteProps = {
  /** Commands from other features (e.g. "New task"), injected by the app layer. */
  actions?: readonly PaletteAction[];
};

export function CommandPalette({ actions = [] }: CommandPaletteProps) {
  const t = useTranslations("CommandPalette");
  const tNav = useTranslations("Nav");
  const router = useRouter();
  const { open, setOpen } = useCommandPalette();
  const [search, setSearch] = useState("");

  const close = () => {
    setOpen(false);
    setSearch("");
  };
  const go = (href: string) => {
    close();
    router.push(href);
  };
  const searching = search.trim().length > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setSearch("");
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="top-[7rem] w-[min(680px,calc(100vw-2rem))] border-0 bg-transparent shadow-none backdrop-blur-none"
      >
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <Command label={t("title")} loop className="flex flex-col gap-2.5">
          <div className="glass flex h-16 items-center gap-3 rounded-full bg-surface-strong px-5 shadow-pop">
            <Search className="size-5 text-fg-muted" aria-hidden />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder={t("placeholder")}
              className="h-full flex-1 bg-transparent text-xl outline-none placeholder:text-fg-muted"
            />
            <Kbd>esc</Kbd>
          </div>

          <Command.List className="glass max-h-[min(60vh,520px)] overflow-y-auto rounded-panel bg-surface-strong p-2 shadow-pop">
            <Command.Empty className="px-3 py-6 text-center text-sm text-fg-muted">
              {t("noResults")}
            </Command.Empty>

            <Command.Group heading={t("pages")} className={groupClass}>
              {APP_PAGES.map(({ key, href, icon: Icon }) => (
                <PaletteItem
                  key={key}
                  value={`page ${tNav(key)}`}
                  onSelect={() => go(href)}
                  leading={<Icon />}
                  title={tNav(key)}
                  subtitle={t("goToPage")}
                />
              ))}
            </Command.Group>

            {actions.length > 0 && (
              <Command.Group heading={t("actions")} className={groupClass}>
                {actions.map((action) => (
                  <PaletteItem
                    key={action.id}
                    value={`action ${action.title}`}
                    onSelect={() => {
                      close();
                      action.onSelect();
                    }}
                    leading={action.icon}
                    title={action.title}
                    subtitle={action.subtitle}
                  />
                ))}
              </Command.Group>
            )}

            {searching && <EntityGroups onNavigate={go} />}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
