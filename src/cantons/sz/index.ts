import type { CantonAdapter } from "../types";
import { municipalities } from "./rules";
import { fetchSchwyzZones } from "./zones";

const canton: CantonAdapter = {
  code: "SZ",
  fetchExactZones: fetchSchwyzZones,
  rules: Object.fromEntries(Object.values(municipalities).map((rules) => [rules.bfs, rules])),
  attribution: "© Kanton Schwyz",
  restrictionsUrl: "https://map.geo.sz.ch/oereb/extract/pdf/",
  owner: { url: ({ e, n }) => `https://map.geo.sz.ch/?lang=de&map_x=${Math.round(e)}&map_y=${Math.round(n)}&map_zoom=9`, dailyLimit: null, check: "unknown" },
};
export default canton;
