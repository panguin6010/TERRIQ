import type { CantonAdapter } from "../types";
import { rules } from "./rules";

const SERVICE = "https://prozessor-oereb.ur.ch/oereb";

/**
 * `lookupZone` is off: the extract service's robots.txt disallows automated access (checked 2026-12-29).
 * `readZone` is ready and tested. With Lisag AG's permission, add: lookupZone: oerebLookup(SERVICE, readZone).
 */
const canton: CantonAdapter = {
  code: "UR",
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: ({ e, n }) => `https://geo.ur.ch/?basemap=AVGRAU&center=${Math.round(e)},${Math.round(n)}&zoom=24`, dailyLimit: null, check: "unknown" },
};
export default canton;
