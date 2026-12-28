import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg"],
  outputFileTracingIncludes: { "/api/**": ["data/zones/*.json.gz"] },
};
export default config;
