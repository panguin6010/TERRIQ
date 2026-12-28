import type { CantonAdapter } from "../types";
import { fetchLuzernZones } from "./zones";

// The robots.txt of svc.geo.lu.ch (the ÖREB extracts) excludes all automated requests, and its PDF extract answered
// our server with 403. So the app only links to it for a person to open, and must not read it.
const canton: CantonAdapter = {
  code: "LU",
  fetchExactZones: fetchLuzernZones,
  attribution: `© ${new Date().getFullYear()}, rawi Kanton Luzern`,
  rules: {}, // The figures come with each polygon of the zoning plan.
  restrictionsUrl: "https://svc.geo.lu.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.lu.ch/objekte/grundbuchplan", dailyLimit: null },
};
export default canton;
