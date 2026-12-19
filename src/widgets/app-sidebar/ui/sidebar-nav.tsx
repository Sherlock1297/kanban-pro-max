"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, Suspense } from "react";

import { APP_PAGES, type AppPageKey, isPageActive } from "@/shared/config";
import { Link, usePathname } from "@/shared/i18n";
import { cn } from "@/shared/lib";

type NavBadges = Partial<Record<AppPageKey, ReactNode>>;

function NavList({ pathname, badges }: { pathname: string | null; badges?: NavBadges }) {
  const t = useTranslations("Nav");

  return (
    <nav aria-label={t("label")}>
      <ul className="flex flex-col gap-1">
        {APP_PAGES.map(({ key, href, icon: Icon }) => {
          const active = pathname !== null && isPageActive(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-2xl px-4 text-[15px] transition",
                  active
                    ? "bg-surface-strong font-semibold text-fg shadow-panel"
                    : "text-fg/80 hover:bg-inset hover:text-fg",
                )}
              >
                <Icon className={cn("size-[18px]", active && "text-accent")} aria-hidden />
                {t(key)}
                {badges?.[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ActiveNavList({ badges }: { badges?: NavBadges }) {
  return <NavList pathname={usePathname()} badges={badges} />;
}

/**
 * On dynamic routes the pathname is request data, so the active highlight streams in:
 * the prerendered shell shows the same links without a highlight.
 */
export function SidebarNav({ badges }: { badges?: NavBadges }) {
  return (
    <Suspense fallback={<NavList pathname={null} badges={badges} />}>
      <ActiveNavList badges={badges} />
    </Suspense>
  );
}
