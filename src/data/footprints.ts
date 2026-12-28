import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";
import type { Geometry } from "geojson";
import { fetchRetry, mapLimit } from "./http";

/** Building outlines and heights from the swisstopo base map. They also cover sheds missing in the register. */
const TILES = "https://vectortiles.geo.admin.ch/tiles/ch.swisstopo.base.vt/v1.0.0";
const ZOOM = 14;

export interface Footprint {
  height: number;
  /** WGS84 longitude and latitude. */
  geometry: Geometry;
}

export function tilesFor([west, south, east, north]: [number, number, number, number]): [number, number][] {
  const n = 2 ** ZOOM;
  const x = (lon: number) => Math.floor(((lon + 180) / 360) * n);
  const y = (lat: number) => {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n);
  };
  const tiles: [number, number][] = [];
  for (let i = x(west); i <= x(east); i++) for (let j = y(north); j <= y(south); j++) tiles.push([i, j]);
  return tiles;
}

export async function fetchFootprints(boundsWgs84: [number, number, number, number]): Promise<Footprint[]> {
  const perTile = await mapLimit(tilesFor(boundsWgs84), 5, async ([x, y]) => {
    const response = await fetchRetry(`${TILES}/${ZOOM}/${x}/${y}.pbf`);
    const layer = new VectorTile(new PbfReader(new Uint8Array(await response.arrayBuffer()))).layers.building;
    if (!layer) return [];
    return Array.from({ length: layer.length }, (_, index): Footprint => {
      const feature = layer.feature(index);
      return { height: Number(feature.properties.render_height ?? 0), geometry: feature.toGeoJSON(x, y, ZOOM).geometry };
    });
  });
  return perTile.flat();
}
