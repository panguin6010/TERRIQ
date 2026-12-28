import type { Polygon } from "geojson";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLuzernZones, liesIn, storeysInName, toExactZone, type LuzernZoneProperties } from "@/cantons/lu/zones";

const square = (e: number, n: number, size: number): Polygon => ({
  type: "Polygon", coordinates: [[[e, n], [e + size, n], [e + size, n + size], [e, n + size], [e, n]]],
});

// Real answers of the service from 2026-12-28.
const horw: LuzernZoneProperties = {
  OBJECTID: 1, ZONTYP_PBG: 1000, ZONTYP_BEZ: "Wohnzone 2d", ZONTYP_ABK: "W2d", RECHTSTAT: 4, AZ: null, UEZ1_MAX: 0.3,
  GESCHOSSZAHL: null, GESHOE_MAX: 11, FAHOE_MAX: 6.5, FILENAME_ORIGINAL: "a_horw_zopla.xtf",
};
const emmen: LuzernZoneProperties = {
  OBJECTID: 2, ZONTYP_PBG: 1000, ZONTYP_BEZ: "4-geschossige Wohnzone", ZONTYP_ABK: null, RECHTSTAT: 4, AZ: 0.65, UEZ1_MAX: null,
  GESCHOSSZAHL: null, GESHOE_MAX: null, FAHOE_MAX: null, FILENAME_ORIGINAL: "a_emme_zopla.itf",
};

describe("Luzern zones", () => {
  it("keeps the coverage ratio apart from the AZ", () =>
    expect(toExactZone(horw, square(0, 0, 1))).toMatchObject({
      code: "W2d", name: "Wohnzone 2d (Gesamthöhe max. 11 m, Fassadenhöhe max. 6.5 m)", use: "residential", floors: 2,
      azMax: null, uezMax: 0.3, inForce: true,
      documentUrl: "https://www.geo.lu.ch/doc/ZONPLANX_COL/ZONPLANX_COL_V3/horw_BZR.pdf",
    }));

  it("reads plans under the old law", () =>
    expect(toExactZone(emmen, square(0, 0, 1))).toMatchObject({ code: "4-geschossige Wohnzone", floors: 4, azMax: 0.65, uezMax: null }));

  it("takes the abbreviation out of the name", () =>
    expect(toExactZone({ ...emmen, ZONTYP_BEZ: "Wohnzone 1c (W1c)", AZ: null }, square(0, 0, 1))).toMatchObject({ code: "W1c", name: "Wohnzone 1c", floors: null }));

  it("does not offer green, public and special zones as building land", () =>
    expect([5100, 5300, 5400, 5500, 2000, 3000, 4000].map((type) => toExactZone({ ...emmen, ZONTYP_PBG: type }, square(0, 0, 1)).use))
      .toEqual(["public", "restricted", "other", "other", "centre", "mixed", "work"]));

  it.each([
    ["Dreigeschossige Wohnzone A", "residential", 3], ["zweigeschossige Wohnzone", "residential", 2],
    ["5-geschossige Geschaeftszone", "mixed", 5], ["Wohnzone 3b", "residential", 3], ["Wohnzone 2 dicht", "residential", 2],
    ["Wohnzone 14", "residential", null], ["Wohnzone 9.50", "residential", null], ["Wohnzone 1a", "residential", null],
    ["Wohnzone B", "residential", null], ["Arbeitszone 2", "work", null], ["Wohn- und Arbeitszone 2", "mixed", null],
  ] as const)("finds the storeys in %s", (name, use, floors) => expect(storeysInName(name, use)).toBe(floors));

  it("assigns a zone to the municipality around its middle", () => {
    const outer = square(0, 0, 100).coordinates[0]!;
    const enclave = square(40, 40, 20).coordinates[0]!;
    const boundary = { type: "MultiPolygon" as const, coordinates: [[outer, enclave]] };
    expect(liesIn(square(-2, 10, 20), boundary)).toBe(true);
    expect(liesIn(square(-15, 10, 20), boundary)).toBe(false);
    expect(liesIn(square(45, 45, 5), boundary)).toBe(false);
  });
});

describe("fetchLuzernZones", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("retries a broken answer, reads every page and leaves out the neighbours", async () => {
    const page = (count: number, start: number, e: number) =>
      Response.json({ features: Array.from({ length: count }, (_, i) => ({ properties: { ...horw, OBJECTID: start + i }, geometry: square(e, 10, 5) })) });
    const answers = [new Response("<html>Bad Gateway</html>"), page(1000, 0, 10), page(3, 1000, 200)];
    const asked: URL[] = [];
    vi.stubGlobal("fetch", async (input: string | URL) => {
      const url = new URL(input);
      if (url.host === "api3.geo.admin.ch")
        return Response.json({ results: [{ properties: { gemname: "Horw", kanton: "LU", is_current_jahr: true }, geometry: square(0, 0, 100) }] });
      asked.push(url);
      return answers.shift()!;
    });
    const zones = await fetchLuzernZones({ bfs: 1058, name: "Horw", bbox: [0, 0, 100, 100] });
    expect(zones).toHaveLength(1000);
    expect(asked.map((url) => url.searchParams.get("resultOffset"))).toEqual(["0", "0", "1000"]);
  });
});
