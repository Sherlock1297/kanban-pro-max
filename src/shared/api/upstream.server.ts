import "server-only";

import type { z } from "zod";

import { getServerEnv } from "@/shared/config/env.server";

/** Upstream API failure. Mapped to 502/504 by `withBffErrorHandling`. */
export class UpstreamError extends Error {
  constructor(
    readonly status: number,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "UpstreamError";
  }
}

type UpstreamRequestInit = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

/**
 * Server-only client for the upstream API.
 *
 * Following the Next.js BFF guide:
 * - the path comes from our code, never from the incoming request URL;
 * - only the headers the upstream needs are sent (no blind forwarding of cookies);
 * - redirects are rejected and every request has a timeout;
 * - the response is validated before it leaves the server.
 */
export async function upstreamFetch<TSchema extends z.ZodType>(
  path: `/${string}`,
  schema: TSchema,
  { method = "GET", body, signal }: UpstreamRequestInit = {},
): Promise<z.output<TSchema>> {
  const { API_URL, API_TOKEN, API_TIMEOUT_MS } = getServerEnv();

  // Keep a possible base path of API_URL (e.g. https://api.example.com/v1).
  const base = API_URL.endsWith("/") ? API_URL : `${API_URL}/`;
  const url = new URL(path.slice(1), base);

  const timeout = AbortSignal.timeout(API_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      redirect: "error",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(API_TOKEN && { Authorization: `Bearer ${API_TOKEN}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    // Timeouts/aborts are handled by the caller; anything else is a network failure.
    if (error instanceof DOMException) throw error;
    throw new UpstreamError(503, `Upstream ${method} ${url.pathname} is unreachable`, {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new UpstreamError(response.status, `Upstream ${method} ${url.pathname} failed`);
  }

  const result = schema.safeParse(await response.json());
  if (!result.success) {
    throw new UpstreamError(
      502,
      `Upstream ${method} ${url.pathname} returned an unexpected payload`,
    );
  }
  return result.data;
}
