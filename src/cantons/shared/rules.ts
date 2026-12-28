import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

/** How a building code limits size: storeys and an AZ, storeys and a BMZ, or the total height and perhaps a BMZ. */
export type RuleKind = "az" | "bmz" | "height";
/** What a code's leading letters stand for in this canton, e.g. { WG: ["Wohn-Gewerbezone", "mixed"] }. */
export type ZoneWords = Record<string, [word: string, use: ZoneUse]>;

const number = (text: string | undefined) => (text === undefined || text === "-" ? null : Number(text));

/**
 * Reads one municipality's zones from a compact list, so that a canton with many building codes stays readable.
 * - "W2 2 .5" is zone W2 with 2 storeys and an AZ of 0.5, or a BMZ if that is the kind.
 * - "WG2 2 .5/.65" caps housing at 0.5 and the whole at 0.65. "-" and a missing figure mean not known.
 * - "K4=Kernzone 4" gives the zone's name, where it isn't the usual word plus the code.
 * - For kind "height", the total height comes from the code itself: "W13.5A 3" is 13.5 m with a BMZ of 3.
 */
export function readZones(list: string, kind: RuleKind, words: ZoneWords): ZoneRule[] {
  return list.split(", ").map((item) => {
    const [, code, ownName, floors, housing, most] =
      (kind === "height"
        ? /^([^=]+?)(?:=(.+?))?()()(?: ([\d.]+))?$/
        : /^([^=]+?)(?:=(.+?))? (\d|-)(?: (?:([\d.]+)\/)?([\d.]+|-))?$/
      ).exec(item) ?? [];
    const letters = code && /^[A-Z]+/.exec(code)?.[0];
    const word = letters && words[letters];
    if (!code || !word) throw new Error(`Cannot read the zone "${item}"`);
    const zone: ZoneRule = {
      code, name: ownName ?? `${word[0]} ${code}`, use: word[1], floors: number(floors || undefined), azMin: null,
      azMax: kind === "az" ? number(most) : null,
    };
    if (housing) zone.azHousingMax = Number(housing);
    if (kind !== "az" && most) zone.bmzMax = number(most);
    if (kind === "height") zone.heightMax = Number(/(\d+(?:\.\d+)?)[A-Z]?$/.exec(code)?.[1]);
    return zone;
  });
}

export const byNumber = (all: MunicipalRules[]) => Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
