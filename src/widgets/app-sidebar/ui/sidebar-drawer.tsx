"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { type MouseEvent, type ReactNode, useState } from "react";

import { Button, Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/shared/ui";

/** The sidebar as a slide-in panel behind a menu button (narrow screens). */
export function SidebarDrawer({ children }: { children: ReactNode }) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);

  // Following any link inside navigates away, so the panel closes with it.
  const closeOnLink = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("openMenu")}>
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" aria-describedby={undefined} className="p-3" onClick={closeOnLink}>
        <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}
