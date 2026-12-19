"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { ProjectDot, projectQueries } from "@/entities/project";
import { UserAvatar, userQueries } from "@/entities/user";
import { isPageActive } from "@/shared/config";
import { Link, usePathname } from "@/shared/i18n";
import { cn } from "@/shared/lib";

export function PinnedProjects() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const { data: projects = [] } = useQuery(projectQueries.list());
  const pinned = projects.filter((project) => project.pinned);

  if (pinned.length === 0) return null;

  return (
    <section aria-labelledby="pinned-heading" className="mt-6">
      <h2
        id="pinned-heading"
        className="px-4 pb-2 text-xs font-semibold tracking-wide text-fg-muted uppercase"
      >
        {t("pinned")}
      </h2>
      <ul className="flex flex-col gap-1">
        {pinned.map((project) => {
          const href = `/projects/${project.id}`;
          const active = isPageActive(pathname, href);
          return (
            <li key={project.id}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-2xl px-4 text-[15px] transition",
                  active ? "bg-inset-strong font-medium" : "text-fg/80 hover:bg-inset",
                )}
              >
                <ProjectDot color={project.color} />
                <span className="truncate">{project.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CurrentUserCard() {
  const { data: me } = useQuery(userQueries.me());
  if (!me) return null;

  return (
    <Link
      href="/settings"
      className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-inset"
    >
      <UserAvatar user={me} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{me.name}</span>
        <span className="block truncate text-[13px] text-fg-muted">{me.role}</span>
      </span>
      <ChevronDown className="size-4 text-fg-muted" aria-hidden />
    </Link>
  );
}
