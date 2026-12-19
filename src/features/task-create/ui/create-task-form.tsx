import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId } from "react";
import { type FieldError, useForm } from "react-hook-form";

import { type Project, projectQueries } from "@/entities/project";
import {
  type CreateTaskInput,
  TASK_PRIORITIES,
  TASK_STATUSES,
  createTaskSchema,
} from "@/entities/task";
import { type User, userQueries } from "@/entities/user";
import { useToday, useZodErrorMap } from "@/shared/lib";
import {
  Button,
  DialogClose,
  DialogTitle,
  Field,
  Input,
  NativeSelect,
  Skeleton,
} from "@/shared/ui";

import { useCreateTaskMutation } from "../api/use-create-task-mutation";

export type CreateTaskDefaults = Partial<Pick<CreateTaskInput, "projectId" | "status">>;

type CreateTaskFormProps = {
  defaults: CreateTaskDefaults;
  onCreated: () => void;
};

function Header({ submitting }: { submitting?: boolean }) {
  const t = useTranslations("CreateTask");
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
      <DialogClose asChild>
        <Button size="icon" aria-label={t("close")} className="justify-self-start">
          <X aria-hidden />
        </Button>
      </DialogClose>
      <DialogTitle className="text-center text-[17px] font-semibold sm:text-[19px]">
        {t("title")}
      </DialogTitle>
      {submitting === undefined ? (
        <span />
      ) : (
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="justify-self-end"
        >
          {t("submit")}
        </Button>
      )}
    </div>
  );
}

function Fields({
  projects,
  users,
  me,
  defaults,
  onCreated,
}: CreateTaskFormProps & { projects: Project[]; users: User[]; me: User }) {
  const t = useTranslations("CreateTask");
  const tTask = useTranslations("Task");
  const today = useToday();
  const createTask = useCreateTaskMutation();
  const id = useId();
  const fieldId = (name: keyof CreateTaskInput) => `${id}-${name}`;
  const errorId = (name: keyof CreateTaskInput) => `${id}-${name}-error`;

  const defaultValues: CreateTaskInput = {
    title: "",
    projectId: defaults.projectId ?? (projects.find((p) => p.pinned) ?? projects[0])?.id ?? "",
    assigneeId: me.id,
    priority: "medium",
    status: defaults.status ?? "todo",
    dueDate: today,
    estimateHours: 2,
  };

  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createTaskSchema, { error: useZodErrorMap() }),
    defaultValues,
  });

  useEffect(() => setFocus("title"), [setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createTask.mutateAsync(values);
      onCreated();
    } catch {
      setError("root", { message: t("error") });
    }
  });

  const a11y = (name: keyof CreateTaskInput, error: FieldError | undefined) => ({
    id: fieldId(name),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId(name) : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Header submitting={isSubmitting} />

      {errors.root && (
        <p role="alert" className="rounded-2xl bg-red-soft px-4 py-2.5 text-sm text-red-ink">
          {errors.root.message}
        </p>
      )}

      <Field
        label={t("fields.title")}
        htmlFor={fieldId("title")}
        error={errors.title?.message}
        errorId={errorId("title")}
      >
        <Input
          placeholder={t("fields.titlePlaceholder")}
          autoComplete="off"
          {...a11y("title", errors.title)}
          {...register("title")}
        />
      </Field>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <Field
          label={t("fields.project")}
          htmlFor={fieldId("projectId")}
          error={errors.projectId?.message}
          errorId={errorId("projectId")}
        >
          <NativeSelect {...a11y("projectId", errors.projectId)} {...register("projectId")}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.assignee")}
          htmlFor={fieldId("assigneeId")}
          error={errors.assigneeId?.message}
          errorId={errorId("assigneeId")}
        >
          <NativeSelect {...a11y("assigneeId", errors.assigneeId)} {...register("assigneeId")}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.priority")}
          htmlFor={fieldId("priority")}
          error={errors.priority?.message}
          errorId={errorId("priority")}
        >
          <NativeSelect {...a11y("priority", errors.priority)} {...register("priority")}>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {tTask(`priority.${priority}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.due")}
          htmlFor={fieldId("dueDate")}
          error={errors.dueDate?.message}
          errorId={errorId("dueDate")}
        >
          <Input type="date" {...a11y("dueDate", errors.dueDate)} {...register("dueDate")} />
        </Field>

        <Field
          label={t("fields.status")}
          htmlFor={fieldId("status")}
          error={errors.status?.message}
          errorId={errorId("status")}
        >
          <NativeSelect {...a11y("status", errors.status)} {...register("status")}>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {tTask(`status.${status}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.estimate")}
          htmlFor={fieldId("estimateHours")}
          error={errors.estimateHours?.message}
          errorId={errorId("estimateHours")}
        >
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            {...a11y("estimateHours", errors.estimateHours)}
            {...register("estimateHours", { valueAsNumber: true })}
          />
        </Field>
      </div>
    </form>
  );
}

/**
 * Rendered inside the client-side CreateTaskProvider (no "use client" entry of its own).
 * Waits for the option lists (usually cached already), then shows the form. */
export function CreateTaskForm(props: CreateTaskFormProps) {
  const projects = useQuery(projectQueries.list());
  const users = useQuery(userQueries.list());
  const me = useQuery(userQueries.me());

  if (!projects.data || !users.data || !me.data) {
    return (
      <div className="flex flex-col gap-4">
        <Header />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return <Fields {...props} projects={projects.data} users={users.data} me={me.data} />;
}
