import { afterEach, expect, it, vi } from "vitest";
import { toBuildings } from "@/data/buildings";
import { searchMunicipalities } from "@/data/geoadmin";
import { chunks } from "@/data/import";
import { unpackZones } from "@/data/national-zones";
import { hasSurvey, toPlots } from "@/data/plots";
import { readDbf, readPolygons } from "@/data/shapefile";
import { isArea, toAreas } from "@/data/unbuilt";
import { connectSupabase } from "@/db/client";

function dbf(names: string[], rows: string[][]): Buffer {
  const width = 14;
  const header = Buffer.alloc(32 + names.length * 32 + 1);
  header.writeUInt32LE(rows.length, 4);
  header.writeUInt16LE(header.length, 8);
  header.writeUInt16LE(1 + names.length * width, 10);
  names.forEach((name, i) => {
    header.write(name, 32 + i * 32, "latin1");
    header[32 + i * 32 + 16] = width;
  });
  header[header.length - 1] = 0x0d;
  return Buffer.concat([header, ...rows.map((row) => Buffer.from(` ${row.map((cell) => cell.padEnd(width)).join("")}`, "latin1"))]);
}

function shp(shapes: number[][][][]): Buffer {
  const records = shapes.map((rings, index) => {
    const points = rings.flat();
    const body = Buffer.alloc(44 + rings.length * 4 + points.length * 16);
    body.writeInt32LE(5, 0);
    body.writeInt32LE(rings.length, 36);
    body.writeInt32LE(points.length, 40);
    let first = 0;
    rings.forEach((ring, i) => {
      body.writeInt32LE(first, 44 + i * 4);
      first += ring.length;
    });
    points.forEach(([x, y], i) => {
      body.writeDoubleLE(x!, 44 + rings.length * 4 + i * 16);
      body.writeDoubleLE(y!, 52 + rings.length * 4 + i * 16);
    });
    const head = Buffer.alloc(8);
    head.writeInt32BE(index + 1, 0);
    head.writeInt32BE(body.length / 2, 4);
    return Buffer.concat([head, body]);
  });
  return Buffer.concat([Buffer.alloc(100), ...records]);
}

const E = 2_600_000;
const clockwise = (x: number, y: number, size: number) => [[E + x, y], [E + x, y + size], [E + x + size, y + size], [E + x + size, y], [E + x, y]];

it("reads plots, with holes, and joins the parts of a plot", () => {
  const rows = readDbf(dbf(["R1_NUMMER", "R1_EGRIS_E", "R1_NBIDENT"], [["12", "CH123456789012", "AG01"], ["12", "CH123456789012", "AG01"], ["Zürich", "", "AG01"]]));
  const hole = clockwise(2, 2, 2).reverse();
  const plots = toPlots("AG", rows, readPolygons(shp([[clockwise(0, 0, 10), hole], [clockwise(20, 0, 10)], [clockwise(40, 0, 10), clockwise(60, 0, 10)]])));
  expect(plots.map(({ id, egrid }) => [id, egrid])).toEqual([["AG-CH123456789012", "CH123456789012"], ["AG-AG01-Zürich", null]]);
  expect(plots[0]!.geometry.coordinates.map((polygon) => polygon.length)).toEqual([2, 1]);
  expect(plots[1]!.geometry.coordinates).toHaveLength(2);
});

it("reads the building register and takes the first entrance's address", () => {
  const buildings = "EGID\tGKODE\tGKODN\tGSTAT\tGBAUJ\tGAREA\tGASTW\n5\t2638000.5\t1237000\t1004\t1960\t120\t\n6\t\t\t1001\t\t\t\n";
  const entrances = "EGID\tEDID\tSTRNAME\tDEINR\tDPLZ4\tDPLZNAME\n5\t1\tWeg\t3\t4800\tZofingen\n5\t0\tWeg\t1\t4800\tZofingen\n";
  expect(toBuildings(buildings, entrances)).toEqual([{ egid: "5", status: 1004, footprint: 120, floors: null, year: 1960, address: "Weg 1, 4800 Zofingen", e: 2638000.5, n: 1237000 }]);
});

it("unpacks the national zones around a municipality", () => {
  const packed: [number, number, number[][]][] = [[7, 11, [[26000000, 12000000, 100, 0, 0, 100, -100, -100]]], [7, 13, [[27000000, 12000000, 100, 0, 0, 100, -100, -100]]]];
  expect(unpackZones(packed, [2599990, 1199990, 2600005, 1200005])).toEqual([
    { id: "7-0", code: "11", name: "Wohnzonen", use: "residential", geometry: { type: "Polygon", coordinates: [[[2600000, 1200000], [2600010, 1200000], [2600010, 1200010], [2600000, 1200000]]] } },
  ]);
});

it("turns unbuilt areas into plots without a number", () => {
  const [area] = toAreas("LU", [[7, 11, [[26000000, 12000000, 100, 0, 0, 100, -100, -100]]]], [2599990, 1199990, 2600005, 1200005]);
  expect(area).toMatchObject({ id: "LU-U7-0", egrid: null, number: "" });
  expect([isArea(area!.id), isArea("UR-CH1"), isArea("UR-UR01-5")]).toEqual([true, false, false]);
});

it("splits rows by number and by size", () => {
  expect(chunks([{ a: 1 }, { a: 2 }, { a: 3 }], 2).map((chunk) => chunk.length)).toEqual([2, 1]);
  expect(chunks([{ a: "x".repeat(50) }, { a: "y" }], 10, 20).map((chunk) => chunk.length)).toEqual([1, 1]);
  expect(chunks([])).toEqual([]);
});

afterEach(() => vi.unstubAllGlobals());

it("keeps the canton in the selected municipality's official name", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ results: [
    { attrs: { featureId: "4003", label: "<b>Buchs (AG)</b>" } },
    { attrs: { featureId: "3271", label: "<b>Buchs (SG)</b>" } },
  ] }));
  expect(await searchMunicipalities("Buchs")).toEqual([
    { bfs: 4003, name: "Buchs (AG)", canton: "AG" },
    { bfs: 3271, name: "Buchs (SG)", canton: "SG" },
  ]);
});

it("calls Supabase with the key in the header, and reports a failure without the request", async () => {
  const fetch = vi.fn(async () => new Response('{"a":1}'));
  vi.stubGlobal("fetch", fetch);
  const db = connectSupabase("https://example.supabase.co", "sb_secret_x");
  expect(await db.call("plot", { id: "1" })).toEqual({ a: 1 });
  expect(fetch).toHaveBeenCalledWith(new URL("https://example.supabase.co/rest/v1/rpc/terriq_plot"), expect.objectContaining({ headers: { apikey: "sb_secret_x", "content-type": "application/json" }, body: '{"args":{"id":"1"}}' }));
  fetch.mockResolvedValueOnce(new Response(null, { status: 204 }));
  expect(await db.call("save_zone")).toBeNull();
  fetch.mockResolvedValueOnce(new Response("no", { status: 401 }));
  await expect(db.call("shortlist_save", { patch: { ownerName: "Anna" } })).rejects.toThrow("Database call shortlist_save failed with HTTP 401: no");
});

it("knows which municipalities have a survey", () => {
  expect(hasSurvey("AG", 4289)).toBe(true);
  expect(hasSurvey("JU", 6711)).toBe(false);
  expect(hasSurvey("JU", 6831)).toBe(true); // Moutier, still filed under Bern
});
