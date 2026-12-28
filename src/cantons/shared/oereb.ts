import { fetchRetry } from "@/data/http";
import type { PlotRef, PlotZone, ZoneRule, ZoneUse } from "../types";

/**
 * Reader for the federal ÖREB extract as data (public restrictions on one plot):
 * `<service>/extract/json/?EGRID=<id>&LANG=<language>`.
 *
 * The cantons follow the same model but write it differently. Text comes as a list or as
 * `{ LocalisedText: … }`, a list with one entry can come as that entry alone, numbers can be strings,
 * and enumerations can be numbers. Everything is levelled out here, so that a canton only has to say
 * which entries are zones and what they mean.
 */
export interface Restriction {
  theme: string;
  subTheme: string | null;
  /** The zone's name in most cantons. In some it only names the map layer. */
  text: string;
  /** Text of the map legend entry with the same type code. Names the zone where `text` does not. */
  legend: string | null;
  typeCode: string;
  /** Square metres of the plot. Null for lines and points. */
  area: number | null;
  /** Share of the plot, from 0 to 1. Null when the extract gives neither share nor area. */
  share: number | null;
  inForce: boolean;
  documents: { title: string; url: string; kind: "provision" | "law" | "hint" }[];
}

type Json = unknown;
type JsonObject = Record<string, Json>;

const isObject = (value: Json): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);
const field = (value: Json, key: string): Json => (isObject(value) ? value[key] : undefined);
const list = (value: Json): Json[] => (Array.isArray(value) ? value : value === null || value === undefined ? [] : [value]);

function text(value: Json): string {
  if (typeof value === "string") return value.replace(/\s+/g, " ").trim();
  if (typeof value === "number") return String(value);
  for (const entry of list(value)) {
    const found = isObject(entry) ? text(entry.LocalisedText ?? entry.Text) : text(entry);
    if (found) return found;
  }
  return "";
}

function number(value: Json): number | null {
  const parsed = typeof value === "string" && value.trim() ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : null;
}

function findRealEstate(value: Json, depth = 0): JsonObject | null {
  if (!isObject(value) || depth > 4) return null;
  if (isObject(value.RealEstate)) return value.RealEstate;
  for (const child of Object.values(value)) {
    const found = findRealEstate(child, depth + 1);
    if (found) return found;
  }
  return null;
}

// Some services write the position in the federal list instead of its name.
const isInForce = (code: Json) => code === "inForce" || code === 0 || code === "0";
const documentKind = (code: Json) =>
  code === "Law" || code === 1 || code === "1" ? "law" : code === "Hint" || code === 2 || code === "2" ? "hint" : "provision";

export function readRestrictions(extract: Json): Restriction[] {
  const plot = findRealEstate(extract);
  if (!plot) throw new Error("The ÖREB extract has no RealEstate");
  const plotArea = number(plot.LandRegistryArea);
  return list(plot.RestrictionOnLandownership).map((entry) => {
    const typeCode = text(field(entry, "TypeCode"));
    const area = number(field(entry, "AreaShare"));
    const percent = number(field(entry, "PartInPercent"));
    const legend = list(field(field(entry, "Map"), "OtherLegend")).find((item) => typeCode && text(field(item, "TypeCode")) === typeCode);
    return {
      theme: text(field(field(entry, "Theme"), "Code")),
      subTheme: text(field(field(entry, "Theme"), "SubCode")) || null,
      text: text(field(entry, "LegendText")),
      legend: text(field(legend, "LegendText")) || null,
      typeCode,
      area,
      share: percent !== null ? Math.min(percent / 100, 1) : area !== null && plotArea ? Math.min(area / plotArea, 1) : null,
      inForce: isInForce(field(field(entry, "Lawstatus"), "Code")),
      documents: list(field(entry, "LegalProvisions")).flatMap((item) => {
        const url = text(field(item, "TextAtWeb"));
        return /^https?:\/\//.test(url)
          ? [{ title: text(field(item, "Title")), url, kind: documentKind(field(field(item, "Type"), "Code")) } as const]
          : [];
      }),
    };
  });
}

/** Null when the canton knows no plot with this EGRID. */
export async function fetchRestrictions(service: string, egrid: string, language: "de" | "fr" | "it" = "de"): Promise<Restriction[] | null> {
  const url = new URL(`${service.replace(/\/$/, "")}/extract/json/`);
  url.search = new URLSearchParams({ EGRID: egrid, LANG: language }).toString();
  const response = await fetchRetry(url, 25_000, 2);
  if (response.status === 204) return null;
  return readRestrictions(await response.json());
}

/**
 * What a canton makes of one entry: the zone, or null when the entry is not a zone (an overlay, a hint, a line).
 * Figures are only needed here when they depend on the entry. Otherwise they belong in the canton's `rules`.
 */
export type ReadZone = (
  restriction: Restriction,
) => (Pick<ZoneRule, "code" | "name" | "use"> & Partial<ZoneRule> & { documentUrl?: string | null }) | null;

const BUILDING = new Set<ZoneUse>(["residential", "mixed", "centre", "work"]);
/** A building zone on less than this share of the plot is usually an inaccurate border. */
const SLIVER = 0.05;
const RULEBOOK = /reglement|bauordnung|règlement|regolamento|norme/i;

/**
 * The largest building zone on the plot. When there is none, the largest other zone, so that the app
 * learns that nothing can be built. Several parts in the same zone count together.
 */
export function mainZone(restrictions: Restriction[], readZone: ReadZone): PlotZone | null {
  const zones = new Map<string, PlotZone>();
  for (const restriction of restrictions) {
    if (!restriction.inForce || !restriction.share) continue;
    const zone = readZone(restriction);
    if (!zone) continue;
    const key = `${zone.code}\n${zone.name}`;
    const known = zones.get(key);
    if (known) {
      known.share = Math.min(known.share + restriction.share, 1);
      continue;
    }
    const provisions = restriction.documents.filter((document) => document.kind === "provision");
    zones.set(key, {
      floors: null, azMin: null, azMax: null, share: restriction.share,
      documentUrl: (provisions.findLast((document) => RULEBOOK.test(document.title)) ?? provisions[0])?.url ?? null,
      ...zone,
    });
  }
  const rank = (zone: PlotZone) => (BUILDING.has(zone.use) && zone.share >= SLIVER ? 1 : 0);
  return [...zones.values()].sort((a, b) => rank(b) - rank(a) || b.share - a.share)[0] ?? null;
}

/** A canton's `lookupZone`, for services that follow the federal format. */
export function oerebLookup(service: string, readZone: ReadZone, language?: "de" | "fr" | "it") {
  return async ({ egrid }: PlotRef): Promise<PlotZone | null> => {
    const restrictions = egrid ? await fetchRestrictions(service, egrid, language) : null;
    return restrictions && mainZone(restrictions, readZone);
  };
}

/**
 * Use of a zone by the federal numbering of main uses, which many cantons put at the start of their
 * type codes: 11 housing, 12 work, 13 mixed, 14 centre, 15 public, 16 green, 17 tourism, 18 traffic,
 * 19 other building zones, 2 to 4 farmland, protected land and forest. From 5 on it is an overlay and not a zone.
 */
export function federalUse(typeCode: string): ZoneUse | null {
  const use = ({ 11: "residential", 12: "work", 13: "mixed", 14: "centre", 15: "public", 16: "restricted" } as const)[typeCode.slice(0, 2)];
  return use ?? (/^[1-4]\d/.test(typeCode) ? "other" : null);
}
