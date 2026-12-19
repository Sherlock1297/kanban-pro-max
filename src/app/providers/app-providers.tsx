import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { AppearanceSync } from "@/features/appearance";
import { CommandPaletteProvider } from "@/features/command-palette";
import { CreateEventProvider } from "@/features/event-create";
import { CreateProjectProvider } from "@/features/project-create";
import { CreateTaskProvider } from "@/features/task-create";
import { IntlLocaleData } from "@/shared/i18n";

import { QueryProvider } from "./query-provider";

export function AppProviders({ locale, children }: { locale: string; children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AppearanceSync />
      {/* Rendered from a Server Component: locale, messages and time zone are inherited. */}
      <IntlLocaleData locale={locale}>
        <NextIntlClientProvider>
          <QueryProvider>
            <CommandPaletteProvider>
              <CreateTaskProvider>
                <CreateProjectProvider>
                  <CreateEventProvider>{children}</CreateEventProvider>
                </CreateProjectProvider>
              </CreateTaskProvider>
            </CommandPaletteProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </IntlLocaleData>
    </ThemeProvider>
  );
}
