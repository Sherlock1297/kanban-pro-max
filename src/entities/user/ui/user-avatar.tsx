import { cn } from "@/shared/lib";
import { Avatar } from "@/shared/ui";

import type { User, UserStatus } from "../model/user";

export const userStatusDot: Record<UserStatus, string> = {
  online: "bg-green",
  away: "bg-gray",
  in_focus: "bg-purple",
  in_meeting: "bg-orange",
};

type UserAvatarProps = {
  user: Pick<User, "id" | "name"> & Partial<Pick<User, "status">>;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showStatus?: boolean;
  className?: string;
};

export function UserAvatar({ user, size = "md", showStatus = false, className }: UserAvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <Avatar name={user.name} seed={user.id} size={size} />
      {showStatus && user.status && (
        <span
          aria-hidden
          className={cn(
            "absolute -right-0.5 -bottom-0.5 rounded-full ring-2 ring-surface-strong",
            size === "xl" ? "size-5" : "size-3",
            userStatusDot[user.status],
          )}
        />
      )}
    </span>
  );
}
