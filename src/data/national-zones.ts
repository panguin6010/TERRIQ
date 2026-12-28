import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import type { Polygon, Position } from "geojson";
import type { ZoneUse } from "@/cantons/types";

/**
 * Harmonised building zones of the federal office for spatial development (ARE) and the cantons, as of 1 January 2022.
 * Free to use with a credit. data/zones holds them by canton, simplified to 15 cm by scripts/pack-zones.py.
 */
const TYPES: Record<number, { name: string; use: ZoneUse }> = {
  11: { name: "Wohnzonen", use: "residential" },
  12: { name: "Arbeitszonen", use: "work" },
  13: { name: "Mischzonen", use: "mixed" },
  14: { name: "Zentrumszonen", use: "centre" },
  15: { name: "Zonen für öffentliche Nutzungen", use: "public" },
  16: { name: "eingeschränkte Bauzonen", use: "restricted" },
  17: { name: "Tourismus- und Freizeitzonen", use: "other" },
  18: { name: "Verkehrszonen innerhalb der Bauzonen", use: "other" },
  19: { name: "weitere Bauzonen", use: "other" },
};

export interface NationalZone { id: string; code: string; name: string; use: ZoneUse; geometry: Polygon }
type Box = [number, number, number, number];
/** Number, type, and rings as decimetres: the first point, then steps from point to point. */
export type PackedZone = [id: number, type: number, rings: number[][]];

export async function readNationalZones(canton: string, box: Box): Promise<NationalZone[]> {
  return unpackZones(await readPacked("zones", canton), box);
}

export async function readPacked(folder: "zones" | "unbuilt", canton: string): Promise<PackedZone[]> {
  const packed = await promisify(gunzip)(await readFile(path.join(process.cwd(), "data", folder, `${canton}.json.gz`)));
  return JSON.parse(packed.toString("utf8")) as PackedZone[];
}

/** Only zones whose surrounding box touches the given one. */
export function unpackZones(zones: PackedZone[], [minE, minN, maxE, maxN]: Box): NationalZone[] {
  return zones.flatMap(([id, type, rings], index) => {
    const coordinates = rings.map(unpackRing);
    const outline = coordinates[0]!;
    const e = outline.map((point) => point[0]!);
    const n = outline.map((point) => point[1]!);
    const least = (values: number[]) => values.reduce((a, b) => Math.min(a, b));
    const most = (values: number[]) => values.reduce((a, b) => Math.max(a, b));
    if (most(e) < minE || least(e) > maxE || most(n) < minN || least(n) > maxN) return [];
    const { name, use } = TYPES[type] ?? { name: "weitere Bauzonen", use: "other" };
    // A zone with several parts has one entry per part, all with the same number.
    return [{ id: `${id}-${index}`, code: String(type), name, use, geometry: { type: "Polygon", coordinates } }];
  });
}

function unpackRing(steps: number[]): Position[] {
  let e = 0;
  let n = 0;
  const ring: Position[] = [];
  for (let i = 0; i < steps.length; i += 2) {
    e += steps[i]!;
    n += steps[i + 1]!;
    ring.push([e / 10, n / 10]);
  }
  return ring;
}
