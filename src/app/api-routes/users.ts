import "server-only";

import { userUpstream } from "@/entities/user/server";
import { withBffErrorHandling } from "@/shared/api/server";

/** GET /api/me — the signed-in user. */
export const getMe = withBffErrorHandling(async (request: Request) =>
  Response.json(await userUpstream.me(request.signal)),
);

/** GET /api/users — everyone in the workspace. */
export const getUsers = withBffErrorHandling(async (request: Request) =>
  Response.json(await userUpstream.list(request.signal)),
);
