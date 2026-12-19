"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import type { z } from "zod";

/**
 * Localized zod error map. Pass it to `zodResolver(schema, { error })`
 * so one schema serves both the BFF (server) and the forms (localized UI).
 */
export function useZodErrorMap(): z.core.$ZodErrorMap {
  const t = useTranslations("Validation");

  return useCallback<z.core.$ZodErrorMap>(
    (issue) => {
      switch (issue.code) {
        case "invalid_type":
          // An empty number input gives NaN (`valueAsNumber`).
          return issue.input === undefined || Number.isNaN(issue.input)
            ? t("required")
            : t("invalid");
        case "invalid_format":
          return issue.input === "" ? t("required") : t("invalid");
        case "too_small":
          if (issue.origin === "string") {
            return Number(issue.minimum) <= 1
              ? t("required")
              : t("tooShort", { min: Number(issue.minimum) });
          }
          if (issue.origin === "array") return t("pickAtLeast", { min: Number(issue.minimum) });
          break;
        case "too_big":
          if (issue.origin === "string") return t("tooLong", { max: Number(issue.maximum) });
          break;
        case "invalid_value":
          return t("invalidOption");
        case "custom":
          // Cross-field rules name their message with `params: { code }`.
          if (issue.params?.code === "dueBeforeStart") return t("dueBeforeStart");
          break;
      }
      return t("invalid");
    },
    [t],
  );
}
