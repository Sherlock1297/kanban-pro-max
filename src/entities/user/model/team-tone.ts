import type { Tone } from "@/shared/ui";

import type { Team, User } from "./user";

export const teamTone: Record<Team, Tone> = {
  product: "blue",
  design: "pink",
  engineering: "purple",
  marketing: "orange",
};

/** Anyone not marked "away" is around: online, focusing or in a meeting. */
export const isAvailable = (user: Pick<User, "status">) => user.status !== "away";
