import type { CantonAdapter } from "../types";
import { fetchGlarusZones, rules } from "./zones";

const canton: CantonAdapter = {
  code: "GL",
  fetchExactZones: fetchGlarusZones,
  rules,
  attribution: "© Kanton Glarus, swisstopo",
  restrictionsUrl: "https://map.geo.gl.ch/oereb/extract/pdf/",
  owner: { url: ({ e, n }) => `https://map.geo.gl.ch/?c=${Math.round(e)},${Math.round(n)}&s=1000`, dailyLimit: null, check: "unknown" },
};
export default canton;
