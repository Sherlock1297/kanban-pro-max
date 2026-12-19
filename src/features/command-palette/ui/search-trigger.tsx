"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Kbd } from "@/shared/ui";

import { useCommandPalette } from "../model/command-palette-context";
import { useShortcutLabel } from "../model/use-shortcut-label";

export function SearchTrigger() {
  const t = useTranslations("Topbar");
  const { setOpen } = useCommandPalette();
  const shortcut = useShortcutLabel();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-keyshortcuts="Meta+K Control+K"
      aria-label={t("search")}
      className="flex size-10 items-center justify-center gap-3 rounded-full text-fg-muted transition hover:bg-inset-strong md:h-11 md:w-[20rem] md:justify-start md:bg-inset md:px-4 xl:w-[26rem]"
    >
      <Search className="size-[18px]" aria-hidden />
      <span aria-hidden className="hidden flex-1 text-left md:inline">
        {t("search")}
      </span>
      <Kbd className="hidden md:inline-flex">{shortcut}</Kbd>
    </button>
  );
}
