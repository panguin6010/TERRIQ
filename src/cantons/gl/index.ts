import type { CantonAdapter } from "../types";
import { fetchGlarusZones, rules } from "./zones";

const canton: CantonAdapter = {
  code: "GL",
  fetchExactZones: fetchGlarusZones,
  rules,
  attribution: "© Kanton Glarus, swisstopo",
  restrictionsUrl: "https://map.geo.gl.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.gl.ch", dailyLimit: null },
};
export default canton;
