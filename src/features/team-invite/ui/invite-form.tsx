import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { MailCheck, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { type FieldError, useForm } from "react-hook-form";

import {
  ALREADY_INVITED,
  type CreateInviteInput,
  TEAMS,
  createInviteSchema,
  inviteSchema,
} from "@/entities/user";
import { ApiError, bffFetch } from "@/shared/api";
import { useZodErrorMap } from "@/shared/lib";
import {
  Button,
  DialogClose,
  DialogDescription,
  DialogTitle,
  Field,
  Input,
  NativeSelect,
} from "@/shared/ui";

function Header({ submitting }: { submitting: boolean }) {
  const t = useTranslations("Invite");
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
      <DialogClose asChild>
        <Button size="icon" aria-label={t("close")} className="justify-self-start">
          <X aria-hidden />
        </Button>
      </DialogClose>
      <div className="flex flex-col items-center text-center">
        <DialogTitle className="text-center text-[17px] font-semibold sm:text-[19px]">
          {t("title")}
        </DialogTitle>
        <DialogDescription className="hidden text-sm text-fg-muted sm:block">
          {t("description")}
        </DialogDescription>
      </div>
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        className="justify-self-end"
      >
        {t("submit")}
      </Button>
    </div>
  );
}

function Sent({ email }: { email: string }) {
  const t = useTranslations("Invite");
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-green-soft text-green-ink">
        <MailCheck aria-hidden className="size-6" />
      </span>
      <DialogTitle className="text-center text-[17px] font-semibold sm:text-[19px]">
        {t("sentTitle")}
      </DialogTitle>
      <DialogDescription className="text-[15px] text-fg-muted">
        {t("sentText", { email })}
      </DialogDescription>
      <DialogClose asChild>
        <Button variant="primary" size="lg" className="mt-2">
          {t("done")}
        </Button>
      </DialogClose>
    </div>
  );
}

/** Rendered inside the dialog; a fresh form on every opening. */
export function InviteForm() {
  const t = useTranslations("Invite");
  const tTeam = useTranslations("User.team");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const id = useId();
  const fieldId = (name: keyof CreateInviteInput) => `${id}-${name}`;
  const errorId = (name: keyof CreateInviteInput) => `${id}-${name}-error`;

  const invite = useMutation({
    mutationFn: (input: CreateInviteInput) =>
      bffFetch("/api/invites", inviteSchema, { method: "POST", body: input }),
  });

  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createInviteSchema, { error: useZodErrorMap() }),
    defaultValues: { name: "", email: "", role: "", team: "product" } satisfies CreateInviteInput,
  });

  useEffect(() => setFocus("name"), [setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const sent = await invite.mutateAsync(values);
      setSentTo(sent.email);
    } catch (error) {
      if (error instanceof ApiError && error.code === ALREADY_INVITED) {
        setError("email", { message: t("alreadyInvited") }, { shouldFocus: true });
      } else {
        setError("root", { message: t("error") });
      }
    }
  });

  if (sentTo) return <Sent email={sentTo} />;

  const a11y = (name: keyof CreateInviteInput, error: FieldError | undefined) => ({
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
          placeholder="Sam Rivera"
          autoComplete="off"
          {...a11y("name", errors.name)}
          {...register("name")}
        />
      </Field>
      <Field
        label={t("fields.email")}
        htmlFor={fieldId("email")}
        error={errors.email?.message}
        errorId={errorId("email")}
      >
        <Input
          type="email"
          placeholder="sam@pane.app"
          autoComplete="off"
          {...a11y("email", errors.email)}
          {...register("email")}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label={t("fields.role")}
          htmlFor={fieldId("role")}
          error={errors.role?.message}
          errorId={errorId("role")}
        >
          <Input
            placeholder={t("fields.rolePlaceholder")}
            autoComplete="off"
            {...a11y("role", errors.role)}
            {...register("role")}
          />
        </Field>
        <Field
          label={t("fields.team")}
          htmlFor={fieldId("team")}
          error={errors.team?.message}
          errorId={errorId("team")}
        >
          <NativeSelect {...a11y("team", errors.team)} {...register("team")}>
            {TEAMS.map((team) => (
              <option key={team} value={team}>
                {tTeam(team)}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
    </form>
  );
}
