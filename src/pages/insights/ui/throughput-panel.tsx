import { List, TrendingDown, TrendingUp } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { type KeyboardEvent, type PointerEvent, useId, useState } from "react";

import { cn, isoDateToUtc } from "@/shared/lib";
import { Button, Panel, PanelHeader } from "@/shared/ui";

import { monotonePath, niceAxisMax, responsiveLabelIndices } from "../model/chart";
import type { DailyPoint } from "../model/insights";

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 100;

type ThroughputPanelProps = {
  points: readonly DailyPoint[];
  total: number;
  change: number | null;
  days: number;
  className?: string;
};

/** Tasks finished per day: this period (solid, filled) against the previous one (dashed). */
export function ThroughputPanel({ points, total, change, days, className }: ThroughputPanelProps) {
  const t = useTranslations("Insights.throughput");
  const format = useFormatter();
  const gradientId = useId();
  const [showTable, setShowTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  const max = niceAxisMax(
    Math.max(...points.map((point) => Math.max(point.current, point.previous))),
  );
  const last = points.length - 1;
  const xOf = (index: number) => (last ? (index / last) * VIEW_WIDTH : VIEW_WIDTH / 2);
  const yOf = (value: number) => VIEW_HEIGHT - (value / max) * VIEW_HEIGHT;
  const currentPath = monotonePath(points.map((point, index) => [xOf(index), yOf(point.current)]));
  const previousPath = monotonePath(
    points.map((point, index) => [xOf(index), yOf(point.previous)]),
  );
  const pct = (index: number) => (last ? (index / last) * 100 : 50);

  const shortDate = (date: string) =>
    format.dateTime(isoDateToUtc(date), { month: "short", day: "numeric", timeZone: "UTC" });
  const current = t("current", { days });
  const previous = t("previous", { days });
  const activePoint = active === null ? undefined : points[active];

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setActive(Math.round(ratio * last));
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
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button
            size="sm"
            aria-pressed={showTable}
            onClick={() => setShowTable((shown) => !shown)}
          >
            <List aria-hidden />
            {t("table")}
          </Button>
        }
      />

      <div className="flex flex-wrap items-baseline justify-between gap-3">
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
                <TrendingDown aria-hidden className="size-3.5" />
              ) : (
                <TrendingUp aria-hidden className="size-3.5" />
              )}
              {t("change", {
                value: format.number(change, {
                  style: "percent",
                  signDisplay: "exceptZero",
                  maximumFractionDigits: 0,
                }),
                days,
              })}
            </span>
          )}
        </p>
        <ul className="flex items-center gap-4 text-[13px] text-fg-muted">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-accent" />
            {current}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-fg-muted" />
            {previous}
          </li>
        </ul>
      </div>

      {showTable ? (
        <div className="max-h-[17rem] overflow-y-auto rounded-tile bg-inset">
          <table className="w-full text-sm tabular-nums">
            <caption className="sr-only">{t("description")}</caption>
            <thead className="sticky top-0 bg-inset text-left text-[13px] text-fg-muted">
              <tr>
                <th scope="col" className="px-3.5 py-2 font-medium">
                  {t("date")}
                </th>
                <th scope="col" className="px-3.5 py-2 text-right font-medium">
                  {current}
                </th>
                <th scope="col" className="px-3.5 py-2 text-right font-medium">
                  {previous}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {points.map((point) => (
                <tr key={point.date}>
                  <th scope="row" className="px-3.5 py-1.5 text-left font-normal">
                    {shortDate(point.date)}
                  </th>
                  <td className="px-3.5 py-1.5 text-right font-semibold">{point.current}</td>
                  <td className="px-3.5 py-1.5 text-right text-fg-muted">{point.previous}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-[2rem_minmax(0,1fr)] grid-rows-[17rem_auto] gap-x-2 gap-y-2">
          {/* Y axis: 0, half and the top. */}
          <div aria-hidden className="relative text-right text-xs text-fg-muted tabular-nums">
            {[max, max / 2, 0].map((value) => (
              <span
                key={value}
                className="absolute right-0 -translate-y-1/2"
                style={{ top: `${100 - (value / max) * 100}%` }}
              >
                {format.number(value, { maximumFractionDigits: 1 })}
              </span>
            ))}
          </div>

          <div
            tabIndex={0}
            role="group"
            aria-label={t("chartLabel", { total, days })}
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
            <svg
              aria-hidden
              viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="0%"
                    className="[stop-color:var(--color-accent)] [stop-opacity:0.3]"
                  />
                  <stop
                    offset="100%"
                    className="[stop-color:var(--color-accent)] [stop-opacity:0]"
                  />
                </linearGradient>
              </defs>
              <path
                d={`${currentPath}L${VIEW_WIDTH},${VIEW_HEIGHT}L0,${VIEW_HEIGHT}Z`}
                fill={`url(#${gradientId})`}
              />
              <path
                d={previousPath}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="5 5"
                className="stroke-fg-muted stroke-[1.5]"
              />
              <path
                d={currentPath}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                className="stroke-accent stroke-2"
              />
            </svg>

            {activePoint && active !== null && (
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div
                  className="absolute inset-y-0 border-l border-fg-muted/60"
                  style={{ left: `${pct(active)}%` }}
                />
                {[
                  { value: activePoint.previous, className: "bg-fg-muted" },
                  { value: activePoint.current, className: "bg-accent" },
                ].map(({ value, className }) => (
                  <span
                    key={className}
                    className={cn(
                      "absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-surface-strong",
                      className,
                    )}
                    style={{ left: `${pct(active)}%`, top: `${100 - (value / max) * 100}%` }}
                  />
                ))}
                <div
                  className={cn(
                    "absolute top-1 min-w-40 rounded-xl bg-surface-strong px-3 py-2 text-xs shadow-pop",
                    pct(active) > 60 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3",
                  )}
                  style={{ left: `${pct(active)}%` }}
                >
                  <p className="mb-1 text-[13px] font-semibold">{shortDate(activePoint.date)}</p>
                  {[
                    { label: current, value: activePoint.current, dot: "bg-accent" },
                    { label: previous, value: activePoint.previous, dot: "bg-fg-muted" },
                  ].map(({ label, value, dot }) => (
                    <p key={label} className="flex items-center gap-1.5 text-fg-muted">
                      <span className={cn("size-1.5 rounded-full", dot)} />
                      <span className="flex-1">{label}</span>
                      <span className="pl-3 font-semibold text-fg tabular-nums">{value}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
            {/* Read out the point under the keyboard cursor. */}
            <p aria-live="polite" className="sr-only">
              {activePoint &&
                t("point", {
                  date: shortDate(activePoint.date),
                  current: activePoint.current,
                  previous: activePoint.previous,
                })}
            </p>
          </div>

          <div
            aria-hidden
            className="relative col-start-2 h-4 text-xs whitespace-nowrap text-fg-muted"
          >
            {responsiveLabelIndices(points.length, 15, 5).map(({ index, className }) => {
              const point = points[index];
              if (!point) return null;
              return (
                <span
                  key={point.date}
                  className={cn(
                    "absolute",
                    className,
                    index === 0 ? "left-0" : index === last ? "right-0" : "-translate-x-1/2",
                    index === active && "font-semibold text-fg",
                  )}
                  style={index === 0 || index === last ? undefined : { left: `${pct(index)}%` }}
                >
                  {shortDate(point.date)}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </Panel>
  );
}
