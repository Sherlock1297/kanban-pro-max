import createMiddleware from "next-intl/middleware";

import { routing } from "@/shared/i18n/routing";

// Next.js 16: `middleware.ts` was renamed to `proxy.ts`.
// next-intl negotiates the locale and redirects `/` -> `/{locale}`.
const proxy = createMiddleware(routing);

export default proxy;

export const config = {
  // Match every pathname except:
  // - BFF route handlers (`/api`) and Next.js/Vercel internals
  // - files with an extension (e.g. `favicon.ico`)
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
