import type { routing } from "./routing";
import type messages from "../../../messages/ru.json";

// Strict typing for locales and message keys (`t("...")` is checked against ru.json).
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
