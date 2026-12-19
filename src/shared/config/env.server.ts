import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  API_URL: z.url(),
  API_TOKEN: z
    .string()
    .optional()
    .transform((value) => value || undefined),
  API_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/**
 * Validated server-only environment. Parsed lazily so that `next build`
 * does not fail when the variables are only provided at runtime.
 */
export function getServerEnv(): ServerEnv {
  if (!cached) {
    const result = serverEnvSchema.safeParse(process.env);
    if (!result.success) {
      throw new Error(`Invalid server environment:\n${z.prettifyError(result.error)}`);
    }
    cached = result.data;
  }
  return cached;
}
