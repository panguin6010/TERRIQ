import type { ExactZone, MunicipalityContext, ZoneRule, ZoneUse } from "../types";
import { rules } from "./rules";

/** One zone of the canton's plan, with its polygons in LV95. Written by scripts/pack-zug.py. */
interface PlanZone {
  code: string;
  name: string;
  /**
   * Four digits: the first two are the federal type, e.g. "1103" for housing with three storeys. From 2000 on: farmland,
   * roads, forest. Those are only held where the federal zones of 2022 still show building land.
   */
  type: string;
  polygons: number[][][][];
}

/**
 * The canton's zoning plan as of 2026-12-18, downloaded by a person. Cham (1702) is missing on purpose: the file still
 * holds its plan from before the revision of 2026-10-27, so there the app shows the zones a plot can be in.
 */
const plans: Record<number, () => Promise<{ default: unknown }>> = {
  1701: () => import("./1701-plan.json"),
  1703: () => import("./1703-plan.json"),
  1704: () => import("./1704-plan.json"),
  1705: () => import("./1705-plan.json"),
  1706: () => import("./1706-plan.json"),
  1707: () => import("./1707-plan.json"),
  1708: () => import("./1708-plan.json"),
  1709: () => import("./1709-plan.json"),
  1710: () => import("./1710-plan.json"),
  1711: () => import("./1711-plan.json"),
};

const USES: Record<string, ZoneUse> = { 11: "residential", 12: "work", 13: "mixed", 14: "centre", 15: "public", 16: "restricted" };

/** Where the plan abbreviates a zone differently from the building code. */
const SAME: Record<string, string> = { "1703 W1 Ders-See": "W1", "1703 BsV Langrüti": "SL", "1708 BsV Hof": "BsV H" };
/** What a plot's figures depend on, where the plan does not show it. */
const NOTES: Record<string, string> = { "1703 K": "Kernzone (Dorfstrasse 6-39: 3 Geschosse, AZ 0.60)" };

/** The building code decides about the figures. Zones without figures there have none in the plan either. */
export function toRule(bfs: number, { code, name, type }: Omit<PlanZone, "polygons">): ZoneRule {
  if (type >= "2") return { code, name, use: "restricted", floors: null, azMin: null, azMax: null };
  const find = (wanted: string) => rules[bfs]?.zones.find((zone) => zone.code.toLowerCase() === wanted.toLowerCase());
  const known = find(SAME[`${bfs} ${code}`] ?? code);
  if (known) return { ...known, code, name: NOTES[`${bfs} ${code}`] ?? known.name };
  // Baar, Art. 38: land for later. Its figures are those of the zone it is reserved for.
  const reserved = bfs === 1701 && code.startsWith("R") ? find(code.slice(1)) : undefined;
  if (reserved) return { ...reserved, code, name: `${name} (erst nach Freigabe durch den Gemeinderat)` };
  return {
    code, name: code === "OeIB" ? "Zone des öffentlichen Interesses für Bauten und Anlagen" : name,
    use: USES[type.slice(0, 2)] ?? "other", floors: null, azMin: null, azMax: null,
  };
}

export async function readZugPlan({ bfs }: Pick<MunicipalityContext, "bfs">): Promise<ExactZone[]> {
  const zones = ((await plans[bfs]?.())?.default ?? []) as PlanZone[];
  return zones.flatMap(({ polygons, ...zone }) =>
    polygons.map((coordinates, i) => ({
      ...toRule(bfs, zone), sourceId: `${bfs} ${zone.code} ${zone.type} ${i}`, geometry: { type: "Polygon" as const, coordinates },
      documentUrl: rules[bfs]?.source.url ?? null, inForce: true,
    })));
}
