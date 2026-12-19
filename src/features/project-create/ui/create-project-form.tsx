import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useId } from "react";
import { type FieldError, useForm } from "react-hook-form";

import {
  type CreateProjectInput,
  PROJECT_COLORS,
  PROJECT_ICONS,
  PROJECT_STATUSES,
  type Project,
  createProjectSchema,
  projectIcons,
} from "@/entities/project";
import { type User, userQueries } from "@/entities/user";
import { addDays, cn, useToday, useZodErrorMap } from "@/shared/lib";
import {
  Button,
  DialogClose,
  DialogTitle,
  Field,
  Input,
  NativeSelect,
  Skeleton,
  Textarea,
  toneDot,
} from "@/shared/ui";

import { useCreateProjectMutation } from "../api/use-create-project-mutation";

type CreateProjectFormProps = { onCreated: (project: Project) => void };

function Header({ submitting }: { submitting?: boolean }) {
  const t = useTranslations("CreateProject");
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

/** A row of visually styled radio buttons (native inputs keep keyboard and screen readers). */
function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-fg-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const choiceClass =
  "flex cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-surface-strong transition has-checked:ring-2 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-accent";

function Fields({ users, me, onCreated }: CreateProjectFormProps & { users: User[]; me: User }) {
  const t = useTranslations("CreateProject");
  const tProject = useTranslations("Project");
  const today = useToday();
  const createProject = useCreateProjectMutation();
  const id = useId();
  const fieldId = (name: keyof CreateProjectInput) => `${id}-${name}`;
  const errorId = (name: keyof CreateProjectInput) => `${id}-${name}-error`;

  const defaultValues: CreateProjectInput = {
    name: "",
    description: "",
    status: "planning",
    color: "blue",
    icon: "rocket",
    leadId: me.id,
    startDate: today,
    dueDate: addDays(today, 30),
  };

  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createProjectSchema, { error: useZodErrorMap() }),
    defaultValues,
  });

  useEffect(() => setFocus("name"), [setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      onCreated(await createProject.mutateAsync(values));
    } catch {
      setError("root", { message: t("error") });
    }
  });

  const a11y = (name: keyof CreateProjectInput, error: FieldError | undefined) => ({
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
        label={t("fields.name")}
        htmlFor={fieldId("name")}
        error={errors.name?.message}
        errorId={errorId("name")}
      >
        <Input
          placeholder={t("fields.namePlaceholder")}
          autoComplete="off"
          {...a11y("name", errors.name)}
          {...register("name")}
        />
      </Field>

      <Field
        label={t("fields.description")}
        htmlFor={fieldId("description")}
        error={errors.description?.message}
        errorId={errorId("description")}
      >
        <Textarea
          rows={2}
          placeholder={t("fields.descriptionPlaceholder")}
          {...a11y("description", errors.description)}
          {...register("description")}
        />
      </Field>

      <div className="grid grid-cols-2 gap-x-3">
        <ChoiceGroup legend={t("fields.color")}>
          {PROJECT_COLORS.map((color) => (
            <label key={color} className={cn(choiceClass, "size-8")}>
              <input
                type="radio"
                value={color}
                className="sr-only"
                aria-label={tProject(`color.${color}`)}
                {...register("color")}
              />
              <span aria-hidden className={cn("size-7 rounded-full", toneDot[color])} />
            </label>
          ))}
        </ChoiceGroup>
        <ChoiceGroup legend={t("fields.icon")}>
          {PROJECT_ICONS.map((icon) => {
            const Icon = projectIcons[icon];
            return (
              <label
                key={icon}
                className={cn(choiceClass, "size-8 bg-inset text-fg-muted has-checked:text-fg")}
              >
                <input
                  type="radio"
                  value={icon}
                  className="sr-only"
                  aria-label={tProject(`icon.${icon}`)}
                  {...register("icon")}
                />
                <Icon aria-hidden className="size-4" />
              </label>
            );
          })}
        </ChoiceGroup>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <Field
          label={t("fields.lead")}
          htmlFor={fieldId("leadId")}
          error={errors.leadId?.message}
          errorId={errorId("leadId")}
        >
          <NativeSelect {...a11y("leadId", errors.leadId)} {...register("leadId")}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.status")}
          htmlFor={fieldId("status")}
          error={errors.status?.message}
          errorId={errorId("status")}
        >
          <NativeSelect {...a11y("status", errors.status)} {...register("status")}>
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {tProject(`status.${status}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.start")}
          htmlFor={fieldId("startDate")}
          error={errors.startDate?.message}
          errorId={errorId("startDate")}
        >
          <Input type="date" {...a11y("startDate", errors.startDate)} {...register("startDate")} />
        </Field>

        <Field
          label={t("fields.due")}
          htmlFor={fieldId("dueDate")}
          error={errors.dueDate?.message}
          errorId={errorId("dueDate")}
        >
          <Input type="date" {...a11y("dueDate", errors.dueDate)} {...register("dueDate")} />
        </Field>
      </div>
    </form>
  );
}

/** Rendered inside the client-side CreateProjectProvider. Waits for the people list. */
export function CreateProjectForm(props: CreateProjectFormProps) {
  const users = useQuery(userQueries.list());
  const me = useQuery(userQueries.me());

  if (!users.data || !me.data) {
    return (
      <div className="flex flex-col gap-4">
        <Header />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return <Fields {...props} users={users.data} me={me.data} />;
}
