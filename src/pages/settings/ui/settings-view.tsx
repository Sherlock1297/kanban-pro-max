"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell, Briefcase, ChevronRight, Database, Mail, Palette, Timer, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { AppearanceSettings } from "@/features/appearance";
import { ExportTasksRow, ResetDemoDataRow } from "@/features/demo-data";
import { FocusSettings } from "@/features/focus-timer";
import { NotificationSettingsList } from "@/features/notification-settings";
import { UserAvatar, userQueries } from "@/entities/user";
import { cn } from "@/shared/lib";
import { IconTile, PageHeader, Panel, PanelHeader, SettingRow, type Tone } from "@/shared/ui";

const SECTIONS = ["profile", "notifications", "appearance", "focus", "data"] as const;
type Section = (typeof SECTIONS)[number];

const SECTION_ICONS: Record<Section, { icon: ReactNode; tone: Tone }> = {
  profile: { icon: <User />, tone: "blue" },
  notifications: { icon: <Bell />, tone: "pink" },
  appearance: { icon: <Palette />, tone: "purple" },
  focus: { icon: <Timer />, tone: "orange" },
  data: { icon: <Database />, tone: "teal" },
};

/**
 * The first section of the lowest row that has reached the top third of the viewport;
 * at the very bottom of the page, of the lowest row in view.
 */
function sectionAtTop(): Section {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const threshold = atBottom ? window.innerHeight : window.innerHeight / 3;
  let current: { section: Section; top: number } = { section: SECTIONS[0], top: -Infinity };
  for (const section of SECTIONS) {
    const top = document.getElementById(section)?.getBoundingClientRect().top;
    // Sections side by side share a top: the first (left) one wins.
    if (top !== undefined && top <= threshold && top > current.top + 1) {
      current = { section, top };
    }
  }
  return current.section;
}

/**
 * Scroll spy for the side menu. A section picked in the menu stays current until the
 * user scrolls by hand: the last sections may never reach the top of the page.
 */
function useActiveSection(): [Section, (section: Section) => void] {
  const [active, setActive] = useState<Section>("profile");
  const picked = useRef(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (picked.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(sectionAtTop()));
    };
    const release = () => {
      picked.current = false;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    for (const event of ["wheel", "touchmove", "keydown"] as const) {
      window.addEventListener(event, release, { passive: true });
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      for (const event of ["wheel", "touchmove", "keydown"] as const) {
        window.removeEventListener(event, release);
      }
    };
  }, []);

  const pick = useCallback((section: Section) => {
    picked.current = true;
    setActive(section);
  }, []);

  return [active, pick];
}

function SettingsSection({
  id,
  title,
  description,
  className,
  children,
}: {
  id: Section;
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Panel id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-24", className)}>
      <PanelHeader title={<span id={`${id}-title`}>{title}</span>} description={description} />
      <div className="mt-2">{children}</div>
    </Panel>
  );
}

function ProfileDetails() {
  const t = useTranslations("Settings.profile");
  const { data: me } = useQuery(userQueries.me());
  if (!me) return null;

  const rows = [
    { key: "name", icon: <User />, tone: "blue", value: me.name },
    { key: "email", icon: <Mail />, tone: "purple", value: me.email },
    { key: "role", icon: <Briefcase />, tone: "teal", value: me.role },
  ] as const;

  return (
    <>
      <div className="flex items-center gap-4 border-b border-line pt-2 pb-5">
        <UserAvatar user={me} size="xl" showStatus />
        <div className="min-w-0">
          <p className="text-[26px] leading-tight font-bold tracking-tight">{me.name}</p>
          <p className="text-[15px] text-fg-muted">{me.role}</p>
          <p className="text-[13px] text-fg-muted">{me.email}</p>
        </div>
      </div>
      <div className="flex flex-col divide-y divide-line">
        {rows.map(({ key, icon, tone, value }) => (
          <SettingRow
            key={key}
            icon={icon}
            tone={tone}
            title={t(key)}
            control={() => <span className="truncate text-[15px] text-fg-muted">{value}</span>}
          />
        ))}
      </div>
    </>
  );
}

export function SettingsView() {
  const t = useTranslations("Settings");
  const { data: me } = useQuery(userQueries.me());
  const [active, setActive] = useActiveSection();

  const goTo = (section: Section) => {
    setActive(section);
    document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(history.state, "", `#${section}`);
  };

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <nav
          aria-label={t("sections")}
          className="glass sticky top-24 hidden rounded-panel p-3 xl:block"
        >
          {me && (
            <div className="flex items-center gap-3 border-b border-line px-2 pt-1 pb-4">
              <UserAvatar user={me} size="md" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{me.name}</p>
                <p className="truncate text-[13px] text-fg-muted">{me.email}</p>
              </div>
            </div>
          )}
          <ul className="mt-2 flex flex-col gap-1">
            {SECTIONS.map((section) => (
              <li key={section}>
                <a
                  href={`#${section}`}
                  aria-current={active === section ? "true" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    goTo(section);
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-2.5 py-2.5 text-[15px] font-medium transition hover:bg-inset",
                    active === section && "bg-surface-strong shadow-panel hover:bg-surface-strong",
                  )}
                >
                  <IconTile tone={SECTION_ICONS[section].tone}>
                    {SECTION_ICONS[section].icon}
                  </IconTile>
                  <span className="flex-1">{t(`${section}.title`)}</span>
                  <ChevronRight
                    aria-hidden
                    className={cn("size-4 text-fg-muted", active === section && "text-accent")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
          <SettingsSection
            id="profile"
            title={t("profile.title")}
            description={t("profile.description")}
          >
            <ProfileDetails />
          </SettingsSection>
          <SettingsSection
            id="notifications"
            title={t("notifications.title")}
            description={t("notifications.description")}
          >
            <NotificationSettingsList />
          </SettingsSection>
          <SettingsSection
            id="appearance"
            title={t("appearance.title")}
            description={t("appearance.description")}
            className="md:col-span-2"
          >
            <AppearanceSettings />
          </SettingsSection>
          <SettingsSection id="focus" title={t("focus.title")} description={t("focus.description")}>
            <FocusSettings />
          </SettingsSection>
          <SettingsSection id="data" title={t("data.title")} description={t("data.description")}>
            <div className="flex flex-col divide-y divide-line">
              <ExportTasksRow />
              <ResetDemoDataRow />
            </div>
          </SettingsSection>
        </div>
      </div>
    </>
  );
}
