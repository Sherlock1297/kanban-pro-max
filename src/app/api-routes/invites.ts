import "server-only";

import { ALREADY_INVITED, type Invite, createInviteSchema } from "@/entities/user";
import { inviteUpstream, userUpstream } from "@/entities/user/server";
import { BffError, parseJsonBody, withBffErrorHandling } from "@/shared/api/server";

/** POST /api/invites — the person joins once they accept (outside this demo). */
export const createInvite = withBffErrorHandling(async (request: Request) => {
  const input = await parseJsonBody(request, createInviteSchema);
  const [users, pending, me] = await Promise.all([
    userUpstream.list(request.signal),
    inviteUpstream.findByEmail(input.email),
    userUpstream.me(request.signal),
  ]);
  if (pending || users.some((user) => user.email.toLowerCase() === input.email)) {
    throw new BffError(409, ALREADY_INVITED, "This email is already on the team or invited");
  }
  const invite = await inviteUpstream.create({
    ...input,
    invitedBy: me.id,
    invitedAt: new Date().toISOString(),
  });
  return Response.json(invite satisfies Invite, { status: 201 });
});
