import { useFormatter, useTranslations } from "next-intl";
import { type KeyboardEvent, type PointerEvent, useState } from "react";

import { cn, isoDateToUtc } from "@/shared/lib";
import { Panel, PanelHeader } from "@/shared/ui";

import { niceAxisMax, responsiveLabelIndices } from "../model/chart";

type FocusPanelProps = {
  days: readonly { date: string; hours: number }[];
  totalHours: number;
  className?: string;
};

/** Team focus hours per day of the period. */
export function FocusPanel({ days, totalHours, className }: FocusPanelProps) {
  const t = useTranslations("Insights.focus");
  const format = useFormatter();
  const [active, setActive] = useState<number | null>(null);

  const max = niceAxisMax(Math.max(...days.map((day) => day.hours)), 10);
  const last = days.length - 1;
  const hours = (value: number) => format.number(value, { maximumFractionDigits: 1 });
  const shortDate = (date: string) =>
    format.dateTime(isoDateToUtc(date), { month: "short", day: "numeric", timeZone: "UTC" });
  const activeDay = active === null ? undefined : days[active];

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width));
    setActive(Math.floor(ratio * days.length));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, (index: number) => number> = {
      ArrowLeft: (index) => Math.max(0, index - 1),
      ArrowRight: (index) => Math.min(last, index + 1),
      Home: () => 0,
      End: () => last,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((index) => move(index ?? last));
  };

  return (
    <Panel className={cn("flex flex-col gap-4", className)}>
      <PanelHeader title={t("title")} description={t("description")} />

      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[28px] leading-none font-bold tracking-tight tabular-nums">
          {format.number(Math.round(totalHours))}
        </span>
        <span className="text-[15px] text-fg-muted">
          {t("summary", {
            hours: Math.round(totalHours),
            perDay: hours(days.length ? totalHours / days.length : 0),
          })}
        </span>
      </p>

      <div className="grid grid-cols-[2rem_minmax(0,1fr)] grid-rows-[12rem_auto] gap-x-2 gap-y-2">
        <div aria-hidden className="relative text-right text-xs text-fg-muted tabular-nums">
          {[max, max / 2, 0].map((value) => (
            <span
              key={value}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${100 - (value / max) * 100}%` }}
            >
              {value ? t("hoursShort", { hours: hours(value) }) : 0}
            </span>
          ))}
        </div>

        <div
          tabIndex={0}
          role="group"
          aria-label={t("chartLabel", { hours: Math.round(totalHours), days: days.length })}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((index) => index ?? last)}
          onBlur={() => setActive(null)}
          className="relative touch-none rounded-lg outline-offset-4"
        >
          {[0, 0.5, 1].map((share) => (
            <div
              key={share}
              aria-hidden
              className="absolute inset-x-0 border-t border-dashed border-line"
              style={{ top: `${share * 100}%` }}
            />
          ))}
          <ol
            aria-hidden
            className={cn(
              "absolute inset-0 flex items-end",
              days.length > 45 ? "gap-px" : days.length > 10 ? "gap-1.5" : "gap-4",
            )}
          >
            {days.map((day, index) => (
              <li key={day.date} className="relative flex h-full flex-1 items-end">
                <div
                  className={cn(
                    "w-full rounded-t-[4px] transition-colors",
                    day.hours ? "min-h-1" : "min-h-0.5 bg-inset-strong",
                    day.hours && (index === active ? "bg-purple" : "bg-purple/55"),
                  )}
                  style={{ height: `${(day.hours / max) * 100}%` }}
                />
                {index === active && (
                  <span
                    className="absolute left-1/2 z-10 -translate-x-1/2 rounded-md bg-surface-strong px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap shadow-pop tabular-nums"
                    style={{ bottom: `calc(${(day.hours / max) * 100}% + 6px)` }}
                  >
                    {t("hoursShort", { hours: hours(day.hours) })}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p aria-live="polite" className="sr-only">
            {activeDay &&
              t("point", { date: shortDate(activeDay.date), hours: hours(activeDay.hours) })}
          </p>
        </div>

        <div
          aria-hidden
          className="relative col-start-2 h-4 text-xs whitespace-nowrap text-fg-muted"
        >
          {responsiveLabelIndices(days.length, 10, 5).map(({ index, className }) => {
            const day = days[index];
            if (!day) return null;
            return (
              <span
                key={day.date}
                className={cn(
                  "absolute -translate-x-1/2",
                  className,
                  index === last && "right-0 translate-x-0",
                  index === active && "font-semibold text-fg",
                )}
                style={
                  index === last ? undefined : { left: `${((index + 0.5) / days.length) * 100}%` }
                }
              >
                {shortDate(day.date)}
              </span>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
