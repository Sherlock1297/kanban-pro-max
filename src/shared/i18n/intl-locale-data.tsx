"use client";

import { type ReactNode, use } from "react";

/**
 * Holds rendering until the browser formats `locale` the way the server does.
 *
 * `uz` is formatted with FormatJS on both sides (see `uzbek-intl.ts`), so for it the polyfill
 * chunk is loaded on demand: while it loads, React keeps the server HTML and hydrates afterwards.
 * Other locales render at once and never download the chunk.
 *
 * Must wrap `NextIntlClientProvider`: next-intl binds the `Intl` constructors when the provider is created.
 */
export function IntlLocaleData({ locale, children }: { locale: string; children: ReactNode }) {
  const pending = pendingLocaleData(locale);
  if (pending) use(pending);
  return children;
}

let uzbekReady = false;
let uzbekData: Promise<void> | undefined;

function pendingLocaleData(locale: string): Promise<void> | undefined {
  // On the server `request.ts` has installed it already.
  if (locale !== "uz" || uzbekReady || typeof window === "undefined") return undefined;

  uzbekData ??= import("./uzbek-intl")
    .then(({ installUzbekIntl }) => installUzbekIntl())
    // Without the chunk (offline) render with the native data rather than an error screen.
    .catch((error: unknown) => console.error(error))
    .finally(() => {
      uzbekReady = true;
    });
  return uzbekData;
}
