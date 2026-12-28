import type { ExactZone, MunicipalRules, ZoneRule } from "../types";

/** § 5 of the building code (Bau- und Nutzungsordnung, "Massvorschriften"). */
export const zofingen: MunicipalRules = {
  bfs: 4289,
  name: "Zofingen",
  source: {
    title: "Bau- und Nutzungsordnung der Stadt Zofingen, § 5",
    url: "https://www.zofingen.ch/public/upload/assets/8971/Bau-%20und%20Nutzungsordnung%20Zofingen.pdf?fp=1636042899616",
    inForceSince: "2021-04-16",
    checkedOn: "2026-12-28",
  },
  // The code gives no storey count for the building zones. `floors` follows the zone's own number.
  zones: [
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: 0.3, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: 0.45, azMax: 0.6 },
    { code: "W4", name: "Wohnzone 4", use: "residential", floors: 4, azMin: 0.6, azMax: 0.8 },
    { code: "WA2", name: "Wohn- und Arbeitszone 2", use: "mixed", floors: 2, azMin: 0.4, azMax: 0.55, azHousingMax: 0.45 },
    { code: "WA3", name: "Wohn- und Arbeitszone 3", use: "mixed", floors: 3, azMin: 0.5, azMax: 0.8, azHousingMax: 0.6 },
    { code: "WA4", name: "Wohn- und Arbeitszone 4", use: "mixed", floors: 4, azMin: 0.7, azMax: 1.0, azHousingMax: 0.8 },
    { code: "N", name: "Neuquartierzone", use: "mixed", floors: null, azMin: 0.5, azMax: 0.7 },
    // No Ausnützungsziffer in the building code.
    { code: "A", name: "Altstadtzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "SB", name: "Spezialzone Bahnhof", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "AR", name: "Arbeitszone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};

const other = (code: string, name: string, use: ZoneRule["use"]): ZoneRule => ({ code, name, use, floors: null, azMin: null, azMax: null });
/** Zones of the plan on which nothing can be built privately. */
const notForBuilding = [
  other("ÖBA", "Zone für öffentliche Bauten und Anlagen", "public"),
  other("GR", "Grünzone", "restricted"),
  other("GG", "Grabengartenzone", "restricted"),
  other("PG", "Pflanzgartenzone", "restricted"),
];

/** The approved plans in the canton's public register of legal documents. */
const PLAN = "https://oereblex.ag.ch/api/attachments/4760";
const CHANGE_2021 = "https://oereblex.ag.ch/api/attachments/8261";

/**
 * The zoning plan (Bauzonenplan) approved on 2013-04-03, with the change approved on 2021-04-07, which turned
 * an AR west of the station into WA4 ("WA4 2021" in the file).
 *
 * The plan is published as a scan at 1:5000. The polygons were read from its colours and hatching on 2026-12-29,
 * after aligning the scan with the plot borders (typically within 1 m), and cut along those borders. The federal zone
 * type of each part had to agree with the zone read from the plan. Parts where it did not, or where lines cover the
 * colour, are missing here on purpose: the app then says that the zone has to be checked.
 * When a new plan comes into force, these polygons have to be read again.
 */
export async function zofingenPlan(): Promise<ExactZone[]> {
  const { default: plan } = await import("./4289-zofingen-plan.json");
  const polygons = plan as Record<string, number[][][][]>;
  const draw = (zone: ZoneRule, key: string, documentUrl: string): ExactZone[] =>
    (polygons[key] ?? []).map((coordinates, i) => ({
      ...zone, sourceId: `4289 ${key} ${i}`, geometry: { type: "Polygon", coordinates }, documentUrl, inForce: true,
    }));
  return [...zofingen.zones, ...notForBuilding].flatMap((zone) => [
    ...draw(zone, zone.code, PLAN), ...draw(zone, `${zone.code} 2021`, CHANGE_2021),
  ]);
}
