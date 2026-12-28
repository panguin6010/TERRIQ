import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg"],
  outputFileTracingIncludes: { "/api/**": ["src/db/schema.sql"] },
};
export default config;
