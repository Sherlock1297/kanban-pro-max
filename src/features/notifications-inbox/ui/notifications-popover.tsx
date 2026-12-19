"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useFormatter, useNow, useTranslations } from "next-intl";

import { type Notification, notificationQueries } from "@/entities/notification";
import { UserAvatar, userQueries } from "@/entities/user";
import { cn } from "@/shared/lib";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

import { useMarkAllRead } from "../api/use-mark-all-read";

function NotificationRow({ notification }: { notification: Notification }) {
  const t = useTranslations("Notifications");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const users = useQuery(userQueries.list());
  const actor = users.data?.find((user) => user.id === notification.actorId);
  const name = actor?.name.split(" ")[0] ?? "";
  const createdAt = new Date(notification.createdAt);

  return (
    <li className="relative flex gap-3 rounded-2xl px-3 py-2.5 pl-5">
      {!notification.read && (
        <span
          aria-hidden
          className="absolute top-1/2 left-1.5 size-1.5 -translate-y-1/2 rounded-full bg-accent"
        />
      )}
      {actor && <UserAvatar user={actor} size="md" />}
      <div className="min-w-0">
        <p className={cn("text-[15px] leading-snug", !notification.read && "font-semibold")}>
          {t(notification.kind, { name, subject: notification.subject })}
        </p>
        <time dateTime={notification.createdAt} className="text-[13px] text-fg-muted">
          {format.relativeTime(createdAt, createdAt > now ? createdAt : now)}
        </time>
      </div>
    </li>
  );
}

export function NotificationsPopover() {
  const t = useTranslations("Notifications");
  const { data: notifications = [] } = useQuery(notificationQueries.list());
  const markAllRead = useMarkAllRead();
  const hasUnread = notifications.some((notification) => !notification.read);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("open")} className="relative">
          <Bell />
          {hasUnread && (
            <span className="absolute top-2 right-2.5 size-2.5 rounded-full bg-red ring-2 ring-surface-strong">
              <span className="sr-only">{t("unread")}</span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(25rem,calc(100vw-1.5rem))] p-3">
        <div className="flex items-center justify-between px-2 pt-1 pb-2">
          <h2 className="text-[17px] font-semibold">{t("title")}</h2>
          <Button
            variant="link"
            size="sm"
            className="px-0"
            disabled={!hasUnread || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            {t("markAllRead")}
          </Button>
        </div>
        {notifications.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-fg-muted">{t("empty")}</p>
        ) : (
          <ul>
            {notifications.map((notification) => (
              <NotificationRow key={notification.id} notification={notification} />
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
