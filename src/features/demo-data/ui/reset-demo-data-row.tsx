"use client";

import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui";

import { useResetDemoData } from "../api/use-reset-demo-data";
import { ActionRow } from "./action-row";

/** "Reset demo data" with a confirmation: it throws away every change made in the app. */
export function ResetDemoDataRow() {
  const t = useTranslations("Settings.data.reset");
  const [open, setOpen] = useState(false);
  const reset = useResetDemoData();

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (reset.isPending) return;
          setOpen(next);
          if (!next) reset.reset();
        }}
      >
        <DialogTrigger asChild>
          <ActionRow
            icon={<RotateCcw />}
            tone="red"
            destructive
            title={t("title")}
            description={t("description")}
          />
        </DialogTrigger>
        <DialogContent className="top-1/2 w-[min(440px,calc(100vw-2rem))] -translate-y-1/2 p-6">
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-[19px] font-semibold">{t("confirmTitle")}</DialogTitle>
            <DialogDescription className="text-[15px] text-fg-muted">
              {t("confirmText")}
            </DialogDescription>
          </div>
          {reset.isError && (
            <p
              role="alert"
              className="mt-4 rounded-2xl bg-red-soft px-4 py-2.5 text-sm text-red-ink"
            >
              {t("error")}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <DialogClose asChild>
              <Button disabled={reset.isPending}>{t("cancel")}</Button>
            </DialogClose>
            <Button
              variant="danger"
              disabled={reset.isPending}
              onClick={() => reset.mutate(undefined, { onSuccess: () => setOpen(false) })}
            >
              {reset.isPending ? t("resetting") : t("confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {reset.isSuccess && !open && (
        <p role="status" className="px-1 pb-1 text-[13px] text-green-ink">
          {t("done")}
        </p>
      )}
    </>
  );
}
