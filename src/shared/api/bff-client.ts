import type { z } from "zod";

import { ApiError, type BffErrorBody } from "./api-error";

type BffPath = `/api/${string}`;

type BffRequestInit = Omit<RequestInit, "body"> & {
  /** Serialized to JSON. */
  body?: unknown;
};

/**
 * Browser-side client for the BFF (`/api/*` route handlers).
 * The browser never talks to the upstream API directly.
 * Responses are validated with a zod schema.
 */
export async function bffFetch<TSchema extends z.ZodType>(
  path: BffPath,
  schema: TSchema,
  { body, headers, ...init }: BffRequestInit = {},
): Promise<z.output<TSchema>> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const error = (payload as BffErrorBody | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "UNKNOWN",
      error?.message ?? response.statusText,
    );
  }

  return schema.parse(payload);
}
