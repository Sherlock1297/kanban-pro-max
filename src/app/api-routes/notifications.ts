import "server-only";

import { updateNotificationSettingsSchema } from "@/entities/notification";
import { notificationUpstream } from "@/entities/notification/server";
import { userUpstream } from "@/entities/user/server";
import { parseJsonBody, withBffErrorHandling } from "@/shared/api/server";

/** GET /api/notifications — newest first. */
export const getNotifications = withBffErrorHandling(async (request: Request) =>
  Response.json(await notificationUpstream.list(request.signal)),
);

/**
 * POST /api/notifications/read-all
 * The upstream has no bulk endpoint, so the BFF fans out one PATCH per unread item.
 */
export const markAllNotificationsRead = withBffErrorHandling(async () => {
  const unread = (await notificationUpstream.list()).filter((notification) => !notification.read);
  await Promise.all(unread.map((notification) => notificationUpstream.markRead(notification.id)));
  return new Response(null, { status: 204 });
});

/** GET /api/me/notification-settings — the signed-in user's switches. */
export const getNotificationSettings = withBffErrorHandling(async (request: Request) => {
  const me = await userUpstream.me(request.signal);
  return Response.json(await notificationUpstream.settings(me.id, request.signal));
});

/** PATCH /api/me/notification-settings — any subset of the switches. */
export const updateNotificationSettings = withBffErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, updateNotificationSettingsSchema);
  const me = await userUpstream.me(request.signal);
  return Response.json(await notificationUpstream.updateSettings(me.id, input));
});
