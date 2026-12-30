import { numbersBefore } from "@/search/mergers";
import type { ExactZone, MunicipalityContext, ZoneRule, ZoneUse } from "../types";
import { fromPlan, NOTHING, type PackedZone } from "../ju/plans";
import { rules } from "./rules";

/** One zone of the canton's plan. Written by scripts/pack-ju-vs.py. */
export interface PlanZone extends PackedZone {
  /** Three digits, the first two are the federal type, e.g. "111" for housing. From 180 on: roads, farmland, forest. */
  type: string;
  /** The plan holds a remark about this area, which is not in the file. */
  remark?: boolean;
}

const USES: Record<string, ZoneUse> = { 11: "residential", 12: "work", 13: "mixed", 14: "centre", 15: "public", 16: "restricted", 17: "other" };

const plain = (name: string) => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9.]+/g, " ").replace(/^(zone|a) | (?=s\b)/g, "").trim();

/** What the plan adds to a zone's name: land that can only be built on later, or only with a further plan. */
const CONDITIONS = [
  /à aménager/i, /différée?s?(?!\p{L})/iu, /\(?mit späterer? Nut\p{L}+(?: ZSN)?\)/iu, /\(?2\. (?:Etappe|Erschliessungsetappe)\)?/i, /zweite Erschliessungspriorität/i,
  /plan de quartier oblig.*$/i, /mit Sondernutzungsplan/i, /nach QP|laut QP/, /rez contigu/i, /Secteur à prescriptions spéciales/i, /\(landsch.*?\)/, /\(Vorbehalt Erschliessung\)/,
];

/** Splits "Zone chalets à aménager" into the zone and what the plan adds to it. */
export function split(name: string): { base: string; conditions: string[] } {
  const conditions: string[] = [];
  let base = name;
  for (const pattern of CONDITIONS) base = base.replace(pattern, (found) => (conditions.push(found.replace(/^\(|\)$/g, "")), " "));
  return { base: base.replace(/\s+/g, " ").replace(/[\s-]+$/, "").trim(), conditions };
}

/**
 * How the plans name the zones of the building codes that we read, where neither name nor abbreviation agrees. An empty
 * code: the names look alike, but it is not certain that the plan means that zone (mostly in merged municipalities).
 */
