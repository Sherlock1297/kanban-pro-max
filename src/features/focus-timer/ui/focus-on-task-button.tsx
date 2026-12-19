"use client";

import { Moon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Task } from "@/entities/task";
import { Button } from "@/shared/ui";

import { useFocusTimer } from "../model/use-focus-timer";

/** "Focus on this": starts a session on the task (ending the current one, if any). */
export function FocusOnTaskButton({ task }: { task: Pick<Task, "id" | "title" | "status"> }) {
  const t = useTranslations("Focus");
  const { run, start } = useFocusTimer();
  const active = run?.phase === "focus" && run.taskId === task.id;

  if (task.status === "done") return null;

  return (
    <Button disabled={active} onClick={() => start({ task })}>
      <Moon aria-hidden />
      {active ? t("inFocus") : t("focusOnThis")}
    </Button>
  );
}
