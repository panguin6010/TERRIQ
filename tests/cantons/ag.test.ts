import type { Polygon, Position } from "geojson";
import { expect, it } from "vitest";
import ag from "@/cantons/ag";

const inside = ([x, y]: Position, ring: Position[]) =>
  ring.reduce((odd, [ax, ay], i) => {
    const [bx, by] = ring[(i || ring.length) - 1]!;
    return ay! > y! !== by! > y! && x! < ((bx! - ax!) * (y! - ay!)) / (by! - ay!) + ax! ? !odd : odd;
  }, false);
const zofingen = () => ag.fetchExactZones!({ bfs: 4289, name: "Zofingen", bbox: [0, 0, 0, 0] });

it("AG draws every zone of Zofingen's plan with the figures of its building code", async () => {
  const zones = await zofingen();
  expect(new Set(zones.map(({ code }) => code))).toEqual(
    new Set(["W2", "W3", "W4", "WA2", "WA3", "WA4", "N", "A", "SB", "AR", "ÖBA", "GR", "GG", "PG"]));
  expect(zones.find(({ code }) => code === "W3")).toMatchObject({ use: "residential", floors: 3, azMax: 0.6 });
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
});

/** Compared by eye with the approved plans on 2026-12-29. */
it("AG finds known plots of Zofingen in their zone, once", async () => {
  const zones = await zofingen();
  const at = (point: Position) =>
    zones.filter(({ geometry }) => {
      const [outer, ...holes] = (geometry as Polygon).coordinates;
      return inside(point, outer!) && !holes.some((hole) => inside(point, hole));
    });
  const known: [plot: string, point: Position, code: string][] = [
    ["1817", [2637766, 1238313], "WA4"],
    ["754", [2638299, 1237942], "WA3"],
    ["2286", [2638620, 1236944], "WA3"],
    ["212", [2638590, 1238638], "W3"],
    ["3734", [2637788, 1237110], "W3"],
    ["2645", [2637723, 1237295], "W4"],
    ["1565", [2638209, 1237296], "WA4"],
    ["3351", [2639012, 1236529], "W2"],
    ["3670", [2638715, 1237069], "W2"],
    ["1212", [2638419, 1237685], "A"],
    ["1547", [2638185, 1237486], "SB"],
  ];
  for (const [plot, point, code] of known) expect(at(point).map((zone) => zone.code), plot).toEqual([code]);
  // Industrial land until 2021.
  expect(at(known.find(([plot]) => plot === "1565")![1])[0]?.documentUrl).toBe("https://oereblex.ag.ch/api/attachments/8261");
});

it("AG has no exact zones for other municipalities", async () =>
  expect(await ag.fetchExactZones!({ bfs: 4001, name: "Aarau", bbox: [0, 0, 0, 0] })).toEqual([]));

it("AG gives plausible figures from every building code", () => {
  for (const { name, zones, source } of Object.values(ag.rules)) {
    expect(new Set(zones.map(({ code }) => code)).size, name).toBe(zones.length);
    expect(source.inForceSince).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const { code, floors, azMin, azHousingMax, azMax, heightMax } of zones) {
      const where = `${name} ${code}`;
      expect(floors ?? 1, where).toSatisfy((n: number) => n >= 1 && n <= 8);
      expect([azMin ?? 0.2, azHousingMax ?? azMin ?? 0.2, azMax ?? 2.5], where).toSatisfy(([a, b, c]: number[]) => 0.2 <= a! && a! <= b! && b! <= c! && c! <= 2.5);
      expect(heightMax ?? 10, where).toSatisfy((n: number) => n >= 7 && n <= 30);
    }
  }
});

it("AG reads housing caps, lowest figures, heights and the codes of merged municipalities", () => {
  const zone = (bfs: number, code: string) => ag.rules[bfs]!.zones.find((entry) => entry.code === code);
  expect(zone(4001, "WO3")).toMatchObject({ name: "Wohnen 3", use: "residential", floors: 3, azMax: 0.75 });
  expect(zone(4276, "Z")).toMatchObject({ use: "centre", floors: null, azMin: 0.55, azHousingMax: 0.75, azMax: 1, heightMax: 13.5 });
  expect(zone(4021, "W2 (Turgi)")).toMatchObject({ name: "Wohnzone W2 (Turgi)", floors: 2, azMax: 0.55 });
  expect(zone(4258, "WC")).toMatchObject({ use: "residential", floors: 4, azMax: 0.8 });
  expect(zone(4001, "ZE5")).toMatchObject({ name: "Zentrum 5", floors: 5, azMax: null });
  expect(zone(4040, "A1")).toMatchObject({ name: "Arbeitsplatzzone 1", floors: null, bmzMax: 7 });
  expect(zone(4045, "A2")).toMatchObject({ use: "work", azMax: null, bmzMax: 8 });
});
