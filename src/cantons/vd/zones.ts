import { UpstreamError } from "@/data/http";
import { fetchRestrictions, mainZone, type ReadZone, type Restriction } from "../shared/oereb";
import type { PlotRef, PlotZone, ZoneUse } from "../types";

const HOST = "www.rdppf.vd.ch";
export const SERVICE = `https://${HOST}/ws/RdppfSVC.svc`;

/** The canton's harmonised zone types. What is missing here, such as "Affectation non renseignée", stays unknown. */
const USES: [RegExp, ZoneUse][] = [
  [/^Zone d'habitation/, "residential"],
  [/^Zone mixte/, "mixed"],
  [/^Zone centrale/, "centre"],
  [/^Zone d'activités économiques/, "work"],
  [/^Zone affectée à des besoins publics/, "public"],
  [/^Zone (de verdure|de site construit protégé|de protection)/, "restricted"],
  [/^(Zone (agricole|viticole|para-agricole|intermédiaire|ferroviaire|militaire|d'aérodrome|d'extraction|des eaux|de desserte|de sport|de tourisme|de production d'énergie|pour petites entités)|Aire forestière)/, "other"],
];
/** Municipalities may allow trade in a zone that the canton files under housing: "Zone mixte de forte densité". */
const WITH_TRADE = /mixte|activités|commerce|artisan/i;

/** Rulebooks about something else, and documents that only list changes. */
const SIDE = /arbres|modifi|addenda|complément|avenant|zones? réservée/i;
/** A zone comes with up to 30 documents. The code of a neighbourhood plan goes before the general one, because it replaces it. */
function ruleBook(documents: Restriction["documents"]): string | undefined {
  const books = documents.filter(({ title, kind }) => kind === "provision" && /règlement/i.test(title) && !SIDE.test(title));
  return (books.find(({ title }) => /quartier|partiel/i.test(title)) ?? books.find(({ title }) => /affectation|extension|construction|am[ée]nagement/i.test(title)))?.url;
}

/**
 * `text` is the canton's type, "Zone d'habitation de faible densité 15 LAT". The legend adds the municipality's own
 * name in brackets, "… 15 LAT (Zone de villas I)", or several with slashes when the type covers more than one.
 */
export const readZone: ReadZone = ({ subTheme, text, legend, documents }) => {
  if (subTheme !== "ch.VD.Affectationsprimaires") return null;
  const type = text.replace(/’/g, "'").replace(/ \d\d LAT.*$/, "");
  const use = USES.find(([pattern]) => pattern.test(type))?.[1];
  if (!use) return null;
  const own = legend?.startsWith(`${text} (`) ? legend.slice(text.length + 2, -1).replace(/ \d\d LAT/g, "").trim() : "";
  const name = own || type;
  const trade = use === "residential" && !name.includes(" / ") && WITH_TRADE.test(name);
  const documentUrl = ruleBook(documents);
  return { code: name, name, use: trade ? "mixed" : use, ...(documentUrl && { documentUrl }) };
};

/** Share of the plot that the primary zones in force cover together. The canton's plan has no gaps, so this should be 1. */
export const covered = (restrictions: Restriction[]) =>
  restrictions.reduce((sum, { subTheme, inForce, share }) => sum + (subTheme === "ch.VD.Affectationsprimaires" && inForce ? share ?? 0 : 0), 0);

const COMPLETE = 0.97;

/** Null when the zone that covers most of the plot has no known type, because a smaller part would mislead. */
export function readPlot(restrictions: Restriction[]): PlotZone | null {
  const zone = mainZone(restrictions, readZone);
  const named = restrictions.reduce((sum, entry) => sum + (entry.inForce && readZone(entry) ? entry.share ?? 0 : 0), 0);
  return zone && zone.share >= 1 - named ? zone : null;
}

/**
 * Under load the service leaves out some or all zones of a plot without saying so (seen on 2026-12-28 for about
 * a third of the extracts, complete when asked again). An extract with gaps is therefore asked for again.
 */
export async function lookupZone({ egrid }: PlotRef): Promise<PlotZone | null> {
  if (!egrid) return null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const restrictions = await fetchRestrictions(SERVICE, egrid, "fr");
    if (!restrictions) return null;
    if (covered(restrictions) >= COMPLETE) return readPlot(restrictions);
  }
  throw new UpstreamError(HOST, null, `the extract for ${egrid} does not cover the whole plot`);
}
