import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { type User, UserAvatar } from "@/entities/user";
import { cn } from "@/shared/lib";
import { Chip, Panel, PanelHeader } from "@/shared/ui";

type WorkloadPanelProps = {
  rows: readonly { user: User; hours: number; openTasks: number }[];
  className?: string;
};

/** Open task hours of every person against their weekly capacity. */
export function WorkloadPanel({ rows, className }: WorkloadPanelProps) {
  const t = useTranslations("Insights.workload");
  const format = useFormatter();
  const over = rows.filter(({ user, hours }) => hours > user.capacityHours).length;
  // One scale for every row, so bars and capacity marks compare across people.
  const scale =
    Math.max(1, ...rows.map(({ user, hours }) => Math.max(user.capacityHours, hours))) * 1.04;
  const share = (value: number) => `${(value / scale) * 100}%`;

  return (
    <Panel className={cn("flex flex-col gap-3", className)}>
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          over ? (
            <Chip tone="red">
              <AlertTriangle aria-hidden className="size-3" />
              {t("over", { count: over })}
            </Chip>
          ) : (
            <Chip tone="gray">
              <CheckCircle2 aria-hidden className="size-3" />
              {t("allWithin")}
            </Chip>
          )
        }
      />

      <ul className="flex items-center gap-4 text-[13px] text-fg-muted">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-4 rounded-full bg-accent" />
          {t("legend.open")}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-3.5 w-0.5 rounded-full bg-fg" />
          {t("legend.capacity")}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-4 rounded-full bg-red" />
          {t("legend.over")}
        </li>
      </ul>

      <ul className="flex flex-col divide-y divide-line">
        {rows.map(({ user, hours }) => {
          const isOver = hours > user.capacityHours;
          return (
            // Phones put the meter on its own line under the name.
            <li
              key={user.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 sm:flex-nowrap"
            >
              <UserAvatar user={user} size="sm" />
              <div className="flex min-w-0 flex-1 flex-col leading-tight sm:w-40 sm:flex-none">
                <span className="truncate text-[15px] font-medium">{user.name}</span>
                <span className="truncate text-[13px] text-fg-muted">{user.role}</span>
              </div>
              <div
                role="meter"
                aria-label={t("meter", { name: user.name })}
                aria-valuemin={0}
                aria-valuemax={user.capacityHours}
                aria-valuenow={Math.min(hours, user.capacityHours)}
                aria-valuetext={t("value", {
                  hours: format.number(hours),
                  capacity: user.capacityHours,
                })}
                className="relative order-last h-2 basis-full rounded-full bg-inset-strong sm:order-none sm:flex-1 sm:basis-auto"
              >
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full",
                    isOver ? "bg-red" : "bg-accent",
                  )}
                  style={{ width: share(hours), minWidth: hours ? 4 : 0 }}
                />
                <div
                  aria-hidden
                  className="absolute -top-1.5 -bottom-1.5 w-0.5 -translate-x-1/2 rounded-full bg-fg"
                  style={{ left: share(user.capacityHours) }}
                />
              </div>
              <span className="w-[5.5rem] text-right text-[13px] text-fg-muted tabular-nums">
                <strong
                  className={cn("text-[15px] font-semibold text-fg", isOver && "text-red-ink")}
                >
                  {t("hours", { hours: format.number(hours) })}
                </strong>
                {" / "}
                {t("hours", { hours: user.capacityHours })}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
