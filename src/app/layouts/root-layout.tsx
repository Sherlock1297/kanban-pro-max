import type { Metadata } from "next";
import { locale as localeParam } from "next/root-params";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { APPEARANCE_SCRIPT } from "@/features/appearance";
import { routing } from "@/shared/i18n";

import { AppProviders } from "../providers";
import { AppShell } from "./app-shell";
import "../styles/globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

/** With Cache Components every root param needs at least one prerendered value. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return {
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
  };
}

export async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await localeParam();
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    // next-themes and APPEARANCE_SCRIPT set the theme class and the appearance
    // attributes on <html> before hydration.
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <AppProviders locale={locale}>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
