import { useTranslations } from "next-intl";

import { Chip, toneDot } from "@/shared/ui";
import { cn } from "@/shared/lib";

import type { Team } from "../model/user";
import { teamTone } from "../model/team-tone";

export function TeamChip({ team, className }: { team: Team; className?: string }) {
  const t = useTranslations("User.team");
  return (
    <Chip tone={teamTone[team]} className={className}>
      <span aria-hidden className={cn("size-1.5 rounded-full", toneDot[teamTone[team]])} />
      {t(team)}
    </Chip>
  );
}
