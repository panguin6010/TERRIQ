import { fetchRestrictions, mainZone, type ReadZone, type Restriction } from "../shared/oereb";
import type { PlotRef, PlotZone, ZoneUse } from "../types";

export const SERVICE = "https://crdpp.geo.ti.ch/oereb2";

/** Hazards, protection, noise and outlines lie on top of the zones. "Vuoto pianificatorio" and the like name no zone at all. */
const NOT_A_ZONE =
  /pericol|rischio|protezion|protett|archeolog|immission|rumore|\bVLI\b|spazio riservato|(area|comprensorio|perimetro|zona) (di|d') ?(rispetto|pianificazione)|bene (cultural|natural)|^(limite|linea|perimetro|confine|comparto|comprensorio|grado|fascia|punti|paesagg|scivolament|crollo|valangh|alluvion|esondazion|affiorament)|vuoto|sospes|senza destinazione|disciplinat|particolareggiat|destinazione vincolata|piano di quartiere/i;

/** The type codes only number the plan's symbols, so the name decides. The first match counts. */
const USES: [RegExp, ZoneUse][] = [
  [/pubblic|scolastic|sportiv|cimiter|^(AP|EP|AEP)\b/i, "public"],
  [/agricol|forest|bosc|selv|strad|ferrovi|aeroport|lago|acqua|parco|prat[io]\b|avvicendamento|SAC\b|sentier|percors|pedonal|posteggi|marciapied|campegg/i, "other"],
  [/(residenzial|abitativ).*(artigian|commercial|amministrativ|lavorativ|produttiv)|(artigian|commercial|amministrativ|lavorativ|produttiv).*(residenzial|abitativ)|\bmist[ao]\b/i, "mixed"],
  [/nucle[oi]|central[ei]|\bcentro\b/i, "centre"],
  [/residenzial|abitativ/i, "residential"],
  [/artigian|industrial|commercial|amministrativ|lavorativ|produttiv/i, "work"],
  // Zone names in Bellinzona and Faido leave out the word for housing: "Zona edificabile estensiva".
  [/\b(in|es)tensiva\b/i, "residential"],
  [/verde|svago/i, "restricted"],
];

/** The abbreviation stands in front ("RU2 - Zona …", "R3 Zona …") or at the end ("… (R2)", "… UC1"). "(PR89)" is a year. */
const CODE = /^([A-Z]{1,4}\d{0,2}[a-z]{0,2}) (?:- )?Zona|\((?!PR\d)([A-Z]{1,4}\d{0,2})\)$| ([A-Z]{1,3}\d)$/;

export const readZone: ReadZone = ({ theme, text }) => {
  const use = theme === "ch.Nutzungsplanung" && !NOT_A_ZONE.test(text) && USES.find(([name]) => name.test(text))?.[1];
  if (!use) return null;
  const name = text.replace(/ \(GdS I+V?\)$/, ""); // The noise level is not part of the name.
  const code = CODE.exec(name);
  // "Zona residenziale intensiva a 7 piani"
  const floors = /\ba (\d) piani\b/i.exec(name)?.[1];
  return { code: code?.[1] ?? code?.[2] ?? code?.[3] ?? name, name, use, floors: floors ? Number(floors) : null };
};

/** A plot appears in the zone, traffic and landscape plans, each repeating the same zones. Every zone is kept from one plan only. */
export function withoutRepeats(restrictions: Restriction[]): Restriction[] {
  const totals = new Map<string, Map<string | null, number>>();
  for (const { text, subTheme, inForce, share } of restrictions) {
    if (!inForce) continue;
    const plans = totals.get(text) ?? new Map<string | null, number>();
    totals.set(text, plans.set(subTheme, (plans.get(subTheme) ?? 0) + (share ?? 0)));
  }
  const plan = new Map([...totals].map(([text, plans]) => [text, [...plans].sort((a, b) => b[1] - a[1])[0]![0]]));
  return restrictions.filter(({ text, subTheme }) => plan.get(text) === subTheme);
}

/** Null when most of the plot is in something whose use the name does not tell, because a smaller part would mislead. */
export function readPlot(all: Restriction[]): PlotZone | null {
  const restrictions = withoutRepeats(all);
  const zone = mainZone(restrictions, readZone);
  const named = restrictions.reduce((sum, entry) => sum + (entry.inForce && readZone(entry) ? entry.share ?? 0 : 0), 0);
  return zone && zone.share >= 1 - named ? zone : null;
}

export async function lookupZone({ egrid }: PlotRef): Promise<PlotZone | null> {
  const restrictions = egrid ? await fetchRestrictions(SERVICE, egrid, "it") : null;
  return restrictions && readPlot(restrictions);
}
