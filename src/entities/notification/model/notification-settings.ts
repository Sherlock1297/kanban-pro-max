import { z } from "zod";

/** What the backend may notify the signed-in user about (Settings → Notifications). */
export const NOTIFICATION_SETTINGS = [
  "mentions",
  "dueDates",
  "meetings",
  "dailyDigest",
  "focusFinished",
] as const;
export type NotificationSetting = (typeof NOTIFICATION_SETTINGS)[number];

export const notificationSettingsSchema = z.object(
  Object.fromEntries(NOTIFICATION_SETTINGS.map((key) => [key, z.boolean()])) as Record<
    NotificationSetting,
    z.ZodBoolean
  >,
);
export type NotificationSettings = z.infer<typeof notificationSettingsSchema>;

/** `PATCH /api/me/notification-settings`: any subset of the switches. */
export const updateNotificationSettingsSchema = notificationSettingsSchema.partial().strict();
export type UpdateNotificationSettingsInput = z.infer<typeof updateNotificationSettingsSchema>;
