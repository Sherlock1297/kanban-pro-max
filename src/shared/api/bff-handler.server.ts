import "server-only";

import { connection } from "next/server";
import { z } from "zod";

import type { BffErrorBody } from "./api-error";
import { UpstreamError } from "./upstream.server";

const MAX_JSON_BODY_BYTES = 100 * 1024;

/** Error with an HTTP status that is safe to show to the client. */
export class BffError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly issues?: { path: string; message: string }[],
  ) {
    super(message);
    this.name = "BffError";
  }
}

function errorResponse(status: number, body: BffErrorBody["error"]) {
  return Response.json({ error: body } satisfies BffErrorBody, { status });
}

function toErrorResponse(error: unknown): Response {
  if (error instanceof BffError) {
    return errorResponse(error.status, {
      code: error.code,
      message: error.message,
      issues: error.issues,
    });
  }

  if (error instanceof DOMException && error.name === "TimeoutError") {
    return errorResponse(504, { code: "UPSTREAM_TIMEOUT", message: "Upstream timeout" });
  }

  if (error instanceof UpstreamError) {
    console.error(error);
    // Do not leak upstream details. Keep 404 so the client can react to it.
    return error.status === 404
      ? errorResponse(404, { code: "NOT_FOUND", message: "Not found" })
      : errorResponse(502, { code: "UPSTREAM_ERROR", message: "Bad gateway" });
  }

  console.error(error);
  return errorResponse(500, { code: "INTERNAL_ERROR", message: "Internal server error" });
}

/**
 * Wraps a BFF route handler:
 * - opts it into request-time rendering (a BFF must never be prerendered at build time);
 * - converts thrown errors into a uniform JSON error response.
 */
export function withBffErrorHandling<TArgs extends unknown[]>(
  handler: (...args: TArgs) => Promise<Response>,
) {
  return async (...args: TArgs): Promise<Response> => {
    await connection();
    try {
      return await handler(...args);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

/**
 * Reads and validates a JSON request body.
 * Requiring `application/json` also blocks simple cross-site form posts (CSRF),
 * because such a request needs a CORS preflight that we never allow.
 */
export async function parseJsonBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new BffError(415, "UNSUPPORTED_MEDIA_TYPE", "Expected application/json");
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_JSON_BODY_BYTES) {
    throw new BffError(413, "PAYLOAD_TOO_LARGE", "Request body is too large");
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BffError(400, "INVALID_JSON", "Malformed JSON");
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    throw new BffError(
      400,
      "VALIDATION_ERROR",
      "Validation failed",
      result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    );
  }
  return result.data;
}

/** Reads and validates the query string of a BFF request. */
export function parseSearchParams<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): z.output<TSchema> {
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const result = schema.safeParse(query);
  if (!result.success) {
    throw new BffError(
      400,
      "VALIDATION_ERROR",
      "Invalid query parameters",
      result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    );
  }
  return result.data;
}
