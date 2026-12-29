import type { Polygon } from "geojson";
import { expect, it } from "vitest";
import zg from "@/cantons/zg";
import { rules } from "@/cantons/zg/rules";

const plan = (bfs: number) => zg.fetchExactZones!({ bfs, name: "", bbox: [0, 0, 0, 0] });
const TOWNS = Object.keys(rules).map(Number).filter((bfs) => bfs !== 1702);

it("ZG has a plan for every municipality but Cham, whose plan in the download is older than its building code", async () => {
  expect(TOWNS).toHaveLength(10);
  expect(await plan(1702)).toEqual([]);
  for (const bfs of TOWNS) {
    const zones = await plan(bfs);
    expect(zones.length, String(bfs)).toBeGreaterThan(30);
    expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
    for (const { geometry, documentUrl } of zones) {
      expect(documentUrl).toMatch(/^https:/);
      for (const ring of (geometry as Polygon).coordinates) {
        expect(ring.length).toBeGreaterThan(3);
        expect(ring.at(-1)).toEqual(ring[0]);
      }
    }
  }
});

it("ZG takes the figures from the building codes, whatever the plan's spelling", async () => {
  const zone = async (bfs: number, code: string) => (await plan(bfs)).find((found) => found.code === code);
  expect(await zone(1711, "W2a")).toMatchObject({ use: "residential", floors: 2, azMax: 0.4 });
  expect(await zone(1711, "WAA")).toMatchObject({ use: "mixed", bmzMax: 4, azMax: null });
  // The plan still carries 0.55 here, but the building code of 2026 allows 0.55 to 0.75.
  expect(await zone(1708, "W3")).toMatchObject({ floors: 3, azMin: 0.55, azMax: 0.75 });
  expect(await zone(1703, "W1 Ders-See")).toMatchObject({ floors: 1, azMax: 0.2 });
  expect((await zone(1703, "K"))!.name).toContain("Dorfstrasse 6-39");
  expect(await zone(1701, "RW3")).toMatchObject({ floors: 3, azMax: 0.6, name: expect.stringContaining("erst nach Freigabe") });
});

it("ZG never offers public zones, or areas whose zone is not settled", async () => {
  for (const bfs of TOWNS) for (const zone of await plan(bfs)) if (zone.code === "OeIB") expect(zone.use).toBe("public");
  expect((await plan(1705)).some(({ code }) => code === "AB")).toBe(false);
  expect((await plan(1711)).find(({ code }) => code === "BZ-BO_1994")).toMatchObject({ use: "other", azMax: null });
});
