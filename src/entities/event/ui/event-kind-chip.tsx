import { MessageSquare, Moon, Sparkles, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Chip, type Tone } from "@/shared/ui";

import type { EventKind } from "../model/event";

const kindStyle: Record<EventKind, { icon: ReactNode; tone: Tone }> = {
  meeting: { icon: <Users aria-hidden />, tone: "blue" },
  review: { icon: <Sparkles aria-hidden />, tone: "purple" },
  team: { icon: <MessageSquare aria-hidden />, tone: "pink" },
  focus: { icon: <Moon aria-hidden />, tone: "gray" },
};

export function EventKindChip({ kind, className }: { kind: EventKind; className?: string }) {
  const t = useTranslations("Event.kind");
  const { icon, tone } = kindStyle[kind];
  return (
    <Chip tone={tone} className={className}>
      {icon}
      {t(kind)}
    </Chip>
  );
}
