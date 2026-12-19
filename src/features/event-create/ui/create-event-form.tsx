import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Video, X } from "lucide-react";
import { useNow, useTimeZone, useTranslations } from "next-intl";
import { useEffect, useId } from "react";
import { type FieldError, useForm } from "react-hook-form";

import {
  EVENT_DURATIONS,
  EVENT_KINDS,
  type EventFormValues,
  eventFormSchema,
  useFormatDuration,
} from "@/entities/event";
import { type Project, projectQueries } from "@/entities/project";
import { type User, UserAvatar, userQueries } from "@/entities/user";
import { useToday, useZodErrorMap, zonedTimeToInstant } from "@/shared/lib";
import {
  Button,
  DialogClose,
  DialogTitle,
  Field,
  Input,
  NativeSelect,
  Skeleton,
} from "@/shared/ui";

import { useCreateEventMutation } from "../api/use-create-event-mutation";

export type CreateEventDefaults = Partial<Pick<EventFormValues, "date" | "time" | "projectId">>;

type CreateEventFormProps = {
  defaults: CreateEventDefaults;
  onCreated: () => void;
};

/** The next half hour on the wall clock of the time zone, e.g. "10:30". */
function nextHalfHour(now: Date, timeZone: string) {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(now)
    .split(":")
    .map(Number);
  const total = Math.min(23 * 60 + 30, Math.ceil((hours * 60 + minutes + 1) / 30) * 30);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function Header({ submitting }: { submitting?: boolean }) {
  const t = useTranslations("CreateEvent");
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

type FieldsProps = CreateEventFormProps & { users: User[]; projects: Project[]; me: User };

function Fields({ defaults, onCreated, users, projects, me }: FieldsProps) {
  const t = useTranslations("CreateEvent");
  const tKind = useTranslations("Event.kind");
  const formatDuration = useFormatDuration();
  const today = useToday();
  const now = useNow();
  const timeZone = useTimeZone() ?? "UTC";
  const createEvent = useCreateEventMutation();
  const id = useId();
  const fieldId = (name: keyof EventFormValues) => `${id}-${name}`;
  const errorId = (name: keyof EventFormValues) => `${id}-${name}-error`;

  const defaultValues: EventFormValues = {
    title: "",
    kind: "meeting",
    date: defaults.date ?? today,
    time: defaults.time ?? nextHalfHour(now, timeZone),
    durationMinutes: 30,
    location: "",
    video: false,
    projectId: defaults.projectId ?? "",
    attendeeIds: [me.id],
  };

  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(eventFormSchema, { error: useZodErrorMap() }),
    defaultValues,
  });

  useEffect(() => setFocus("title"), [setFocus]);

  const onSubmit = handleSubmit(async ({ date, time, location, projectId, ...values }) => {
    try {
      await createEvent.mutateAsync({
        ...values,
        startsAt: zonedTimeToInstant(date, time, timeZone),
        location: location || null,
        projectId: projectId || null,
      });
      onCreated();
    } catch {
      setError("root", { message: t("error") });
    }
  });

  const a11y = (name: keyof EventFormValues, error: FieldError | undefined) => ({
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
          label={t("fields.kind")}
          htmlFor={fieldId("kind")}
          error={errors.kind?.message}
          errorId={errorId("kind")}
        >
          <NativeSelect {...a11y("kind", errors.kind)} {...register("kind")}>
            {EVENT_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {tKind(kind)}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.project")}
          htmlFor={fieldId("projectId")}
          error={errors.projectId?.message}
          errorId={errorId("projectId")}
        >
          <NativeSelect {...a11y("projectId", errors.projectId)} {...register("projectId")}>
            <option value="">{t("fields.noProject")}</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label={t("fields.date")}
          htmlFor={fieldId("date")}
          error={errors.date?.message}
          errorId={errorId("date")}
        >
          <Input type="date" {...a11y("date", errors.date)} {...register("date")} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field
            label={t("fields.time")}
            htmlFor={fieldId("time")}
            error={errors.time?.message}
            errorId={errorId("time")}
          >
            <Input type="time" step={300} {...a11y("time", errors.time)} {...register("time")} />
          </Field>
          <Field
            label={t("fields.duration")}
            htmlFor={fieldId("durationMinutes")}
            error={errors.durationMinutes?.message}
            errorId={errorId("durationMinutes")}
          >
            <NativeSelect
              {...a11y("durationMinutes", errors.durationMinutes)}
              {...register("durationMinutes", { valueAsNumber: true })}
            >
              {EVENT_DURATIONS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDuration(minutes)}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <Field
          label={t("fields.location")}
          htmlFor={fieldId("location")}
          error={errors.location?.message}
          errorId={errorId("location")}
        >
          <Input
            placeholder={t("fields.locationPlaceholder")}
            autoComplete="off"
            {...a11y("location", errors.location)}
            {...register("location")}
          />
        </Field>

        <label className="mt-7 flex h-12 cursor-pointer items-center gap-3 rounded-2xl bg-inset px-4 text-base has-focus-visible:ring-2 has-focus-visible:ring-accent">
          <input type="checkbox" className="size-4 accent-accent" {...register("video")} />
          <Video aria-hidden className="size-4 text-fg-muted" />
          {t("fields.video")}
        </label>
      </div>

      <fieldset
        className="flex flex-col gap-1.5"
        aria-describedby={errors.attendeeIds ? errorId("attendeeIds") : undefined}
      >
        <legend className="mb-1.5 text-sm font-medium text-fg-muted">{t("fields.people")}</legend>
        <ul className="grid max-h-40 grid-cols-3 gap-1 overflow-y-auto rounded-2xl bg-inset p-2">
          {users.map((user) => (
            <li key={user.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-inset-strong has-checked:bg-accent-soft has-focus-visible:ring-2 has-focus-visible:ring-accent">
                <input
                  type="checkbox"
                  value={user.id}
                  className="size-4 shrink-0 accent-accent"
                  {...register("attendeeIds")}
                />
                {/* The name follows as text, so the avatar stays out of the checkbox label. */}
                <span aria-hidden className="flex shrink-0">
                  <UserAvatar user={user} size="xs" />
                </span>
                <span className="truncate">{user.name}</span>
              </label>
            </li>
          ))}
        </ul>
        {errors.attendeeIds && (
          <p id={errorId("attendeeIds")} className="text-[13px] text-red">
            {errors.attendeeIds.message}
          </p>
        )}
      </fieldset>
    </form>
  );
}

/** Rendered inside the client-side CreateEventProvider. Waits for people and projects. */
export function CreateEventForm(props: CreateEventFormProps) {
  const users = useQuery(userQueries.list());
  const projects = useQuery(projectQueries.list());
  const me = useQuery(userQueries.me());

  if (!users.data || !projects.data || !me.data) {
    return (
      <div className="flex flex-col gap-4">
        <Header />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return <Fields {...props} users={users.data} projects={projects.data} me={me.data} />;
}
