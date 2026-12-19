/**
 * One `uz` formatting implementation for the server and the browser.
 *
 * Chrome ships a trimmed ICU: it reports `uz` as supported but formats with root data
 * ("12,345.6", "2026 M12 19", "-2 h" instead of "12 345,6", "19-dekabr", "2 soat oldin").
 * Browsers that do have the data still differ from the server's ICU in details (hour width,
 * date ranges), and any difference breaks hydration. So `uz` formatters are routed to FormatJS
 * ponyfills on both sides; every other locale keeps the native implementation.
 *
 * Installed by `request.ts` on the server and loaded on demand by `IntlLocaleData` in the browser.
 */

// Locale data registers itself in a global queue (`__FORMATJS_*_DATA__`) that `installUzbekIntl` drains.
import "@formatjs/intl-numberformat/locale-data/uz.js";
import "@formatjs/intl-datetimeformat/locale-data/uz.js";
import "@formatjs/intl-relativetimeformat/locale-data/uz.js";
import { DateTimeFormat } from "@formatjs/intl-datetimeformat";
import { NumberFormat } from "@formatjs/intl-numberformat";
import RelativeTimeFormat from "@formatjs/intl-relativetimeformat";

type Locales = string | string[] | undefined;
type DateInput = Date | number | undefined;
type RoutedName = "NumberFormat" | "DateTimeFormat" | "RelativeTimeFormat";

const LANGUAGE = "uz";
const INSTALLED = Symbol.for("app.intl.uz");

export function installUzbekIntl() {
  drainQueue("__FORMATJS_NUMBERFORMAT_DATA__", (data) => NumberFormat.__addLocaleData(...data));
  drainQueue("__FORMATJS_DATETIMEFORMAT_DATA__", (data) => DateTimeFormat.__addLocaleData(...data));
  drainQueue("__FORMATJS_RELATIVETIMEFORMAT_DATA__", (data) =>
    RelativeTimeFormat.__addLocaleData(...data),
  );

  const globals = globalThis as Record<PropertyKey, unknown>;
  // The module can be evaluated more than once (server bundle layers, HMR): route once.
  if (globals[INSTALLED]) return;
  globals[INSTALLED] = true;

  const NativeDateTimeFormat = Intl.DateTimeFormat;
  routeUzbek("NumberFormat", (locales, options) => new NumberFormat(locales, options as never));
  routeUzbek(
    "DateTimeFormat",
    (locales, options) => new UzbekDateTimeFormat(NativeDateTimeFormat, locales, options as never),
  );
  routeUzbek(
    "RelativeTimeFormat",
    (locales, options) => new RelativeTimeFormat(locales, options as never),
  );
}

function drainQueue(key: string, add: (data: never[]) => void) {
  const globals = globalThis as Record<string, unknown>;
  const queue = globals[key];
  if (Array.isArray(queue)) add(queue as never[]);
  delete globals[key];
}

/** Replaces `Intl[name]` with a constructor that sends `uz` to the ponyfill and the rest to the native one. */
function routeUzbek(name: RoutedName, createUzbek: (locales: Locales, options: unknown) => object) {
  const Native = Intl[name] as unknown as new (locales: Locales, options: unknown) => object;

  function Routed(locales?: Locales, options?: unknown) {
    // Returning an object from a constructor makes `new Routed()` return it.
    return isUzbek(locales) ? createUzbek(locales, options) : new Native(locales, options);
  }
  // Keeps the statics (`supportedLocalesOf`) and `instanceof` for native instances.
  Object.setPrototypeOf(Routed, Native);
  Routed.prototype = Native.prototype;

  Object.defineProperty(Intl, name, { value: Routed, writable: true, configurable: true });
}

function isUzbek(locales: Locales): boolean {
  const [first] = Intl.getCanonicalLocales(locales);
  return first !== undefined && new Intl.Locale(first).language === LANGUAGE;
}

/**
 * The ponyfill needs IANA time zone data (~390 KB) for any zone but UTC. Instead the native
 * engine, which has the zones, turns the instant into wall-clock time, and the ponyfill
 * formats that wall-clock time as UTC. `timeZoneName` would show "UTC"; the app does not use it.
 */
class UzbekDateTimeFormat {
  readonly #formatter: InstanceType<typeof DateTimeFormat>;
  readonly #wallClock: Intl.DateTimeFormat;
  readonly #timeZone: string;

  constructor(
    NativeDateTimeFormat: typeof Intl.DateTimeFormat,
    locales: Locales,
    options: Intl.DateTimeFormatOptions = {},
  ) {
    this.#wallClock = new NativeDateTimeFormat("en-US", {
      timeZone: options.timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    this.#timeZone = this.#wallClock.resolvedOptions().timeZone;
    this.#formatter = new DateTimeFormat(locales, {
      ...options,
      timeZone: "UTC",
    } as never);
  }

  // `format` is a bound getter in the spec, so it also works detached.
  format = (date?: DateInput) => this.#formatter.format(this.#toWallClock(date));

  formatToParts(date?: DateInput) {
    return this.#formatter.formatToParts(this.#toWallClock(date));
  }

  formatRange(start: DateInput, end: DateInput) {
    return this.#formatter.formatRange(this.#toWallClock(start), this.#toWallClock(end));
  }

  formatRangeToParts(start: DateInput, end: DateInput) {
    return this.#formatter.formatRangeToParts(this.#toWallClock(start), this.#toWallClock(end));
  }

  resolvedOptions() {
    return { ...this.#formatter.resolvedOptions(), timeZone: this.#timeZone };
  }

  #toWallClock(date: DateInput): number {
    const time = date === undefined ? Date.now() : Number(date);
    const field: Record<string, number> = {};
    // Throws a RangeError for an invalid date, as the native format does.
    for (const { type, value } of this.#wallClock.formatToParts(time)) field[type] = Number(value);
    const milliseconds = ((time % 1000) + 1000) % 1000;
    return Date.UTC(
      field.year,
      field.month - 1,
      field.day,
      field.hour,
      field.minute,
      field.second,
      milliseconds,
    );
  }
}
