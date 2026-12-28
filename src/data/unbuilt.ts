import type { CadastralPlot } from "@/cantons/types";
import { readPacked, unpackZones, type PackedZone } from "./national-zones";

/**
 * Building land without buildings, worked out by the federal office for spatial development (ARE) for all of Switzerland
 * in 2022 (its wider estimate, "Annahme 2"). Free to use with a credit. It stands in for plots where a canton does not
 * publish them. An area can be part of a plot, or span several.
 */
export async function readUnbuilt(canton: string, box: [number, number, number, number]): Promise<CadastralPlot[]> {
  return toAreas(canton, await readPacked("unbuilt", canton), box);
}

export function toAreas(canton: string, packed: PackedZone[], box: [number, number, number, number]): CadastralPlot[] {
  // The number of the plot is only known once a person opens the area. See namePlot.
  return unpackZones(packed, box).map(({ id, geometry }) => ({
    id: `${canton}-U${id}`, egrid: null, number: "", geometry: { type: "MultiPolygon", coordinates: [geometry.coordinates] },
  }));
}

export const isArea = (plotId: string) => /^[A-Z]{2}-U\d/.test(plotId);
