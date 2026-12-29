import type { ExactZone, ZoneRule } from "../types";
import { codes } from "./codes";
import { zofingen } from "./4289-zofingen";

const other = (code: string, name: string, use: ZoneRule["use"]): ZoneRule => ({ code, name, use, floors: null, azMin: null, azMax: null });
/** Zones of the plans on which nothing can be built privately. */
const notForBuilding = [
  other("ÖBA", "Zone für öffentliche Bauten und Anlagen", "public"),
  other("G", "Grünzone", "restricted"),
  other("GR", "Grünzone", "restricted"),
  other("GG", "Grabengartenzone", "restricted"),
  other("PG", "Pflanzgartenzone", "restricted"),
  other("US", "Uferschutzzone", "restricted"),
];

interface Plan {
  zones: ZoneRule[];
  /** Polygons (LV95) by zone. A key such as "WA4 2021" holds the part of WA4 that came with a later change. */
  read: () => Promise<{ default: unknown }>;
  /** The approved plan, and later changes by the suffix of their key, in the canton's public register (oereblex.ag.ch). */
  documents: Record<string, number>;
}

/**
 * Zoning plans (Bauzonenpläne) that are only published as scans. The polygons were read from the colours and hatching on
 * 2026-12-29, after aligning each scan with the plot borders (typically within 1 m), and cut along those borders. Samples
 * were compared with the plans by eye. Where lines cover the colour, or colours are not clear, parts are missing on
 * purpose: the app then says that the zone has to be checked. When a plan changes, its polygons have to be read again.
 */
const plans: Record<number, Plan> = {
  // Approved on 2024-05-08. Plots touched by the changes "Deckel-Areal" (2024) and "erzo" (2026) are left out.
  4280: { zones: codes[4280]!.zones, read: () => import("./4280-oftringen-plan.json"), documents: { "": 10482 } },
  // Approved on 2024-05-01. The areas drawn on separate insets are left out.
  4282: { zones: codes[4282]!.zones, read: () => import("./4282-rothrist-plan.json"), documents: { "": 10486 } },
  // Approved on 2013-04-03. The change of 2021-04-07 turned an AR west of the station into WA4.
  // Here the federal zone type had to agree as well, because the plan is older than it.
  4289: { zones: zofingen.zones, read: () => import("./4289-zofingen-plan.json"), documents: { "": 4760, " 2021": 8261 } },
};

export async function readPlan(bfs: number): Promise<ExactZone[]> {
  const plan = plans[bfs];
  if (!plan) return [];
  const polygons = (await plan.read()).default as Record<string, number[][][][]>;
  return [...plan.zones, ...notForBuilding].flatMap((zone) =>
    Object.entries(plan.documents).flatMap(([suffix, attachment]) =>
      (polygons[zone.code + suffix] ?? []).map((coordinates, i) => ({
        ...zone, sourceId: `${bfs} ${zone.code}${suffix} ${i}`, geometry: { type: "Polygon" as const, coordinates },
        documentUrl: `https://oereblex.ag.ch/api/attachments/${attachment}`, inForce: true,
      }))));
}
