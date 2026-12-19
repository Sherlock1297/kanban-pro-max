"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useCallback } from "react";

/** "15 min", "1 h", "1.5 h" */
export function useFormatDuration() {
  const t = useTranslations("Event.duration");
  const format = useFormatter();
  return useCallback(
    (minutes: number) =>
      minutes < 60
        ? t("minutes", { minutes })
        : t("hours", { hours: format.number(minutes / 60, { maximumFractionDigits: 1 }) }),
    [format, t],
  );
}
