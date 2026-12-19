import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// The request config lives in the FSD `shared` layer instead of the default `src/i18n/request.ts`.
const withNextIntl = createNextIntlPlugin({
  requestConfig: "./src/shared/i18n/request.ts",
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
