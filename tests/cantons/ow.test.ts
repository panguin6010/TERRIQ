import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { readZoneOw } from "@/cantons/ow";
import { rules } from "@/cantons/ow/rules";
import { mainZone, readRestrictions } from "@/cantons/shared/oereb";
import { withRules } from "@/data/lookup";

/** Real answers, shortened, fetched on 2026-12-28. */
const zone = (file: string) =>
  mainZone(readRestrictions(JSON.parse(readFileSync(new URL(`./oereb/${file}.json`, import.meta.url), "utf8"))), readZoneOw)!;

it("OW names the zone of a plot in Sachseln and adds its figures", () => {
  const found = zone("ow-sachseln");
  expect(found).toMatchObject({ code: "WG 3-4", name: "Wohn-und Gewerbezone 3-4 Geschosse", use: "mixed", documentUrl: "https://www.gis-daten.ch/rd/BZR/SC_Baureglement.pdf" });
  expect(withRules(found, rules[1406]!)).toMatchObject({ floors: 4, azMax: 0.85 });
});

it("OW names Sarnen's Geschossflächenziffer and does not treat it as an AZ", () => {
  const found = withRules(zone("ow-sarnen"), rules[1407]!);
  expect(found).toMatchObject({ code: "W2B", name: "Zweigeschossige Wohnzone B (GFZ 0.45)", use: "residential", floors: 2, azMax: null });
  expect(found.share).toBeCloseTo(0.92);
});

it("OW finds no building land outside the building zones", () => {
  expect(zone("ow")).toMatchObject({ code: "ÜG", use: "other" });
});

it("OW lists each building zone once per municipality", () => {
  expect(Object.keys(rules)).toHaveLength(7);
  for (const { zones } of Object.values(rules)) {
    expect(new Set(zones.map(({ code }) => code)).size).toBe(zones.length);
    expect(zones.every(({ use }) => ["residential", "mixed", "centre", "work"].includes(use))).toBe(true);
  }
});
