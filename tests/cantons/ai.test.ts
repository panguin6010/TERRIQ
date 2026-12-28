import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { rules } from "@/cantons/ai/rules";
import { readZone } from "@/cantons/ai/zones";
import { mainZone, readRestrictions } from "@/cantons/shared/oereb";
import { withRules } from "@/data/lookup";

it("AI finds the main zone of a plot in Oberegg and its figures", () => {
  const extract = JSON.parse(readFileSync(new URL("./oereb/ai.json", import.meta.url), "utf8")) as unknown;
  const zone = mainZone(readRestrictions(extract), readZone)!;
  expect(zone).toMatchObject({ code: "W3", name: "Wohnzone W3", use: "residential", documentUrl: "https://oereblex.ai.ch/api/attachments/1412" });
  expect(zone.share).toBeCloseTo(0.583);
  expect(withRules(zone, rules[3111]!)).toMatchObject({ floors: 3, azMax: 0.65 });
});

it("AI skips hazard and special-plan areas", () => {
  const zone = (text: string) => readZone({ theme: "ch.Nutzungsplanung", subTheme: null, text, legend: null, typeCode: "x", area: 1, share: 1, inForce: true, documents: [] });
  expect(zone("Gefahrenzone mit geringer Gefährdung")).toBeNull();
  expect(zone("Landwirtschaft mit besonderer Nutzung")).toBeNull();
  expect(zone("Ortsbildschutzzone II")).toBeNull();
});
