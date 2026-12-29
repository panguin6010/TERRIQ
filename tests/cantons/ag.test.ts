import type { Polygon, Position } from "geojson";
import { expect, it } from "vitest";
import ag from "@/cantons/ag";

const inside = ([x, y]: Position, ring: Position[]) =>
  ring.reduce((odd, [ax, ay], i) => {
    const [bx, by] = ring[(i || ring.length) - 1]!;
    return ay! > y! !== by! > y! && x! < ((bx! - ax!) * (y! - ay!)) / (by! - ay!) + ax! ? !odd : odd;
  }, false);
const plan = (bfs: number) => ag.fetchExactZones!({ bfs, name: "", bbox: [0, 0, 0, 0] });
const zonesAt = (zones: Awaited<ReturnType<typeof plan>>, point: Position) =>
  zones.filter(({ geometry }) => {
    const [outer, ...holes] = (geometry as Polygon).coordinates;
    return inside(point, outer!) && !holes.some((hole) => inside(point, hole));
  });

it("AG draws every zone of Zofingen's plan with the figures of its building code", async () => {
  const zones = await plan(4289);
  expect(new Set(zones.map(({ code }) => code))).toEqual(
    new Set(["W2", "W3", "W4", "WA2", "WA3", "WA4", "N", "A", "SB", "AR", "ÖBA", "GR", "GG", "PG"]));
  expect(zones.find(({ code }) => code === "W3")).toMatchObject({ use: "residential", floors: 3, azMax: 0.6 });
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
});

/** Compared by eye with the approved plans on 2026-12-29. */
it("AG finds known plots of Zofingen in their zone, once", async () => {
  const zones = await plan(4289);
  const at = (point: Position) => zonesAt(zones, point);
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

it.each<[town: string, bfs: number, codes: string, known: [plot: string, point: Position, code: string][]]>([
  ["Oftringen", 4280, "K W2 W3 W4 WG3 WG4 SPA A1 A2 ÖBA PG US", [
    ["1560", [2636546, 1240258], "K"], ["3465", [2636929, 1240043], "W2"], ["487", [2637864, 1239047], "W3"], ["404", [2637284, 1239104], "W4"],
    ["3517", [2637332, 1240360], "WG3"], ["3730", [2638160, 1239602], "WG3"], ["2929", [2637409, 1238844], "WG4"], ["2416", [2637379, 1239041], "WG4"],
  ]],
  ["Rothrist", 4282, "Za Zb Zc W2 W3 WA3 WA4 SpG A1 A2 ÖBA G", [
    ["1250", [2633368, 1239547], "Za"], ["237", [2633871, 1239534], "Zb"], ["931", [2634945, 1239464], "Zc"], ["2052", [2634746, 1239828], "W2"],
    ["1667", [2635277, 1239539], "W3"], ["1744", [2633369, 1239372], "WA3"], ["1720", [2633515, 1239588], "WA4"], ["172", [2632688, 1238974], "A1"],
    ["3159", [2633299, 1239874], "A2"], ["3480", [2632957, 1239055], "ÖBA"],
  ]],
])("AG draws every zone of %s's plan and finds known plots in theirs", async (_, bfs, codes, known) => {
  const zones = await plan(bfs);
  expect(new Set(zones.map(({ code }) => code))).toEqual(new Set(codes.split(" ")));
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
  for (const [plot, point, code] of known) expect(zonesAt(zones, point).map((zone) => zone.code), plot).toEqual([code]);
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
      expect(heightMax ?? 10, where).toSatisfy((n: number) => n >= 6 && n <= 30);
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
