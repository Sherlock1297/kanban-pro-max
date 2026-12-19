import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib";

import type { UserStatus } from "../model/user";
import { userStatusDot } from "./user-avatar";

/** "● In focus" */
export function UserStatusLabel({ status, className }: { status: UserStatus; className?: string }) {
  const t = useTranslations("User.status");
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px] text-fg-muted", className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", userStatusDot[status])} />
      {t(status)}
    </span>
  );
}
