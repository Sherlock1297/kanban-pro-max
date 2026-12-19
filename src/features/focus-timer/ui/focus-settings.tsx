"use client";

import { Minus, Play, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button, SettingRow } from "@/shared/ui";

import { FOCUS_LIMITS } from "../model/focus-timer";
import { useFocusTimer } from "../model/use-focus-timer";

type StepperProps = {
  label: string;
  value: number;
  limits: { min: number; max: number; step: number };
  onChange: (value: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
};

function MinutesStepper({
  label,
  value,
  limits,
  onChange,
  decreaseLabel,
  increaseLabel,
}: StepperProps) {
  const t = useTranslations("Settings.focus");
  const id = useId();
  const clamp = (next: number) => Math.min(limits.max, Math.max(limits.min, next));

  return (
    <div
      role="group"
      aria-labelledby={id}
      className="flex flex-col gap-1 rounded-tile bg-inset p-4"
    >
      <span id={id} className="text-[13px] text-fg-muted">
        {label}
      </span>
      <div className="flex items-center justify-between gap-2">
        <Button
          size="icon"
          aria-label={decreaseLabel}
          disabled={value <= limits.min}
          onClick={() => onChange(clamp(value - limits.step))}
          className="text-accent"
        >
          <Minus aria-hidden />
        </Button>
        <p aria-live="polite" className="flex items-baseline gap-1">
          <span className="text-[44px] leading-none font-bold tracking-tight tabular-nums">
            {value}
          </span>
          <span className="text-sm text-fg-muted">{t("minutesUnit")}</span>
        </p>
        <Button
          size="icon"
          aria-label={increaseLabel}
          disabled={value >= limits.max}
          onClick={() => onChange(clamp(value + limits.step))}
          className="text-accent"
        >
          <Plus aria-hidden />
        </Button>
      </div>
    </div>
  );
}

/** Settings → Focus: session and break lengths, and a quick start. */
export function FocusSettings() {
  const t = useTranslations("Settings.focus");
  const timer = useFocusTimer();
  const running = timer.run !== null;

  return (
    <div className="@container flex flex-col gap-3">
      {/* Side by side only when the card is wide enough for both steppers. */}
      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <MinutesStepper
          label={t("session")}
          value={timer.preset}
          limits={FOCUS_LIMITS.session}
          onChange={timer.setPreset}
          decreaseLabel={t("shorterSession")}
          increaseLabel={t("longerSession")}
        />
        <MinutesStepper
          label={t("break")}
          value={timer.breakMinutes}
          limits={FOCUS_LIMITS.break}
          onChange={timer.setBreakMinutes}
          decreaseLabel={t("shorterBreak")}
          increaseLabel={t("longerBreak")}
        />
      </div>
      <SettingRow
        icon={<Play />}
        tone="orange"
        title={t("startTitle")}
        description={
          running
            ? t("running")
            : t("startDescription", { minutes: timer.preset, breakMinutes: timer.breakMinutes })
        }
        control={({ labelId, descriptionId }) => (
          <Button
            variant="primary"
            disabled={running}
            aria-describedby={descriptionId}
            aria-labelledby={labelId}
            onClick={() => timer.start()}
          >
            <Play aria-hidden className="fill-current" />
            {t("start")}
          </Button>
        )}
      />
    </div>
  );
}
