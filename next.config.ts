import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg"],
  outputFileTracingIncludes: { "/api/**": ["data/*/*.json.gz"] },
};
export default config;
