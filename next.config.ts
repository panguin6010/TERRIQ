import { createHash } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";

/** A fingerprint of each canton's code and plans, so that a release reloads only the cantons it changed. See `dataVersion`. */
function cantonVersions(): string {
  const files = globSync("src/cantons/**/*.{ts,json}").sort();
  const cantons = [...new Set(files.flatMap((file) => /cantons\/([a-z]{2})\//.exec(file)?.[1] ?? []))];
  return JSON.stringify(Object.fromEntries(cantons.map((canton) => {
    const hash = createHash("sha256");
    for (const file of files) if (/cantons\/shared\//.test(file) || file.includes(`cantons/${canton}/`)) hash.update(readFileSync(file));
    return [canton.toUpperCase(), hash.digest("hex").slice(0, 10)];
  })));
}

const config: NextConfig = {
  serverExternalPackages: ["pg"],
  env: { CANTON_VERSIONS: cantonVersions() },
  outputFileTracingIncludes: { "/api/**": ["data/*/*.json.gz"] },
};
export default config;
