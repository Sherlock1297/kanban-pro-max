"use client";

import { Coffee, Pause, Play, SkipForward, Square, Timer } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { cn } from "@/shared/lib";
import { Button, ProgressRing } from "@/shared/ui";

import { type FocusRun, isPaused, remainingMs, runProgress } from "../model/focus-timer";
import { formatCountdown, useFocusTimer, useRunClock } from "../model/use-focus-timer";

/**
 * "The island": a glass pill next to the top bar while a focus session or break runs,
 * on every page. It also moves expired phases on (focus → break → idle).
 */
export function FocusIsland() {
  const { run, advance, pause, resume, stop } = useFocusTimer();
  // Idle on the server, so the clock (and `new Date()`) only runs in the browser.
  if (!run) return null;
  return <RunningIsland run={run} advance={advance} pause={pause} resume={resume} stop={stop} />;
}

type RunningIslandProps = { run: FocusRun } & Pick<
  ReturnType<typeof useFocusTimer>,
  "advance" | "pause" | "resume" | "stop"
>;

function RunningIsland({ run, advance, pause, resume, stop }: RunningIslandProps) {
  const t = useTranslations("Focus");
  const now = useRunClock(run);

  const expired = run.endsAt !== null && run.endsAt <= now;
  useEffect(() => {
    if (expired) advance();
  }, [expired, advance]);

  const paused = isPaused(run);
  const isBreak = run.phase === "break";
  const label = isBreak ? t("break") : (run.taskTitle ?? t("justFocus"));

  return (
    <div
      role="timer"
      aria-label={t("island")}
      className="glass flex h-[54px] items-center gap-2.5 rounded-full py-1.5 pr-1.5 pl-2"
    >
      <ProgressRing
        value={runProgress(run, now)}
        size={38}
        thickness={4}
        indicatorClassName={isBreak ? "text-green" : "text-accent"}
      >
        {isBreak ? (
          <Coffee className="size-4 text-green" aria-hidden />
        ) : (
          <Timer className="size-4 text-accent" aria-hidden />
        )}
      </ProgressRing>

      <div className="flex min-w-0 flex-col leading-tight">
        <span className={cn("text-[15px] font-semibold tabular-nums", paused && "text-fg-muted")}>
          {formatCountdown(remainingMs(run, now))}
        </span>
        <span className="max-w-44 truncate text-xs text-fg-muted">
          {paused ? t("paused") : label}
        </span>
      </div>

      <div className="flex items-center">
        {isBreak ? (
          <Button variant="ghost" size="icon" aria-label={t("skipBreak")} onClick={stop}>
            <SkipForward aria-hidden />
          </Button>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={paused ? t("resume") : t("pause")}
              onClick={paused ? resume : pause}
            >
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </Button>
            <Button variant="ghost" size="icon" aria-label={t("stop")} onClick={stop}>
              <Square aria-hidden />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
