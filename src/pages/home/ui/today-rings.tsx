import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib";
import { Panel, PanelHeader, ProgressRing } from "@/shared/ui";

type Ring = {
  key: string;
  label: string;
  value: number;
  /** Progress text, e.g. "2 / 8". */
  text: ReactNode;
  /** Arc, track and legend bar colors. */
  colors: { indicator: string; track: string; bar: string };
};

const SIZE = 184;
const THICKNESS = 18;
const GAP = 4;

type TodayRingsProps = {
  tasks: { done: number; total: number };
  focus: { value: string; goal: string; progress: number };
  meetings: { done: number; total: number };
  className?: string;
};

function Fraction({ value, of }: { value: ReactNode; of: ReactNode }) {
  return (
    <>
      <span className="text-[22px] leading-none font-semibold tracking-tight">{value}</span>
      <span className="text-sm font-medium text-fg-muted"> / {of}</span>
    </>
  );
}

/** "Close your rings": tasks, focus and meetings as concentric progress rings with a legend. */
export function TodayRings({ tasks, focus, meetings, className }: TodayRingsProps) {
  const t = useTranslations("Home.today");

  const rings: Ring[] = [
    {
      key: "tasks",
      label: t("tasks"),
      value: tasks.total ? tasks.done / tasks.total : 0,
      text: <Fraction value={tasks.done} of={tasks.total} />,
      colors: { indicator: "text-ring-tasks", track: "text-ring-tasks/20", bar: "bg-ring-tasks" },
    },
    {
      key: "focus",
      label: t("focus"),
      value: focus.progress,
      text: <Fraction value={focus.value} of={focus.goal} />,
      colors: { indicator: "text-ring-focus", track: "text-ring-focus/20", bar: "bg-ring-focus" },
    },
    {
      key: "meetings",
      label: t("meetings"),
      value: meetings.total ? meetings.done / meetings.total : 0,
      text: <Fraction value={meetings.done} of={meetings.total} />,
      colors: {
        indicator: "text-ring-meetings",
        track: "text-ring-meetings/20",
        bar: "bg-ring-meetings",
      },
    },
  ];

  return (
    <Panel className={cn("flex flex-col", className)}>
      <PanelHeader title={t("title")} description={t("description")} />
      <div className="flex flex-1 items-center justify-center gap-10 py-4">
        {/* The legend carries the values; the rings repeat them visually. */}
        <div aria-hidden className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          {rings.map((ring, index) => (
            <ProgressRing
              key={ring.key}
              value={ring.value}
              size={SIZE - index * 2 * (THICKNESS + GAP)}
              thickness={THICKNESS}
              indicatorClassName={ring.colors.indicator}
              trackClassName={ring.colors.track}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          ))}
        </div>
        <dl className="flex flex-col gap-3.5">
          {rings.map((ring) => (
            <div key={ring.key} className="flex gap-3">
              <span aria-hidden className={cn("w-[3px] shrink-0 rounded-full", ring.colors.bar)} />
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-fg-muted">{ring.label}</dt>
                <dd className="tabular-nums">{ring.text}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}
