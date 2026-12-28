import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

const FIGURES = { f: "floors", az: "azMax", min: "azMin", home: "azHousingMax", bmz: "bmzMax", uz: "uezMax", h: "heightMax" } as const;

/**
 * Reads a municipality's building zones from a list grouped by use, one zone per line: "W3 = Wohnzone 3: f3 az.6".
 * - The figures are f (storeys), az and min (highest and lowest AZ), home (highest AZ for housing), bmz, uz (ÜZ) and h (total height).
 * - "W3 = Wohnzone 3" without figures means that the code sets none that the app can compare.
 * - "Dorfkernzone: f3" is a zone without an abbreviation, so its name is also its code.
 */
export function zones(byUse: Partial<Record<ZoneUse, string>>): ZoneRule[] {
  return Object.entries(byUse).flatMap(([use, list]) =>
    list.trim().split("\n").map((line) => {
      const [, code, name, figures] = /^\s*(?:(.+?) = )?(.+?)(?:: (.+?))?\s*$/.exec(line)!;
      const zone: ZoneRule = { code: code ?? name!, name: name!, use: use as ZoneUse, floors: null, azMin: null, azMax: null };
      for (const figure of figures?.split(" ") ?? []) {
        const [, key, value] = /^([a-z]+)(\d*\.?\d+)$/.exec(figure) ?? [];
        if (!key || !(key in FIGURES)) throw new Error(`Cannot read "${figure}" in the zone "${line.trim()}"`);
        zone[FIGURES[key as keyof typeof FIGURES]] = Number(value);
      }
      return zone;
    }));
}

/** One municipality's building code. `title` names the articles that hold the figures. */
export const municipality = (
  bfs: number, name: string, title: string, url: string, inForceSince: string, byUse: Parameters<typeof zones>[0],
): MunicipalRules => ({ bfs, name, zones: zones(byUse), source: { title, url, inForceSince, checkedOn: "2026-12-28" } });
