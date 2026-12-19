import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import pluginQuery from "@tanstack/eslint-plugin-query";

// FSD layers that consist of slices (`app` and `shared` consist of segments only).
const SLICED_LAYERS = ["pages", "widgets", "features", "entities"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...pluginQuery.configs["flat/recommended"],
  {
    files: ["src/**/*.{ts,tsx}", "app/**/*.{ts,tsx}", "proxy.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // FSD: a slice is consumed only through its public API
              // (`index.ts`, or `server.ts` for server-only code).
              group: SLICED_LAYERS.flatMap((layer) => [`@/${layer}/*/*`, `!@/${layer}/*/server`]),
              message:
                "Import a slice through its public API: `@/<layer>/<slice>` or `@/<layer>/<slice>/server`.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
