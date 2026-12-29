import type { ExactZone, ZoneRule } from "../types";

// Used by Jura and Valais. Not in ../shared, because a change there makes the app load every canton again.

/** What every zone of a packed plan has, written by scripts/pack-ju-vs.py. */
export interface PackedZone {
  name: string;
  /** Until when the municipality or the canton has stopped building here (zone réservée, Planungszone). */
  reserved?: string;
  /** No longer a building zone. Only held where the federal zones of 2022 still show building land. */
  former?: boolean;
  /** LV95. */
  polygons: number[][][][];
}

const date = (iso: string) => iso.split("-").reverse().join(".");

/** One entry per polygon. A stop on building that still applies is added to the zone's name. */
export function fromPlan<Z extends PackedZone>(
  bfs: number, plan: Z[], toRule: (zone: Z) => ZoneRule & { documentUrl: string | null }, reservedNote: (until: string) => string,
): ExactZone[] {
  const today = new Date().toISOString().slice(0, 10);
  return plan.flatMap((zone, row) => {
    const rule = zone.former ? { ...toRule(zone), ...NOTHING, use: "restricted" as const } : toRule(zone);
    const name = zone.reserved && zone.reserved >= today ? `${rule.name} (${reservedNote(date(zone.reserved))})` : rule.name;
    return zone.polygons.map((coordinates, i) => ({
      ...rule, name, sourceId: `${bfs} ${row} ${i}`, geometry: { type: "Polygon" as const, coordinates }, inForce: true,
    }));
  });
}

/** A zone whose figures are not known. */
export const NOTHING = { floors: null, azMin: null, azMax: null, azHousingMax: null, bmzMax: null, uezMax: null, heightMax: null } as const;
