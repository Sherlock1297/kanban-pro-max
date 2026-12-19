"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useFormatter, useNow, useTranslations } from "next-intl";
import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";

import { createTaskCommentSchema, taskQueries } from "@/entities/task";
import { UserAvatar, firstName, userQueries } from "@/entities/user";
import { useById, useZodErrorMap } from "@/shared/lib";
import { Button, Input, Skeleton } from "@/shared/ui";

import { useAddComment } from "../api/use-add-comment";

const maxDate = (now: Date, iso: string) => {
  const date = new Date(iso);
  return date > now ? date : now;
};

function CommentForm({ taskId }: { taskId: string }) {
  const t = useTranslations("TaskDrawer");
  const addComment = useAddComment(taskId);
  const inputId = useId();
  const errorId = useId();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(createTaskCommentSchema, { error: useZodErrorMap() }),
    defaultValues: { text: "" },
  });

  useEffect(() => {
    if (isSubmitSuccessful) reset();
  }, [isSubmitSuccessful, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await addComment.mutateAsync(values);
    } catch {
      setError("text", { message: t("commentFailed") });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex items-start gap-2">
      <div className="flex-1">
        <label htmlFor={inputId} className="sr-only">
          {t("writeComment")}
        </label>
        <Input
          id={inputId}
          placeholder={t("writeComment")}
          autoComplete="off"
          aria-invalid={errors.text ? true : undefined}
          aria-describedby={errors.text ? errorId : undefined}
          className="h-11 rounded-full"
          {...register("text")}
        />
        {errors.text && (
          <p id={errorId} className="mt-1 px-4 text-[13px] text-red">
            {errors.text.message}
          </p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {t("post")}
      </Button>
    </form>
  );
}

export function TaskComments({ taskId }: { taskId: string }) {
  const t = useTranslations("TaskDrawer");
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const headingId = useId();
  const comments = useQuery(taskQueries.comments(taskId));
  const users = useById(useQuery(userQueries.list()).data);

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="text-[17px] font-semibold">
        {t("comments")}
      </h3>

      {comments.isPending ? (
        <Skeleton className="h-10 w-full" />
      ) : comments.data?.length ? (
        <ul className="flex flex-col gap-3">
          {comments.data.map((comment) => {
            const author = users.get(comment.authorId);
            return (
              <li key={comment.id} className="flex gap-3">
                {author && <UserAvatar user={author} size="sm" />}
                <div className="min-w-0">
                  <p className="text-[13px]">
                    <span className="font-semibold">{author ? firstName(author) : ""}</span>{" "}
                    <time dateTime={comment.createdAt} className="text-fg-muted">
                      {/* `now` ticks once a minute: never show a fresh comment "in 2 seconds". */}
                      {format.relativeTime(
                        new Date(comment.createdAt),
                        maxDate(now, comment.createdAt),
                      )}
                    </time>
                  </p>
                  <p className="text-[15px] break-words">{comment.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-fg-muted">{t("noComments")}</p>
      )}

      <CommentForm taskId={taskId} />
    </section>
  );
}
