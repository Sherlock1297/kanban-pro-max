import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib";

import type { User } from "../model/user";
import { UserAvatar } from "./user-avatar";

type UserAvatarStackProps = {
  users: readonly Pick<User, "id" | "name">[];
  /** Avatars shown before "+N". */
  max?: number;
  size?: "xs" | "sm" | "md";
  className?: string;
};

/** Overlapping avatars, e.g. the people of a meeting. */
export function UserAvatarStack({ users, max = 4, size = "sm", className }: UserAvatarStackProps) {
  const t = useTranslations("People");
  const shown = users.slice(0, max);
  const hidden = users.length - shown.length;

  return (
    <span
      role="group"
      aria-label={t("count", { count: users.length })}
      className={cn(
        "inline-flex items-center",
        size === "xs" ? "-space-x-1" : "-space-x-1.5",
        className,
      )}
    >
      {shown.map((user) => (
        <UserAvatar key={user.id} user={user} size={size} />
      ))}
      {hidden > 0 && (
        <span
          aria-label={t("more", { count: hidden })}
          role="img"
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full bg-gray-soft font-semibold text-gray-ink ring-2 ring-surface-strong",
            size === "xs"
              ? "size-6 text-[10px]"
              : size === "sm"
                ? "size-8 text-xs"
                : "size-10 text-sm",
          )}
        >
          +{hidden}
        </span>
      )}
    </span>
  );
}
