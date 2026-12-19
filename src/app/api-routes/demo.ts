import "server-only";

import { z } from "zod";

import { upstreamFetch, withBffErrorHandling } from "@/shared/api/server";

/**
 * POST /api/demo/reset — "Settings → Reset demo data".
 * The demo upstream regenerates its sample workspace.
 */
export const resetDemoData = withBffErrorHandling(async () => {
  await upstreamFetch("/demo/reset", z.object({ seededAt: z.iso.datetime() }), {
    method: "POST",
  });
  return new Response(null, { status: 204 });
});
