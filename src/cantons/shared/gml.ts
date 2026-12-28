import type { Polygon, Position } from "geojson";

/**
 * Reader for WFS 1.1.0 answers in GML 3.1, for cantons whose service has no GeoJSON.
 * It covers what those services send: flat features with text attributes and polygons made of
 * straight lines, in EPSG:2056 with east before north.
 */
export interface GmlFeature {
  id: string;
  /** Attributes without their namespace prefix. Missing and empty ones are left out. */
  properties: Record<string, string>;
  /** More than one when the feature is a MultiSurface or MultiPolygon. */
  polygons: Polygon[];
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(text: string): string {
  return text
    .replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (whole, hex?: string, decimal?: string, name?: string) => {
      if (hex) return String.fromCodePoint(Number.parseInt(hex, 16));
      if (decimal) return String.fromCodePoint(Number(decimal));
      return ENTITIES[name!] ?? whole;
    })
    .trim();
}

function ring(posList: string): Position[] {
  const numbers = posList.trim().split(/\s+/).map(Number);
  if (numbers.length < 8 || numbers.length % 2 || numbers.some(Number.isNaN)) throw new Error("GML: unreadable posList");
  return Array.from({ length: numbers.length / 2 }, (_, i) => [numbers[2 * i]!, numbers[2 * i + 1]!]);
}

function polygon(xml: string): Polygon {
  const rings = (side: "exterior" | "interior") =>
    [...xml.matchAll(new RegExp(`<gml:${side}>([\\s\\S]*?)</gml:${side}>`, "g"))].map(([, content]) => {
      const lists = [...content!.matchAll(/<gml:posList[^>]*>([^<]*)<\/gml:posList>/g)];
      // Several lists would mean a ring of segments, possibly with arcs. Better no zone than a wrong one.
      if (lists.length !== 1) throw new Error("GML: only rings with one posList are supported");
      return ring(lists[0]![1]!);
    });
  const [exterior, ...rest] = rings("exterior");
  if (!exterior || rest.length) throw new Error("GML: a polygon needs exactly one exterior ring");
  return { type: "Polygon", coordinates: [exterior, ...rings("interior")] };
}

/** Throws when the answer is not a feature collection, so that an error page is not read as "no zones". */
export function readGml(xml: string): GmlFeature[] {
  if (!/<(?:\w+:)?FeatureCollection[\s>]/.test(xml)) throw new Error("GML: the answer is not a feature collection");
  return [...xml.matchAll(/<gml:featureMember>([\s\S]*?)<\/gml:featureMember>/g)].map(([, member]) => {
    const properties: Record<string, string> = {};
    for (const [, name, value] of member!.matchAll(/<(?!gml:)\w+:([\w-]+)>([^<]+)<\//g)) {
      const text = decode(value!);
      if (text) properties[name!] = text;
    }
    return {
      id: member!.match(/gml:id="([^"]*)"/)?.[1] ?? "",
      properties,
      polygons: [...member!.matchAll(/<gml:Polygon[\s>][\s\S]*?<\/gml:Polygon>/g)].map(([xmlPolygon]) => polygon(xmlPolygon)),
    };
  });
}
