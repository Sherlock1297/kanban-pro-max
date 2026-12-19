import { Mail, Moon, SquareCheck, Sun } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import type { Workload } from "@/entities/task";
import {
  TeamChip,
  type User,
  UserAvatar,
  UserStatusLabel,
  teamTone,
  useLocalTime,
} from "@/entities/user";
import { cn } from "@/shared/lib";
import { Button, Chip, type Tone } from "@/shared/ui";

// A soft wash of the team color across the card (literal classes for Tailwind).
const wash: Record<Tone, string> = {
  blue: "from-blue/10",
  purple: "from-purple/10",
  pink: "from-pink/10",
  green: "from-green/10",
  orange: "from-orange/10",
  teal: "from-teal/10",
  red: "from-red/10",
  gray: "from-gray/10",
};

type MemberCardProps = {
  user: User;
  me: User;
  workload: Workload;
  onOpenProfile: (userId: string) => void;
};

export function MemberCard({ user, me, workload, onOpenProfile }: MemberCardProps) {
  const t = useTranslations("Team.card");
  const format = useFormatter();
  const { time, isDay, relation } = useLocalTime(user, me);
  const isMe = user.id === me.id;
  const load = user.capacityHours ? workload.hours / user.capacityHours : 0;
  const over = load > 1;

  return (
    <article className="glass relative isolate flex flex-col gap-4 overflow-hidden rounded-panel p-5">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 bg-linear-to-bl to-transparent to-50%",
          wash[teamTone[user.team]],
        )}
      />
      <header className="flex items-start gap-3">
        <UserAvatar user={user} size="lg" showStatus />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="flex items-center gap-2 text-[17px] leading-tight font-semibold">
            <span className="truncate">{user.name}</span>
            {isMe && <Chip tone="blue">{t("you")}</Chip>}
          </h2>
          <p className="truncate text-sm text-fg-muted">{user.role}</p>
        </div>
        <TeamChip team={user.team} />
      </header>

      <div className="flex items-start justify-between gap-3">
        <UserStatusLabel status={user.status} />
        <div className="flex flex-col items-end text-right">
          <span className="flex items-center gap-1.5 text-sm">
            {isDay ? (
              <Sun aria-hidden className="size-3.5 text-orange" />
            ) : (
              <Moon aria-hidden className="size-3.5 text-purple" />
            )}
            <span className="font-semibold tabular-nums">{time}</span>
            <span className="text-fg-muted">{user.city}</span>
          </span>
          <span className="text-xs text-fg-muted">{relation}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-tile bg-inset px-3.5 py-3">
        <div className="flex items-baseline justify-between text-[13px]">
          <span className="text-fg-muted">{t("workload")}</span>
          <span className="tabular-nums">
            <span className={cn("text-[15px] font-semibold", over && "text-red")}>
              {t("hours", { hours: format.number(workload.hours) })}
            </span>
            <span className="text-fg-muted">
              {" / "}
              {t("hours", { hours: user.capacityHours })}
            </span>
          </span>
        </div>
        <div
          role="meter"
          aria-label={t("workload")}
          aria-valuemin={0}
          aria-valuemax={user.capacityHours}
          aria-valuenow={Math.min(workload.hours, user.capacityHours)}
          className="h-1.5 overflow-hidden rounded-full bg-inset-strong"
        >
          <div
            className={cn("h-full rounded-full", over ? "bg-red" : "bg-green")}
            style={{ width: `${Math.min(1, load) * 100}%` }}
          />
        </div>
      </div>

      <footer className="flex items-center gap-2">
        <span className="flex flex-1 items-center gap-1.5 text-sm text-fg-muted">
          <SquareCheck aria-hidden className="size-4" />
          {t.rich("openTasks", {
            count: workload.openTasks,
            strong: (chunks) => <strong className="font-semibold text-fg">{chunks}</strong>,
          })}
        </span>
        <Button size="sm" onClick={() => onOpenProfile(user.id)}>
          {t("profile")}
        </Button>
        {!isMe && (
          <Button asChild size="icon-sm" aria-label={t("email", { name: user.name })}>
            <a href={`mailto:${user.email}`}>
              <Mail aria-hidden />
            </a>
          </Button>
        )}
      </footer>
    </article>
  );
}
