import type { Polygon } from "geojson";
import { expect, it } from "vitest";
import municipalities from "../../data/municipalities.json";
import ju from "@/cantons/ju";
import { toRule as juraRule, type PlanZone as JuraZone } from "@/cantons/ju/zones";
import { fromPlan, NOTHING } from "@/cantons/ju/plans";
import type { CantonAdapter } from "@/cantons/types";
import vs from "@/cantons/vs";
import { toRule as valaisRule } from "@/cantons/vs/zones";

const plan = (canton: CantonAdapter, bfs: number) => canton.fetchExactZones!({ bfs, name: "", bbox: [0, 0, 0, 0] });
const towns = municipalities as unknown as Record<string, [number, string][]>;

it.each([["JU", ju, 51], ["VS", vs, 122]] as const)("%s has a plan for every municipality", async (code, canton, count) => {
  expect(towns[code]).toHaveLength(count);
  for (const [bfs, name] of towns[code]!) {
    const zones = await plan(canton, bfs);
    expect(zones.length, name).toBeGreaterThan(10);
    expect(zones.some(({ use }) => use === "residential"), name).toBe(true);
    expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
    expect(zones.every(({ geometry }) => (geometry as Polygon).coordinates.every((ring) => ring.length > 3 && String(ring[0]) === String(ring.at(-1))))).toBe(true);
  }
});

const jura = (bfs: number, zone: Partial<JuraZone>) => juraRule(bfs, { code: "HA", name: "Zone d'habitation", polygons: [], date: "2014-01-30", ...zone });

it("JU takes the figures from the building code, then from the plan", () => {
  expect(jura(6708, { min: 0.25, max: 0.4 })).toMatchObject({ code: "HA", use: "residential", azMin: 0.25, azMax: 0.4, heightMax: 10.5 });
  expect(jura(6708, { locality: "Rebeuvelier" }).code).toBe("HA (Rebeuvelier)");
  // Courtételle's code says 0.60 for this sector, the plan 0.40.
  expect(jura(6710, { code: "HAb", max: 0.4 }).azMax).toBe(0.6);
  // Cornol: a code that we have not read, from before the gross figures.
  expect(jura(6782, { date: "2008-10-21", min: 0.25, max: 0.4, height: 10.5 })).toMatchObject({ name: "Zone d'habitation A", azMin: 0.25, azMax: 0.4, heightMax: 10.5 });
});

it("JU never shows a gross figure (IBUS), or one that could be, as an AZ", () => {
  expect(jura(6774, { date: "2023-05-15", min: 0.33 })).toMatchObject({ name: "Zone d'habitation A (IBUS min. 0.33)", azMin: null, azMax: null });
  expect(jura(6783, { date: "2026-10-19", min: 0.25, max: 0.4 })).toMatchObject({ name: "Zone d'habitation A (IU/IBUS 0.25 à 0.40)", azMin: null, azMax: null });
  expect(jura(6708, { code: "MA", name: "Zone mixte", max: 1.07 })).toMatchObject({ azMin: null, azMax: null });
  expect(jura(6782, { date: undefined, max: 0.4 }).azMax).toBeNull();
});

it("JU goes by the plan spécial where there is one", () => {
  expect(jura(6708, { special: true, max: 0.5 })).toMatchObject({ name: "Zone d'habitation A (selon plan spécial)", azMin: null, azMax: 0.5, heightMax: null });
});

const valais = (bfs: number, name: string, type = "111") => valaisRule(bfs, { name, type, polygons: [] });

it("VS finds the zone of the building code, however the plan spells it", () => {
  expect(valais(6266, "Habitat collectif B")).toMatchObject({ code: "B", azMax: 0.7, floors: 4 });
  expect(valais(6002, "Wohnzone W3 (2. Etappe)")).toMatchObject({ code: "W3", name: "Wohnzone 3 (2. Etappe)", azMax: 0.8 });
  // Not zone A, which is the old town.
  expect(valais(6002, "Landhauszone A").code).toBe("LHZ");
  expect(valais(6204, "A WOHNZONE W2").code).toBe("W2 (Hohtenn)");
  expect(valais(6204, "Wohnzone W2").code).toBe("W2 (Steg)");
});

it("VS does not guess figures", () => {
  expect(valais(6300, "Wohnzone W3")).toMatchObject({ code: "W3", use: "residential", floors: null, azMax: null });
  // Two zones of former municipalities whose codes we have not read.
  expect(valais(6266, "Zone résidentielle H30")).toMatchObject({ code: "H30", azMax: null });
  expect(valais(6136, "Zone collective A")).toMatchObject({ code: "Zone collective A", azMax: null });
  expect(valais(6141, "Zone coteau à aménager - Secteur non constructible").use).toBe("restricted");
});

it("VS tells the village and the resort of Troistorrents apart", async () => {
  const zones = await plan(vs, 6156);
  expect(zones.find(({ code }) => code === "Morgins, zone de moyenne densité")).toMatchObject({ azMax: 0.5 });
  expect(zones.find(({ code }) => code === "Village, zone de moyenne densité")).toMatchObject({ azMax: 0.4 });
});

it("says where building is stopped, as long as it is", () => {
  const zone = { name: "", reserved: "2999-01-31", polygons: [[[[0, 0], [1, 0], [1, 1], [0, 0]]]] };
  const rule = () => ({ ...NOTHING, code: "W2", name: "Wohnzone W2", use: "residential" as const, documentUrl: null });
  const read = (more: object) => fromPlan(1, [{ ...zone, ...more }], rule, (until) => `bis ${until}`)[0]!;
  expect(read({}).name).toBe("Wohnzone W2 (bis 31.01.2999)");
  expect(read({ reserved: "2020-01-31" }).name).toBe("Wohnzone W2");
  expect(read({ former: true }).use).toBe("restricted");
});
