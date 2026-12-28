import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { mainZone, readRestrictions } from "@/cantons/shared/oereb";
import { rules } from "@/cantons/ur/rules";
import { codeOf, readZone } from "@/cantons/ur/zones";
import { withRules } from "@/data/lookup";

/** Real answers, shortened, fetched on 2026-12-28. */
const zone = (file: string) =>
  mainZone(readRestrictions(JSON.parse(readFileSync(new URL(`./oereb/${file}.json`, import.meta.url), "utf8"))), readZone)!;

it("UR names the zone of a plot in Altdorf and adds its figures", () => {
  const found = zone("ur");
  expect(found).toMatchObject({ code: "W2", name: "Wohnzone 2", use: "residential", share: 1, documentUrl: "https://documents.lisag.ch/PDF/Nutzungsplanung/1201_BZO_Altdorf.pdf" });
  expect(withRules(found, rules[1201]!)).toMatchObject({ floors: 2, azMin: 0.2, azMax: 0.4 });
});

it("UR skips hazard areas and finds the figures of Seedorf", () => {
  const found = zone("ur-seedorf");
  expect(found).toMatchObject({ code: "WG2", use: "mixed", share: 1 });
  expect(withRules(found, rules[1214]!)).toMatchObject({ floors: 3, azMax: 0.65 });
});

it("UR keeps the former municipality of Bauen apart from Seedorf", () => {
  const restrictions = readRestrictions(JSON.parse(readFileSync(new URL("./oereb/ur-bauen.json", import.meta.url), "utf8")));
  expect(mainZone(restrictions, readZone)).toMatchObject({ name: "Gewerbesonderzone Harder (Bauen)", use: "work" });
  const mixed = readZone({ ...restrictions[0]!, legend: "Wohn- und Gewerbezone 2" })!;
  expect(mixed).toMatchObject({ code: "WG2 (Bauen)", documentUrl: "https://documents.lisag.ch/PDF/Nutzungsplanung/1204_BZO_Bauen.pdf" });
  expect(withRules({ floors: null, azMin: null, azMax: null, share: 1, documentUrl: null, ...mixed }, rules[1214]!)).toMatchObject({ floors: 2, azMax: 0.45 });
});

it("UR shortens only names that the building codes shorten", () => {
  expect(["Wohnzone 2A", "Kernzone B", "Kernzone 1 Silenen Dörfli", "Gewerbezone", "Wohnzone Eggberge", "Industriezone Niederhofen"].map(codeOf))
    .toEqual(["W2A", "KB", "K1", "GE", "Wohnzone Eggberge", "Industriezone Niederhofen"]);
});

it("UR lists each building zone once per municipality", () => {
  expect(Object.keys(rules)).toHaveLength(19);
  for (const { zones } of Object.values(rules)) {
    expect(new Set(zones.map(({ code }) => code)).size).toBe(zones.length);
    expect(zones.every(({ use }) => ["residential", "mixed", "centre", "work"].includes(use))).toBe(true);
  }
});
