"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export function ErrorPage({ error, retry }: ErrorPageProps) {
  const t = useTranslations("ErrorPage");

  useEffect(() => {
    // Hook an error reporting service in here.
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-col items-center gap-4 py-32 text-center">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <button type="button" onClick={retry} className="text-sm underline underline-offset-4">
        {t("retry")}
      </button>
    </main>
  );
}
