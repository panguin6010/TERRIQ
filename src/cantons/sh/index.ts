import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { fetchSchaffhausenZones } from "./zones";

const canton: CantonAdapter = {
  code: "SH",
  fetchExactZones: fetchSchaffhausenZones,
  rules,
  attribution: "© Amt für Geoinformation Kanton Schaffhausen",
  restrictionsUrl: "https://oereb.geo.sh.ch/extract/pdf/",
  owner: { url: ({ e, n }) => `https://map.geo.sh.ch/geoportal/?center=${Math.round(e)},${Math.round(n)}&scale=1000`, dailyLimit: null, check: "unknown" },
};
export default canton;