const SAME: Record<number, Record<string, string>> = {
  6002: {
    Landhauszone: "LHZ", "Landhauszone A": "LHZ", "Landhauszone B": "LHZ", "Landhauszone C": "LHZ", "Wohnzone W2 - A (lamdschaftlich empfinndliches Baugebiet) LEB": "W2",
    "Gewerbezone - DS 3": "G", "Gewerbezone - DS 4": "G", "Zone für Touristische Bauten und Anlagen tB+A": "t B+A",
  },
  6021: {
    "Zone d'habitation collective 0.60": "Zone 4", "Zone du centre du village": "Zone 1", "Zone industrielle 0.80": "Zone 7", "Zone mixte résidentielle et artisanale 0.60": "Zone 6",
  },
  6024: {
    'Zone de Mayens "D" H050': "Zone 8", "Zone de mayens H05": "Zone 8", "Zone des centres villageois H 80": "Zone 1", "Zone extensive des centres villageois H60": "Zone 2",
    "Zone habitation collective H50": "Zone 4", "Zone habitation collective H80": "Zone 3", "zone habitations collectives H 80": "Zone 3",
    "Zone habitation individuelle B H20": "Zone 6", "Zone habitation individuelle C H10": "Zone 7", "Zone mixte artisanat et habitation H60": "Zone 9",
    "zone habitations individuelles A à caractère résidentiel H 30": "Zone 5",
  },
  6037: {
    "Zone village": "V1", "Zone extension village": "V2", "Zone hameau": "V3", "Zone village et extension village": "Vollèges, zone village et extension",
    "Zone moyenne densité 1": "Vollèges, zone de moyenne densité 1", "Zone moyenne densité 2": "Vollèges, zone de moyenne densité 2",
    "Zone faible densité 1": "Vollèges, zone de faible densité 1", "Zone faible densité 2": "Vollèges, zone de faible densité 2",
  },
  6083: {
    "Zone d'habitation collective, de moyenne densité, 0.60": "Zone 4", "Zone d'habitation du village, de moyenne densité, 0.6": "Zone 3",
    "Zone d'habitation individuelle, de faible densité, 0.30": "Zone 5", "Zone extensive du vieux village, de forte densité, 0.80": "Zone 2",
    "Zone mixte artisanale, commerciale et d'habitation 0.50": "Zone 8",
  },
  6084: {
    "Zone d'habitation de faible densité A": "Zone touristique d'habitation à faible densité A", "Zone d'habitation de faible densité B": "Zone touristique d'habitation à faible densité B",
    "Zone d'habitation de faible densité C": "Zone touristique d'habitation à faible densité C", "Zone mixte touristique A": "Zone touristique mixte A",
    "Zone mixte touristique B (Les Plans Verneys)": "Zone touristique mixte B Les Plans Verneys", "Zone mixte touristique C": "Zone touristique mixte C",
    "Zone mixte destinée à l'extension du village d'Hérémence ainsi qu'aux constr. et instal. publiques": "Zone mixte destinée à l'extension du village (selon plan spécial)",
    "Zone touristique de la Combaz": "Zone touristique de la Combe",
  },
  // "Zone collective A", "Zone de villas" and others are those of the former Charrat, whose code we have not read.
  6136: {
    "Zone d'habitat collectif A": "R4", "Zone d'habitat collectif B (DSII)": "R3", "Zone d'habitat collectif B (DSIII)": "R3", "Zone d'habitat collectif B": "R3",
    "Zone centre contigu A": "CC", "Zone centre dispersé B": "CD", "Zone centres d'achat": "CA", "Zone chalet": "CH", "Zone de hameau": "VH",
  },
  6141: {
    "Zone coteau": "Zone de coteau", "Zone mixte Bains-Rottes": "Zone mixte Bains – Rottes (selon cahier des charges)",
    "Zone PQ Alpwatter": "Zone plan de quartier Alpwater", "Zone PQ Ecône": "Zone plan de quartier Ecône",
  },
  6153: { "zone centre": "CA", "Zone habitation individuelle coteau (R4)": "" },
  6154: {
    "Zone village": "Zone 1", "Zone mixte L": "Zone 5", "Zone mixte T1: équipement touristique": "Zone 7", "Zone mixte T2": "Zone 8", "Zone mixte T3": "Zone 9",
    "Zone artisanale B": "Zone 11", "Zone camping résidentiel": "Zone 13",
  },
  6156: {
    "Village, zone du village": "Village, zone village", "Village, zone mixte B": "Village, zone mixte B (moyenne densité et artisanat)",
  },
  6204: {
    "A DORFZONE": "D (Hohtenn)", "A GEWERBE": "G (Hohtenn)", "A INDUSTRIE": "I (Hohtenn)", "A WOHNZONE W1": "W1 (Hohtenn)", "A WOHNZONE W2": "W2 (Hohtenn)", "A WOHNZONE W3": "W3 (Hohtenn)",
    "Dorfzone D": "D (Steg)", "Gewerbezone G": "G (Steg)", "Industriezone I": "I (Steg)", "Kernzone K": "K (Steg)", "Wohn- + Gewerbezone W5-A": "W5-A (Steg)",
    "Wohn- + Gewerbezone WG3": "WG3 (Steg)", "Wohn- + Gewerbezone WG4": "WG4 (Steg)", "Wohn- + Gewerbezone WG5": "WG5 (Steg)",
    "Wohnzone W2": "W2 (Steg)", "Wohnzone W3": "W3 (Steg)", "Wohnzone W4": "W4 (Steg)", "Wohnzone W5": "W5 (Steg)",
  },
  6246: { ARTISANALE: "AR", INDUSTRIELLE: "IN", MIXTE: "MI", "RESIDENTIELLE-2": "R2", "RESIDENTIELLE-3": "R3", "RESIDENTIELLE-4": "R4", VILLAGE: "V" },
  6265: { "Zone d'extension des villages E50": "E50" },
  // "Zone résidentielle H30", "Zone des villages" and others are those of the former Salins and Les Agettes, whose codes we have not read.
  6266: {
    'Habitat collectif "Tours"': "T", "Habitat collectif A": "A", "Habitat collectif B": "B", "Habitat collectif C": "C",
    "Habitat individuel plaine": "IP", "Habitat individuel coteau": "IC", "Habitat individuel coteau sensible": "IS",
    "Mixte I": "M1", "Mixte II": "M2", "Mixte 2": "M2", "Zone mixte 2": "", "Mixte III": "M3", "Zone mixte de Cour de Gare": "M CdG",
    "Vieille ville": "CH/CV", "Villages-Hameaux": "CH/CV", "Centre I": "C I", "Centre II": "C II", "Centre III": "C III",
    "Industrielle 1": "I1", "Industrielle 2": "I2", "Industrielle 3": "I3",
    "Centre d'achat": "CA", "Centre d'achat avec cahier d'achat": "CA", "Centre d'achat avec cahier des charges": "CA",
  },
  6290: {
    Kernzone: "KZ", "Ortsbild-Schutzzone": "OSZ", "Wohnzone 1": "WZ1", "Wohnzone 2": "WZ2", "Wohnzone 2A": "WZ2A", "Wohnzone 3": "WZ3", "Wohnzone 4": "WZ4", "Wohnzone 5": "WZ5",
  },
  6291: { "Dorfzone D/D-A": "", "Wohnzone W2-A LEB": "W2", "Wohnzone W3-A LEB": "W3", "Zone für touristische Bauten und Anlagen tour B+A": "tour. B+A" },
};

