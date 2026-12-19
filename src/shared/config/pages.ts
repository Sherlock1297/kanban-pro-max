import {
  Calendar,
  ChartNoAxesColumn,
  Folder,
  House,
  type LucideIcon,
  Settings,
  SquareCheck,
  UsersRound,
} from "lucide-react";

export type AppPageKey =
  "home" | "tasks" | "calendar" | "projects" | "insights" | "team" | "settings";

export type AppPage = {
  key: AppPageKey;
  href: `/${string}`;
  icon: LucideIcon;
};

/** Top-level sections. Labels live in `messages/*.json` → `Nav.<key>`. */
export const APP_PAGES: readonly AppPage[] = [
  { key: "home", href: "/", icon: House },
  { key: "tasks", href: "/tasks", icon: SquareCheck },
  { key: "calendar", href: "/calendar", icon: Calendar },
  { key: "projects", href: "/projects", icon: Folder },
  { key: "insights", href: "/insights", icon: ChartNoAxesColumn },
  { key: "team", href: "/team", icon: UsersRound },
  { key: "settings", href: "/settings", icon: Settings },
];

export function isPageActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
