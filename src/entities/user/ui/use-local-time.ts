"use client";

import { useFormatter, useNow, useTranslations } from "next-intl";

import { timeZoneOffsetMs } from "@/shared/lib";

import type { User } from "../model/user";

/** A person's wall clock and how it compares with mine ("1h ahead", "Same time as you"). */
export function useLocalTime(
  user: Pick<User, "id" | "timeZone">,
  me: Pick<User, "id" | "timeZone">,
) {
  const t = useTranslations("User.localTime");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: user.timeZone,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(now),
  );
  const diffHours =
    (timeZoneOffsetMs(now.getTime(), user.timeZone) -
      timeZoneOffsetMs(now.getTime(), me.timeZone)) /
    3_600_000;
  const hours = format.number(Math.abs(diffHours), { maximumFractionDigits: 1 });

  return {
    time: format.dateTime(now, { hour: "numeric", minute: "2-digit", timeZone: user.timeZone }),
    isDay: hour >= 7 && hour < 19,
    relation:
      user.id === me.id
        ? t("yours")
        : diffHours === 0
          ? t("same")
          : diffHours > 0
            ? t("ahead", { hours })
            : t("behind", { hours }),
  };
}
