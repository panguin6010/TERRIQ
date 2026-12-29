import { describe, expect, it } from "vitest";
import { cantonFromName, parseRequest } from "@/search/parse";
import { resolvePlaces } from "@/search/resolve";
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
  ["Bauland in St. Gallen ab 1000 m2", ["St Gallen"], { areaMin: 1000 }],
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

describe("resolvePlaces", () => {
  const towns = (text: string) => {
    const { places, notFound, namesakes } = resolvePlaces(parseRequest(text).placeNames, text);
    return { places: places.map((place) => (place.kind === "canton" ? place.canton : place.name)), notFound, others: namesakes.flatMap(({ others }) => others.map(({ name }) => name)) };
  };
  it.each([
    ["Bauland in St. Gallen ab 1000 m2", ["St. Gallen"]],
    ["Bauland in St. Moritz", ["St. Moritz"]],
    ["Bauland Zofingen 1500m2 az 0.6 w3", ["Zofingen"]],
    ["zofingen min 1500 m2", ["Zofingen"]],
    ["Terrain à bâtir à Lausanne", ["Lausanne"]],
    ["terrain constructible à Genève dès 800 m2", ["Genève"]],
    ["find a plot in Uster over 1000 m²", ["Uster"]],
    ["alle leeren Parzellen in Duebendorf", ["Dübendorf"]],
    ["Bauland in Biel", ["Biel/Bienne"]],
    ["Bauland in Uezwil", ["Uezwil"]],
    ["Bauland in Brig ab 500 m2", ["Brig-Glis"]],
    ["Bauland in Wil SG", ["Wil (SG)"]],
    ["Bauland in Wil im Kanton Zürich", ["Wil (ZH)"]],
    ["Bauland in Stein am Rhein", ["Stein am Rhein"]],
    ["Bauland im Kanton St. Gallen", ["SG"]],
    ["Bauland im Aargau", ["AG"]],
  ])("%s", (text, places) => expect(towns(text)).toEqual({ places, notFound: [], others: [] }));
  it("offers the other towns of the same name", () => {
    expect(towns("Bauland in Wil")).toMatchObject({ places: ["Wil (SG)"], others: ["Wil (ZH)"] });
    expect(towns("Bauland in Uzwil")).toMatchObject({ places: ["Uzwil"], others: ["Uezwil"] });
    expect(towns("Bauland in Buchs ab 800 m2")).toMatchObject({ places: ["Buchs (SG)"], others: ["Buchs (AG)", "Buchs (ZH)"] });
  });
  it("says what it does not know", () => expect(towns("Bauland in Atlantis")).toMatchObject({ places: [], notFound: ["Atlantis"] }));
});
