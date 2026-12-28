import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://oereb.ai.ch/ktai/wsgi/oereb";

const canton: CantonAdapter = {
  code: "AI",
  /** This wording is set by the canton: https://models.geo.ai.ch/Nutzungsbedingungen_AI_annex-123-2.pdf */
  attribution: "Grundlage/Quelle: Geodaten Kanton/Bezirke Appenzell I.Rh.",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.geoportal.ch/ktai/map/40", dailyLimit: null },
};
export default canton;
