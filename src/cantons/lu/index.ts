import type { CantonAdapter } from "../types";
import { fetchLuzernZones } from "./zones";

// On 2026-12-28 svc.geo.lu.ch answered our server with 403 for the PDF extract, while the same extract as
// JSON worked. The address is the official one from the federal ÖREB register, and only people open it.
const canton: CantonAdapter = {
  code: "LU",
  fetchExactZones: fetchLuzernZones,
  attribution: "© Raumdatenpool Kanton Luzern",
  rules: {}, // The figures come with each polygon of the zoning plan.
  restrictionsUrl: "https://svc.geo.lu.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.lu.ch/objekte/grundbuchplan", dailyLimit: null },
};
export default canton;
