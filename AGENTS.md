<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

- **Architecture: Feature-Sliced Design.** Root `app/` holds Next.js routing only (thin re-exports).
  Code lives in `src/{app,pages,widgets,features,entities,shared}`; a layer imports only from layers below it.
- Import slices only via their public API: `@/<layer>/<slice>` (client-safe `index.ts`) or
  `@/<layer>/<slice>/server` (server-only). ESLint enforces this. Do not delete the root `pages/` folder.
- **BFF:** the browser calls only `/api/*` via `bffFetch`. Upstream calls go through `upstreamFetch`
  (`@/shared/api/server`) with paths from code. Server Components read the upstream directly.
- **Data fetching:** TanStack Query with `queryOptions` factories in `entities/*/api`; server prefetch +
  `HydrationBoundary`. Do not use Server Actions as `queryFn`.
- **Forms:** React Hook Form + `zodResolver(schema, { error: useZodErrorMap() })`; reuse the entity Zod schema.
- **i18n:** next-intl; every UI string goes to `messages/{ru,en,uz}.json` (ru is the typed source).
  Use navigation helpers from `@/shared/i18n`, not `next/link` / `next/navigation`.
- Use `useId()` for DOM ids (Cache Components keeps hidden routes mounted).
- Package manager and runtime: **Bun** (`bun install`, `bun add`, `bunx`). Never use npm/yarn/pnpm or commit other lockfiles.
- Before finishing: `bun typecheck && bun lint && bun run build`.
