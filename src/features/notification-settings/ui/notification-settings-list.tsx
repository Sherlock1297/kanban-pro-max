"use client";

import { useQuery } from "@tanstack/react-query";
import { AtSign, Calendar, Flag, Inbox, Timer } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { type NotificationSetting, notificationQueries } from "@/entities/notification";
import { SettingRow, Switch, type Tone } from "@/shared/ui";

import { useUpdateNotificationSettings } from "../api/use-update-notification-settings";

const ROWS: { key: NotificationSetting; icon: ReactNode; tone: Tone }[] = [
  { key: "mentions", icon: <AtSign />, tone: "blue" },
  { key: "dueDates", icon: <Flag />, tone: "orange" },
  { key: "meetings", icon: <Calendar />, tone: "pink" },
  { key: "dailyDigest", icon: <Inbox />, tone: "teal" },
  { key: "focusFinished", icon: <Timer />, tone: "purple" },
];

/** Settings → Notifications: what the backend may notify the signed-in user about. */
export function NotificationSettingsList() {
  const t = useTranslations("Settings.notifications");
  const format = (key: NotificationSetting) => ({
    title: t(`${key}.title`),
    description: t(`${key}.description`),
  });
  const { data: settings } = useQuery(notificationQueries.settings());
  const { mutate: update } = useUpdateNotificationSettings();

  return (
    <div className="flex flex-col divide-y divide-line">
      {ROWS.map(({ key, icon, tone }) => (
        <SettingRow
          key={key}
          icon={icon}
          tone={tone}
          {...format(key)}
          control={({ labelId, descriptionId }) => (
            <Switch
              aria-labelledby={labelId}
              aria-describedby={descriptionId}
              checked={settings?.[key] ?? false}
              disabled={!settings}
              onCheckedChange={(checked) => update({ [key]: checked })}
            />
          )}
        />
      ))}
    </div>
  );
}
