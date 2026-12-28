import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { rules } from "@/cantons/nw/rules";
import { readZone } from "@/cantons/ow/zones";
import { mainZone, readRestrictions, type Restriction } from "@/cantons/shared/oereb";
import { withRules } from "@/data/lookup";

it("NW names the zone of a plot in Buochs and adds coverage and height", () => {
  // A real answer, shortened, fetched on 2026-12-28.
  const found = mainZone(readRestrictions(JSON.parse(readFileSync(new URL("./oereb/nw-buochs.json", import.meta.url), "utf8"))), readZone)!;
  expect(found).toMatchObject({ code: "W10", name: "Wohnzone 10", use: "residential", share: 1, documentUrl: "https://www.gis-daten.ch/rd/BZR/BU_Bau-_und_Zonenreglement.pdf" });
  expect(withRules(found, rules[1502]!)).toMatchObject({ floors: null, azMax: null, uezMax: 0.33, heightMax: 10 });
});

it("NW splits every spelling into name and abbreviation", () => {
  const read = (legend: string, text = "Grundnutzung Buochs") => {
    const restriction: Restriction = { theme: "ch.Nutzungsplanung", subTheme: null, text, legend, typeCode: "x", area: 1, share: 1, inForce: true, documents: [] };
    const zone = readZone(restriction);
    return zone && [zone.name, zone.code, zone.use];
  };
  expect(read("Kernzone, K4, Ausnützungsziffer: höchstens 0.60, mindestens 0.45")).toEqual(["Kernzone", "K4", "centre"]);
  expect(read("Zone öffentlicher Bauten, Anlagen und Werke, Oe")).toEqual(["Zone öffentlicher Bauten, Anlagen und Werke", "Oe", "public"]);
  expect(read("Gewerbezone C, GZ C")).toEqual(["Gewerbezone C", "GZ C", "work"]);
  expect(read("Dreigeschossige Gewerbe- und Wohnzone, GW3")).toEqual(["Dreigeschossige Gewerbe- und Wohnzone", "GW3", "mixed"]);
  expect(read("Zweigeschossige Ferienhauszone Wirzweli, F2")).toEqual(["Zweigeschossige Ferienhauszone Wirzweli", "F2", "other"]);
  expect(read("Übriges Gemeindegebiet")).toEqual(["Übriges Gemeindegebiet", "Übriges Gemeindegebiet", "other"]);
  expect(read("Gefahrenzone geringe Gefährdung", "Gefahrenzone Buochs")).toBeNull();
});

it("NW lists each building zone once per municipality", () => {
  expect(Object.keys(rules)).toHaveLength(11);
  for (const { zones } of Object.values(rules)) {
    expect(new Set(zones.map(({ code }) => code)).size).toBe(zones.length);
    expect(zones.every(({ use }) => ["residential", "mixed", "centre", "work"].includes(use))).toBe(true);
  }
});
