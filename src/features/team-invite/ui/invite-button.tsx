"use client";

import { UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Dialog, DialogContent, DialogTrigger } from "@/shared/ui";

import { InviteForm } from "./invite-form";

export function InviteButton() {
  const t = useTranslations("Invite");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="primary" size="lg">
          <UserPlus aria-hidden />
          {t("open")}
        </Button>
      </DialogTrigger>
      <DialogContent
        // The form focuses the name field itself.
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="top-1/2 max-h-[calc(100dvh-1.5rem)] w-[min(580px,calc(100vw-1.5rem))] -translate-y-1/2 overflow-y-auto p-4 sm:p-5"
      >
        <InviteForm />
      </DialogContent>
    </Dialog>
  );
}
