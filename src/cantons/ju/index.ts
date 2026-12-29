import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readJuraPlan } from "./zones";

const canton: CantonAdapter = {
  code: "JU",
  // Built in from a download by hand (state 2026-12-10), because geo.jura.ch refuses automated requests. The canton's
  // terms allow this use with the credit below, see PLAN-LICENCE.md. scripts/pack-ju-vs.py repeats it with a newer file.
  fetchExactZones: readJuraPlan,
  attribution: "© Géodonnées de la République et Canton du Jura",
  rules,
  restrictionsUrl: "https://geo.jura.ch/crdppf_server/extract/pdf",
  owner: { url: () => "https://geo.jura.ch/theme/Cadastre", dailyLimit: null, check: "unknown" },
};
export default canton;
