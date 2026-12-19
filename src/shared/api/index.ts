// Client-safe API. Server-only helpers: `@/shared/api/server`.
export { ApiError, type BffErrorBody } from "./api-error";
export { bffFetch } from "./bff-client";
export { getQueryClient } from "./query-client";
