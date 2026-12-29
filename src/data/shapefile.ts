import type { MultiPolygon, Position } from "geojson";

export type Attributes = Record<string, string>;

/** Rows of a dBASE table, in the order of the shapes. Large cities have hundreds of thousands, so only the named fields are kept. */
export function readDbf(bytes: Buffer, names?: string[]): Attributes[] {
  const count = bytes.readUInt32LE(4);
  const headerLength = bytes.readUInt16LE(8);
  const rowLength = bytes.readUInt16LE(10);
  const decoder = new TextDecoder("windows-1252");
  // The two encodings differ in a few signs only. The plain one needs no copy of every cell.
  const text = (from: number, to: number) => {
    const plain = bytes.toString("latin1", from, to);
    return /[\x80-\x9f]/.test(plain) ? decoder.decode(bytes.subarray(from, to)) : plain;
  };
  const fields: { name: string; start: number; length: number }[] = [];
  let start = 1;
  for (let at = 32; bytes[at] !== 0x0d; at += 32) {
    const length = bytes[at + 16]!;
    fields.push({ name: bytes.toString("latin1", at, at + 11).split("\0")[0]!, start, length });
    start += length;
  }
  const kept = names ? fields.filter((field) => names.includes(field.name)) : fields;
  return Array.from({ length: count }, (_, row) => {
    const at = headerLength + row * rowLength;
    return Object.fromEntries(kept.map((field) => [field.name, text(at + field.start, at + field.start + field.length).trim()]));
  });
}

const POLYGONS = [5, 15, 25];

/** Polygons of a shapefile, null where a row has no shape or is not wanted. Coordinates are rounded to a centimetre. */
export function readPolygons(bytes: Buffer, wanted: (row: number) => boolean = () => true): (MultiPolygon | null)[] {
  const shapes: (MultiPolygon | null)[] = [];
  for (let at = 100; at + 8 <= bytes.length; ) {
    const length = bytes.readInt32BE(at + 4) * 2;
    shapes.push(wanted(shapes.length) && POLYGONS.includes(bytes.readInt32LE(at + 8)) ? polygon(bytes, at + 8) : null);
    at += 8 + length;
  }
  return shapes;
}

function polygon(bytes: Buffer, at: number): MultiPolygon {
  const parts = bytes.readInt32LE(at + 36);
  const points = bytes.readInt32LE(at + 40);
  const first = at + 44 + parts * 4;
  const cm = (value: number) => Math.round(value * 100) / 100;
  const rings = Array.from({ length: parts }, (_, part) => {
    const from = bytes.readInt32LE(at + 44 + part * 4);
    const to = part + 1 < parts ? bytes.readInt32LE(at + 48 + part * 4) : points;
    return Array.from({ length: to - from }, (_, i): Position => [cm(bytes.readDoubleLE(first + (from + i) * 16)), cm(bytes.readDoubleLE(first + (from + i) * 16 + 8))]);
  });
  // Outlines run clockwise, holes the other way round.
  const outlines = rings.filter((ring) => signedArea(ring) <= 0).map((ring) => [ring]);
  for (const hole of rings.filter((ring) => signedArea(ring) > 0))
    (outlines.find(([outline]) => contains(outline!, hole[0]!)) ?? outlines[0])?.push(hole);
  return { type: "MultiPolygon", coordinates: outlines };
}

function signedArea(ring: Position[]): number {
  const [x0, y0] = ring[0] as [number, number]; // Relative to the first point, to keep the digits.
  let sum = 0;
  for (let i = 1; i < ring.length; i++) sum += (ring[i - 1]![0]! - x0) * (ring[i]![1]! - y0) - (ring[i]![0]! - x0) * (ring[i - 1]![1]! - y0);
  return sum / 2;
}

function contains(ring: Position[], [x, y]: Position): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i] as [number, number];
    const [xj, yj] = ring[j] as [number, number];
    if (yi > y! !== yj > y! && x! < ((xj - xi) * (y! - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
