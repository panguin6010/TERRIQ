import { expect, it } from "vitest";
import { rules as arRules } from "@/cantons/ar/rules";
import { rules } from "@/cantons/sg/rules";
import { readZone } from "@/cantons/sg/zones";
import { readZones } from "@/cantons/shared/rules";
import { withRules } from "@/data/lookup";

const zone = (typeCode: string, text: string) =>
  readZone({ theme: "ch.Nutzungsplanung", subTheme: null, text, legend: null, typeCode, area: 1, share: 1, inForce: true, documents: [] });

// Texts and type codes as the service wrote them on 2026-12-28.
it.each([
  ["1104201", "BauG Wohnzone W3", "W3", "Wohnzone W3", "residential"],
  ["1304101", "BauG Wohn-Gewerbezone WG3", "WG3", "Wohn-Gewerbezone WG3", "mixed"],
  ["1202001", "BauG Gewerbe-Industriezone GI A", "GI A", "Gewerbe-Industriezone GI A", "work"],
  ["1402401", "BauG Kernzone Altstadt", "Kernzone Altstadt", "Kernzone Altstadt", "centre"],
  ["1104001", "BauG Wohnzone WE", "WE", "Wohnzone WE", "residential"],
  ["11021W13.5A", "Wohnzone W 13 5A W 13.5A", "W13.5A", "Wohnzone W13.5A", "residential"],
  ["11021W14.8", "Wohnzone 14 8m W 14.8", "W14.8", "Wohnzone W14.8", "residential"],
  ["11012W11.0", "Wohnzone niedrige Dichte W 11.0", "W11", "Wohnzone niedrige Dichte W11", "residential"],
  ["13032WG17", "Wohn-/Gewerbezone WG17 WG17", "WG17", "Wohn-/Gewerbezone WG17", "mixed"],
  ["19010SPZ", "Schwerpunktzone SPZ", "SPZ", "Schwerpunktzone SPZ", "mixed"],
  ["1801101", "Hinweis Verkehrsflaeche iB", "Verkehrsfläche iB", "Verkehrsfläche iB", "other"],
])("SG reads %s %s", (typeCode, text, code, name, use) => expect(zone(typeCode, text)).toEqual({ code, name, use }));

it("SG skips overlays", () => {
  expect(zone("62010SNPP", "Sondernutzungsplanpflicht SNP P")).toBeNull();
  expect(zone("5302001", "BauG Naturgefahren kommunaler Hinweis")).toBeNull();
});

const figures = (bfs: number, typeCode: string, text: string) =>
  withRules({ ...zone(typeCode, text)!, floors: null, azMin: null, azMax: null, share: 1, documentUrl: null }, rules[bfs]!);

// The names are the canton's, the figures the municipality's. Checked against the page images of the building codes.
it.each([
  [3340, "1104201", "BauG Wohnzone W3", { floors: 3, azMax: 0.7 }],
  [3443, "1304101", "BauG Wohn-Gewerbezone WG3", { floors: 3, azMax: 0.8, azHousingMax: 0.65 }],
  [3293, "1402402", "BauG Kernzone", { code: "K4", floors: 4, azMax: null }],
  [3295, "1402001", "BauG Dorfkernzone DK2", { floors: 2, azMax: null }],
  [3204, "1304201", "BauG Wohn-Gewerbezone WG4", { floors: 4, azMax: null, bmzMax: 2.2 }],
  [3238, "11021W13.5A", "Wohnzone W 13 5A W 13.5A", { floors: null, heightMax: 13.5, bmzMax: 3 }],
  [3273, "11021W14.8", "Wohnzone 14 8m W 14.8", { floors: null, heightMax: 14.8 }],
  [3313, "1304101", "BauG Wohn-Gewerbezone WG3", { floors: 3, azMax: null }],
  [3296, "1402201", "BauG Kernzone K4", { floors: null, azMax: null }],
])("SG fills in the figures of %s %s %s", (bfs, typeCode, text, expected) => expect(figures(bfs, typeCode, text)).toMatchObject(expected));

it("SG and AR have plausible figures for every municipality", () => {
  expect(Object.keys(rules)).toHaveLength(75);
  expect(Object.keys(arRules)).toHaveLength(20);
  for (const { name, zones } of [...Object.values(rules), ...Object.values(arRules)]) {
    expect(new Set(zones.map(({ code }) => code.toLowerCase())).size, name).toBe(zones.length);
    for (const { code, floors, azMax, azHousingMax, bmzMax, heightMax } of zones) {
      const label = `${name} ${code}`;
      expect(azMax ?? 0.5, label).toSatisfy((az: number) => az >= 0.15 && az <= 1.6);
      if (azHousingMax && azMax) expect(azHousingMax, label).toBeLessThan(azMax);
      expect(bmzMax ?? 1, label).toSatisfy((bmz: number) => bmz >= 0.8 && bmz <= 5);
      if (heightMax !== undefined) expect([floors, heightMax! >= 8 && heightMax! <= 30], label).toEqual([null, true]);
      // The digit after the letters is the number of storeys, wherever the canton's spelling is used.
      const digit = /^(?:W|WG|DK|K)([2-5])[a-c]?$/i.exec(code)?.[1];
      if (digit && floors) expect(floors, label).toBe(Number(digit));
    }
  }
});

it("rejects a zone it cannot read", () => expect(() => readZones("W2 two .5", "az", { W: ["Wohnzone", "residential"] })).toThrow("W2 two .5"));
