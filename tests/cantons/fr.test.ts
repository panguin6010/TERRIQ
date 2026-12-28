import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { rules } from "@/cantons/fr/rules";
import { readZone, withoutStrip } from "@/cantons/fr/zones";
import { mainZone, readRestrictions } from "@/cantons/shared/oereb";
import { withRules } from "@/data/lookup";

const zone = (text: string, subTheme = "ch.FR.Affectationsprimaires") =>
  readZone({ theme: "ch.Nutzungsplanung", subTheme, text, legend: null, typeCode: "x", area: 1, share: 1, inForce: true, documents: [] });
const figures = (text: string, bfs: number) => withRules({ floors: null, azMin: null, azMax: null, share: 1, documentUrl: null, ...zone(text)! }, rules[bfs]!);

it("FR finds the main zone of a plot in Fribourg", () => {
  const extract = JSON.parse(readFileSync(new URL("./oereb/fr.json", import.meta.url), "utf8")) as unknown;
  expect(mainZone(readRestrictions(extract), readZone)).toMatchObject({ name: "Zone de ville 1 (ZV)", use: "centre" });
});

// Texts as the service wrote them on 2026-12-28.
it.each([
  ["Wohnzone niederer Dichte (ZRFD)", "residential"],
  ["Mischzone Bahnhof Nord  (ZM)", "mixed"],
  ["Zone d'activité I (ZACT)", "work"],
  ["Zone de vielle ville (ZCP)", "centre"],
  ["Zone de protection du site construit (ZCP)", "restricted"],
  ["Zone libre (ZL)", "restricted"],
  ["Zone viticole (ZVI)", "other"],
])("FR reads %s", (text, use) => expect(zone(text)).toMatchObject({ name: text.replace("  ", " "), use }));

it("FR leaves out overlays, zones awaiting approval and strips along the border", () => {
  expect(zone("Zone de développement urbain (ZAA)")).toBeNull();
  expect(zone("Zone de ville 1 (ZV)", "ch.FR.Affectationssecondaires")).toBeNull();
  expect(withoutStrip(figures("Kernzone 2 (ZV)", 2293))).not.toBeNull();
  expect(withoutStrip({ ...figures("Kernzone 2 (ZV)", 2293), share: 0.02 })).toBeNull();
});

it("FR adds the figures of the building code", () => {
  expect(figures("Mischzone Bahnhof Nord  (ZM)", 2293)).toMatchObject({ code: "MBN", uezMax: 0.4, heightMax: 20, azMax: null });
  expect(figures("Zone résidentielle urbaine à moyenne densité (ZRMD)", 2196)).toMatchObject({ code: "ZRU II", azMax: 0.65 });
});
