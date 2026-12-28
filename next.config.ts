import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg"],
  // Taken over into the build, so it is the time of the release and not of the start.
  env: { RELEASED_AT: new Date().toISOString() },
  outputFileTracingIncludes: { "/api/**": ["data/*/*.json.gz"] },
};
export default config;
