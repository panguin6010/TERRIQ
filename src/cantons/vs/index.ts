import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readValaisPlan } from "./zones";

const canton: CantonAdapter = {
  code: "VS",
  // Built in from a download by hand (state 2026-12-10), because the cantonal servers refuse automated requests. The
  // plan is under CC BY-SA 4.0, see PLAN-LICENCE.md. scripts/pack-ju-vs.py repeats it with a newer file.
  fetchExactZones: readValaisPlan,
  attribution: "Plans d'affectation : Etat du Valais (CC BY-SA 4.0)",
  rules,
  restrictionsUrl: "https://rdppf.apps.vs.ch/extract/pdf/",
  // 10 lookups per person and day, after registering. The page links the lookup and lists the municipalities it covers.
  owner: { url: () => "https://www.vs.ch/fr/web/srf/consultation-en-ligne-du-registre-foncier", dailyLimit: 10, check: "account" },
};
export default canton;
