import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

/** What a code's leading letters usually stand for in Aargau. */
const WORDS: Record<string, [word: string, use: ZoneUse]> = {
  W: ["Wohnzone", "residential"], E: ["Einfamilienhauszone", "residential"], EF: ["Einfamilienhauszone", "residential"], L: ["Landhauszone", "residential"],
  WA: ["Wohn- und Arbeitszone", "mixed"], WG: ["Wohn- und Gewerbezone", "mixed"],
  K: ["Kernzone", "centre"], D: ["Dorfzone", "centre"], DK: ["Dorfkernzone", "centre"], Z: ["Zentrumszone", "centre"],
  A: ["Arbeitszone", "work"], AR: ["Arbeitszone", "work"], G: ["Gewerbezone", "work"], GE: ["Gewerbezone", "work"], I: ["Industriezone", "work"],
};
const USES: Record<string, ZoneUse | undefined> = { r: "residential", m: "mixed", c: "centre", w: "work" };
const ITEM = /^([^:=]+?)(?::([rmcw]))?(?:=(.+?))? (\d|-)(?: (?:(\d*\.\d+)-)?(?:(\d*\.\d+)\/)?(\d*\.\d+)?)?(?: h([\d.]+))?(?: b([\d.]+))?$/;

/**
 * Reads the building zones of one code from a compact list:
 * - "W2 2 .5" is zone W2 with 2 storeys and an AZ of 0.5 (always with a point); "-" means that no storeys are set.
 * - "WG3 3 .6/.7" caps pure housing at 0.6 and the whole at 0.7. "W3 3 .5-.7" also has a lowest AZ of 0.5, ".25-" only a lowest one.
 * - "h14" is the highest total height in metres, "b4.5" a Baumassenziffer.
 * - "V:r=Villenzone -" gives the use (residential, mixed, centre, work) and the name where the letters don't say it.
 *   Zones without an abbreviation have their name as code: "Kernzone:c -".
 */
export function readZones(list: string, former = ""): ZoneRule[] {
  // Empty where only the former municipalities have codes.
  return (list ? list.split(", ") : []).map((item) => {
    const [, code, use, ownName, floors, least, housing, most, height, bmz] = ITEM.exec(item) ?? [];
    const word = WORDS[/^[A-Z]+/.exec(code ?? "")?.[0] ?? ""];
    const kind = use ? USES[use] : word?.[1];
    if (!code || !kind) throw new Error(`Cannot read the zone "${item}"`);
    const suffix = former && ` (${former})`;
    const number = (text: string | undefined) => (text === undefined || text === "-" ? null : Number(text));
    const zone: ZoneRule = {
      code: code + suffix,
      name: (ownName ?? (use || !word ? code : `${word[0]} ${code}`)) + suffix,
      use: kind,
      floors: number(floors), azMin: number(least), azMax: number(most),
    };
    if (housing) zone.azHousingMax = Number(housing);
    if (height) zone.heightMax = Number(height);
    if (bmz) zone.bmzMax = Number(bmz);
    return zone;
  });
}

/**
 * One municipality's Bau- und Nutzungsordnung, with its number and date in the canton's register of legal documents
 * (oereblex.ag.ch). `former` holds the codes that still apply in municipalities merged into this one.
 */
export function code(
  bfs: number, name: string, paragraph: string, attachment: number, inForceSince: string, zones: string,
  former: Record<string, string> = {},
): MunicipalRules {
  const own = Object.entries(former);
  return {
    bfs, name,
    zones: [...readZones(zones), ...own.flatMap(([place, list]) => readZones(list, place))],
    source: {
      title: `Bau- und Nutzungsordnung ${name}, ${paragraph}${own.length ? `; ${own.map(([place]) => place).join(", ")}: eigene Ordnung` : ""}`,
      url: `https://oereblex.ag.ch/api/attachments/${attachment}`,
      inForceSince, checkedOn: "2026-12-29",
    },
  };
}
