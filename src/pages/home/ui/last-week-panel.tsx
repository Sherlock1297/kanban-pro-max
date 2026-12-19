"use client";

import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/shared/i18n";
import { cn, isoDateToUtc } from "@/shared/lib";
import { Panel, PanelHeader, buttonVariants } from "@/shared/ui";

type LastWeekPanelProps = {
  days: readonly { day: string; count: number }[];
  total: number;
  /** Relative change against the 7 days before; `null` when there is nothing to compare. */
  change: number | null;
  className?: string;
};

/** Tasks the team finished per day over the last 7 days (today last). */
export function LastWeekPanel({ days, total, change, className }: LastWeekPanelProps) {
  const t = useTranslations("Home.lastWeek");
  const format = useFormatter();
  // Headroom above the tallest bar leaves room for the tooltip inside the track.
  const scale = Math.max(4, Math.max(...days.map((item) => item.count)) * 1.25);
  const lastIndex = days.length - 1;

  return (
    <Panel className={cn("flex flex-col gap-4", className)}>
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          <Link
            href="/insights"
            aria-label={t("openInsights")}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <ArrowUpRight aria-hidden />
          </Link>
        }
      />

      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[28px] leading-none font-bold tracking-tight tabular-nums">
          {total}
        </span>
        <span className="text-[15px] text-fg-muted">{t("finished")}</span>
        {change !== null && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[13px] font-semibold",
              change < 0 ? "text-red-ink" : "text-green-ink",
            )}
          >
            {change < 0 ? (
              <TrendingDown className="size-3.5" aria-hidden />
            ) : (
              <TrendingUp className="size-3.5" aria-hidden />
            )}
            {t("change", {
              value: format.number(change, {
                style: "percent",
                signDisplay: "exceptZero",
                maximumFractionDigits: 0,
              }),
            })}
          </span>
        )}
      </p>

      <ol aria-label={t("chartLabel")} className="grid min-h-52 flex-1 grid-cols-7 gap-3">
        {days.map(({ day, count }, index) => {
          const date = isoDateToUtc(day);
          const fullDate = format.dateTime(date, {
            weekday: "short",
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          });
          const height = `${(count / scale) * 100}%`;
          return (
            <li key={day} className="flex flex-col gap-2">
              {/* Each bar is focusable so the tooltip also works from the keyboard. */}
              <div
                tabIndex={0}
                aria-label={t("bar", { date: fullDate, count })}
                className="group relative flex-1 rounded-xl bg-inset outline-offset-2"
              >
                {count > 0 && (
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-[4px] rounded-b-xl bg-accent/45 transition group-hover:bg-accent/65 group-focus-visible:bg-accent/65"
                    style={{ height }}
                  />
                )}
                <div
                  role="presentation"
                  style={{ bottom: `calc(${height} + 6px)` }}
                  className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-lg bg-surface-strong px-2.5 py-1.5 text-xs whitespace-nowrap opacity-0 shadow-pop transition group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <span className="text-fg-muted">{fullDate}</span>
                  <span className="ml-2 font-semibold tabular-nums">{count}</span>
                </div>
              </div>
              <span
                aria-hidden
                className={cn(
                  "text-center text-xs text-fg-muted",
                  index === lastIndex && "font-semibold text-fg",
                )}
              >
                {index === lastIndex
                  ? t("today")
                  : format.dateTime(date, { weekday: "short", timeZone: "UTC" })}
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
