import { expect, it } from "vitest";
import { readZone } from "@/cantons/sg/zones";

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
