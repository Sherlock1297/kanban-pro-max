"use client";

import { CalendarPlus, Folder, Moon, Plus, SquareCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { useCreateEvent } from "@/features/event-create";
import { useFocusTimer } from "@/features/focus-timer";
import { useCreateProject } from "@/features/project-create";
import { useCreateTask } from "@/features/task-create";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui";

/** The "+" menu: quick access to the create dialogs. */
export function QuickCreateMenu() {
  const t = useTranslations("QuickCreate");
  const { openCreateTask } = useCreateTask();
  const { openCreateEvent } = useCreateEvent();
  const { openCreateProject } = useCreateProject();
  const { start: startFocus, preset: focusMinutes } = useFocusTimer();
  // When an item opens a dialog, the menu must not move focus back to its trigger.
  const openedDialog = useRef(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("open")}>
          <Plus aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(event) => {
          if (openedDialog.current) event.preventDefault();
          openedDialog.current = false;
        }}
      >
        <DropdownMenuItem
          onSelect={() => {
            openedDialog.current = true;
            openCreateTask();
          }}
        >
          {t("newTask")}
          <SquareCheck aria-hidden />
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            openedDialog.current = true;
            openCreateEvent();
          }}
        >
          {t("newEvent")}
          <CalendarPlus aria-hidden />
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            openedDialog.current = true;
            openCreateProject();
          }}
        >
          {t("newProject")}
          <Folder aria-hidden />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => startFocus()}>
          {t("focus", { minutes: focusMinutes })}
          <Moon aria-hidden />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
