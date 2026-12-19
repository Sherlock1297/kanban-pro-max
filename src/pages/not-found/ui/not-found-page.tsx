import { useTranslations } from "next-intl";

import { Link } from "@/shared/i18n";

export function NotFoundPage() {
  const t = useTranslations("NotFoundPage");

  return (
    <main className="flex flex-col items-center gap-4 py-32 text-center">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <Link href="/" className="text-sm underline underline-offset-4">
        {t("backHome")}
      </Link>
    </main>
  );
}
