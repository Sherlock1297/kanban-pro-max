import { z } from "zod";

export const USER_STATUSES = ["online", "away", "in_focus", "in_meeting"] as const;
export const TEAMS = ["product", "design", "engineering", "marketing"] as const;

export const userStatusSchema = z.enum(USER_STATUSES);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const teamSchema = z.enum(TEAMS);
export type Team = z.infer<typeof teamSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  team: teamSchema,
  city: z.string(),
  timeZone: z.string(),
  status: userStatusSchema,
  capacityHours: z.number(),
});
export type User = z.infer<typeof userSchema>;

export const userListSchema = z.array(userSchema);

export function firstName(user: Pick<User, "name">) {
  return user.name.split(" ")[0];
}

/** Error code of `POST /api/invites` (409) when the email is already on the team or invited. */
export const ALREADY_INVITED = "ALREADY_INVITED";

/** "Invite someone": the BFF validates the same schema. */
export const createInviteSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().trim().toLowerCase(),
  role: z.string().trim().min(1).max(60),
  team: teamSchema,
});
export type CreateInviteInput = z.infer<typeof createInviteSchema>;

export const inviteSchema = createInviteSchema.extend({
  id: z.string(),
  invitedBy: z.string(),
  invitedAt: z.iso.datetime(),
});
export type Invite = z.infer<typeof inviteSchema>;