export function findRule(bfs: number, name: string): ZoneRule | undefined {
  const zones = rules[bfs]?.zones ?? [];
  const { base } = split(name);
  const wanted = SAME[bfs]?.[base];
  if (wanted !== undefined) return zones.find(({ code }) => code === wanted);
  const same = zones.find((zone) => plain(zone.code) === plain(base) || plain(zone.name) === plain(base));
  if (same) return same;
  // "Zone résidentielle forte densité plaine R7". A single letter could be anything.
  const words = base.split(/[\s()/]+/);
  const byCode = zones.filter(({ code }) => /^[A-Z]{1,3}\d$|^[A-Z]{2,3}$/.test(code) && words.includes(code));
  return byCode.length === 1 ? byCode[0] : undefined;
}

/** "W3" in "Wohnzone W3 (2. Etappe)", where the plan's name holds exactly one such abbreviation. */
function abbreviation(name: string): string | null {
  const found = new Set(name.match(/(?<![\p{L}\d])(?!DS)[A-Z]{1,3}\d{1,2}[A-Z]?(?![\p{L}\d.])/gu));
  return found.size === 1 ? [...found][0]! : null;
}

/**
 * Figures only come from the building codes that we read. The file's own density classes are the same broad steps for the
 * whole canton, and what a name says ("H50", "0.60") stays in the name.
 */
export function toRule(bfs: number, { name, type, remark }: PlanZone): ZoneRule {
  const known = findRule(bfs, name);
  const { base, conditions } = split(name);
  if (/non constructible/i.test(name)) return { ...NOTHING, code: base, name, use: "restricted" };
  if (/sensible/i.test(base) && known && !/sensible/i.test(known.name)) conditions.push("sensible");
  if (remark) conditions.push("avec remarque dans le plan");
  const more = conditions.length ? ` (${conditions.join(", ")})` : "";
  if (known) return { ...known, name: known.name + more };
  return { ...NOTHING, code: abbreviation(base) ?? base, name: base + more, use: USES[type.slice(0, 2)] ?? "other" };
}

/** Troistorrents: the plan has the same zone names in the village and in the resort of Morgins, 2 km further west, but the code differs. */
const byPlace = (zone: PlanZone): PlanZone[] => {
  const inMorgins = (polygon: number[][][]) => polygon[0]![0]![0]! < 2558000;
  const named = (place: string) => `${place}, ${zone.name.replace(/^Zone/, "zone")}`;
  return [
    { ...zone, name: named("Morgins"), polygons: zone.polygons.filter(inMorgins) },
    { ...zone, name: named("Village"), polygons: zone.polygons.filter((polygon) => !inMorgins(polygon)) },
  ];
};

/** The names of the zones are in the municipality's language, so the note is too. */
const GERMAN = /Wohnzone|Dorfzone|Gewerbezone|Kernzone/i;

/** The plans and building codes of merged municipalities stay in force, each in its own part, until there is a common one. */
export const readValaisPlan = async ({ bfs }: Pick<MunicipalityContext, "bfs">): Promise<ExactZone[]> =>
  (await Promise.all(numbersBefore(bfs).map(readPlan))).flat();

async function readPlan(bfs: number): Promise<ExactZone[]> {
  const { default: plan } = (await import(`./${bfs}-plan.json`)) as { default: PlanZone[] };
  const german = plan.some(({ name }) => GERMAN.test(name));
  return fromPlan(bfs, bfs === 6156 ? plan.flatMap(byPlace) : plan, (zone) => ({ ...toRule(bfs, zone), documentUrl: rules[bfs]?.source.url ?? null }),
    (until) => (german ? `Planungszone bis ${until}: Bauen grundsätzlich blockiert` : `zone réservée jusqu'au ${until} : construction en principe bloquée`));
}
