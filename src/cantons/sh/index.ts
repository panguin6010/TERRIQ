import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { fetchSchaffhausenZones } from "./zones";

const canton: CantonAdapter = {
  code: "SH",
  fetchExactZones: fetchSchaffhausenZones,
  rules,
  attribution: "© Amt für Geoinformation Kanton Schaffhausen",
  restrictionsUrl: "https://oereb.geo.sh.ch/extract/pdf/",
  owner: { url: () => "https://map.geo.sh.ch", dailyLimit: null },
};
export default canton;
