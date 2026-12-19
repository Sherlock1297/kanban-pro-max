import { locale as localeParam } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";
import { installUzbekIntl } from "./uzbek-intl";

// The browser formats `uz` with the same FormatJS implementation (see `IntlLocaleData`),
// so server and client output match whatever ICU either side ships.
installUzbekIntl();

/** One explicit time zone keeps server- and client-rendered dates identical. */
function resolveTimeZone() {
  const timeZone = process.env.APP_TIME_ZONE || "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return timeZone;
  } catch {
    throw new Error(`APP_TIME_ZONE "${timeZone}" is not a valid IANA time zone`);
  }
}

export default getRequestConfig(async ({ locale }) => {
  // `locale` is only set when it was passed explicitly, e.g. `getTranslations({ locale })`.
  // Otherwise read the `[locale]` segment of the root layout (Next.js 16.3+).
  if (!locale) {
    const param = await localeParam();
    if (!hasLocale(routing.locales, param)) notFound();
    locale = param;
  }

  return {
    locale,
    timeZone: resolveTimeZone(),
    messages: (await import(`../../../messages/${locale}.json`)).default,
  };
});
