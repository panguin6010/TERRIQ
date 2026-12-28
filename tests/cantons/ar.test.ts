import { expect, it } from "vitest";
import { rules } from "@/cantons/ar/rules";
import { readZone } from "@/cantons/ar/zones";
import type { PlotZone } from "@/cantons/types";
import { withRules } from "@/data/lookup";

const documents = [
  { title: "Ortsplanung, Revision; 22.02.1995", url: "https://oereblex.ar.ch/api/attachments/1545", kind: "provision" as const },
  { title: "Teufen", url: "https://oereblex.ar.ch/api/attachments/587", kind: "provision" as const },
];
const zone = (typeCode: string, text: string) =>
  readZone({ theme: "ch.Nutzungsplanung", subTheme: null, text, legend: null, typeCode, area: 1, share: 1, inForce: true, documents });

it.each([
  ["1120", "Wohnzone W2b", "W2b", "residential"],
  ["1210", "Gewerbezone GE I", "GE I", "work"],
  ["1310", "Wohn- und Gewerbezone WG2", "WG2", "mixed"],
  ["1510", "Zone für öffentliche Bauten und Anlagen OE", "OE", "public"],
  ["4310", "übriges Gemeindegebiet ÜG", "ÜG", "other"],
])("AR reads %s %s", (typeCode, text, code, use) =>
  expect(zone(typeCode, text)).toEqual({ code, name: text, use, documentUrl: "https://oereblex.ar.ch/api/attachments/587" }));

it("AR skips overlays", () => expect(zone("6220", "Zone mit Quartierplanpflicht QPPF")).toBeNull());

it.each([
  [3024, "1120", "Wohnzone W2b", { floors: 2, azMax: null, bmzMax: 1.7 }],
  [3034, "1310", "Wohn- und Gewerbezone WG2", { floors: 2, azMax: 0.65, azHousingMax: 0.6 }],
  [3003, "1410", "Kernzone K", { floors: 3, azMax: null }],
])("AR fills in the figures of %s %s %s", (bfs, typeCode, text, expected) =>
  expect(withRules({ ...zone(typeCode, text)!, floors: null, azMin: null, azMax: null, share: 1 } as PlotZone, rules[bfs]!)).toMatchObject(expected));
