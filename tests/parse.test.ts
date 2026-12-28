import { describe, expect, it } from "vitest";
import { cantonFromName, parseRequest } from "@/search/parse";
import { NO_CRITERIA, type Criteria } from "@/search/types";

const cases: [text: string, places: string[], criteria: Partial<Criteria>][] = [
  ["such mir bauland in zofingen, min. 1500m2, ausnützungsziffer min. 0.6 und min. Wohnzone W3", ["zofingen"], { areaMin: 1500, azMin: 0.6, floorsMin: 3, use: "housing" }],
  ["Bauland in Zofingen, mind. 1500 m², AZ mind. 0.6, mind. W3", ["Zofingen"], { areaMin: 1500, azMin: 0.6, floorsMin: 3, use: "housing" }],
  ["Building land in Zofingen, min. 1500 m², AZ min. 0.6, min. W3", ["Zofingen"], { areaMin: 1500, azMin: 0.6, floorsMin: 3, use: "housing" }],
  ["Leere Parzellen in Uster ab 1000 m², mind. W3", ["Uster"], { areaMin: 1000, floorsMin: 3, use: "housing", development: "empty" }],
  ["Empty plots in Uster over 1000 m², min. W3", ["Uster"], { areaMin: 1000, floorsMin: 3, use: "housing", development: "empty" }],
  ["Gewerbeland in Dübendorf ab 3000 m²", ["Dübendorf"], { areaMin: 3000, use: "work" }],
  ["Commercial land in Dübendorf over 3000 m²", ["Dübendorf"], { areaMin: 3000, use: "work" }],
  ["land in Aarau und Olten zwischen 800 und 2'000 m2, AZ 60%", ["Aarau", "Olten"], { areaMin: 800, areaMax: 2000, azMin: 0.6 }],
  ["Bauland im Kanton Aargau, max. 0.5 ha", ["Kanton Aargau"], { areaMax: 5000 }],
  ["Zofingen, 1500 m2", ["Zofingen"], { areaMin: 1500 }],
];

describe("parseRequest", () => {
  it.each(cases)("%s", (text, places, criteria) => {
    expect(parseRequest(text)).toEqual({ placeNames: places, criteria: { ...NO_CRITERIA, ...criteria } });
  });
});

it("tells cantons from cities of the same name", () => {
  expect(cantonFromName("Kanton Zug")).toBe("ZG");
  expect(cantonFromName("Zug")).toBeNull();
  expect(cantonFromName("Aargau")).toBe("AG");
});
