"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";

import { type Task, subtaskFormSchema } from "@/entities/task";
import { cn, useZodErrorMap } from "@/shared/lib";
import { Button, CheckCircle, CountBadge, Input } from "@/shared/ui";

import { useUpdateTask } from "../api/use-update-task";

export function SubtaskList({ task }: { task: Task }) {
  const t = useTranslations("TaskDrawer");
  const updateTask = useUpdateTask();
  const headingId = useId();
  const inputId = useId();
  const errorId = useId();
  const doneCount = task.subtasks.filter((subtask) => subtask.done).length;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(subtaskFormSchema, { error: useZodErrorMap() }),
    defaultValues: { title: "" },
  });

  // Reset after RHF has finished the submit (resetting inside the handler skips its final update).
  useEffect(() => {
    if (isSubmitSuccessful) reset();
  }, [isSubmitSuccessful, reset]);

  const addSubtask = handleSubmit(({ title }) => {
    updateTask.mutate({
      id: task.id,
      patch: { subtasks: [...task.subtasks, { id: crypto.randomUUID(), title, done: false }] },
    });
  });

  const toggleSubtask = (subtaskId: string, done: boolean) =>
    updateTask.mutate({
      id: task.id,
      patch: {
        subtasks: task.subtasks.map((subtask) =>
          subtask.id === subtaskId ? { ...subtask, done } : subtask,
        ),
      },
    });

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h3 id={headingId} className="text-[17px] font-semibold">
          {t("subtasks")}
        </h3>
        <CountBadge>
          {doneCount}/{task.subtasks.length}
        </CountBadge>
      </div>

      {task.subtasks.length > 0 && (
        <ul className="flex flex-col gap-1">
          {task.subtasks.map((subtask) => (
            <li key={subtask.id} className="flex items-center gap-3 rounded-2xl px-1 py-1.5">
              <CheckCircle
                checked={subtask.done}
                label={subtask.title}
                onCheckedChange={(done) => toggleSubtask(subtask.id, done)}
                className="size-5"
              />
              <span className={cn("text-[15px]", subtask.done && "text-fg-muted line-through")}>
                {subtask.title}
              </span>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={addSubtask} noValidate className="flex items-start gap-2">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            {t("addSubtask")}
          </label>
          <Input
            id={inputId}
            placeholder={t("addSubtask")}
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? errorId : undefined}
            className="h-11 rounded-full"
            {...register("title")}
          />
          {errors.title && (
            <p id={errorId} className="mt-1 px-4 text-[13px] text-red">
              {errors.title.message}
            </p>
          )}
        </div>
        <Button type="submit">{t("add")}</Button>
      </form>
    </section>
  );
}
