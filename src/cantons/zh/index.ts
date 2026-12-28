import type { CantonAdapter } from "../types";
import { fetchZurichZones } from "./zones";

const canton: CantonAdapter = {
  code: "ZH",
  fetchExactZones: fetchZurichZones,
  rules: {}, // The figures come with each polygon of the zoning plan.
  restrictionsUrl: "https://maps.zh.ch/oereb/v2/extract/pdf/",
  owner: {
    // The map "Eigentumsauskunft". 5 lookups per day and mobile number, each with an SMS code, and no scripts in between:
    // https://www.notariate-zh.ch/de/grundbuch/elektronische-eigentumsabfrage
    url: ({ e, n }) => `https://geo.zh.ch/maps?initialMapIds=DLGAKSZH&x=${Math.round(e)}&y=${Math.round(n)}&scale=750`,
    dailyLimit: 5,
    check: "sms",
  },
};
export default canton;
