"use client";

import { Moon, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { CommandPalette, type PaletteAction } from "@/features/command-palette";
import { useFocusTimer } from "@/features/focus-timer";
import { useCreateTask } from "@/features/task-create";

/** The ⌘K palette with commands from other features (features do not import each other). */
export function AppCommandPalette() {
  const t = useTranslations("CommandPalette");
  const { openCreateTask } = useCreateTask();
  const focus = useFocusTimer();

  const actions: PaletteAction[] = [
    {
      id: "new-task",
      title: t("newTask"),
      subtitle: t("newTaskHint"),
      icon: <Plus aria-hidden />,
      onSelect: () => openCreateTask(),
    },
    {
      id: "start-focus",
      title: t("startFocus"),
      subtitle: t("startFocusHint", { minutes: focus.preset }),
      icon: <Moon aria-hidden />,
      onSelect: () => focus.start({ minutes: focus.preset }),
    },
  ];

  return <CommandPalette actions={actions} />;
}
