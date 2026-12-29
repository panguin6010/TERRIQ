import { expect, it } from "vitest";
import { PRELOADED } from "@/data/preload";
import { parseRequest } from "@/search/parse";
import { resolvePlaces } from "@/search/resolve";
import { filtersSchema, NO_CRITERIA } from "@/search/types";

const names = [
  "Luzern", "Baden", "Winterthur", "Dübendorf", "Schlieren", "Spreitenbach", "Rupperswil", "Oftringen", "Buchs (AG)", "Baden",
  "Aarau", "Dietikon", "Emmen", "Rothrist", "Wollerau", "Oberkirch", "Zug", "Baar", "Freienbach", "Meggen",
];
const bfs = [1061, 4021, 230, 191, 247, 4040, 4206, 4280, 4003, 4001, 243, 1024, 4282, 1323, 1095, 1711, 1701, 1322, 1063];

it("schedules every priority municipality for loading ahead", () => {
  expect(PRELOADED).toEqual(expect.arrayContaining(bfs));
});

const numbered = names.map((name, i) => `${i + 1}.\t${name}`);
it.each([
  ["numbered lines", numbered.join("\r\n"), null],
  ["numbered items pasted into the search field", numbered.join(", "), null],
  ["comma-separated towns", names.join(", "), null],
  ["a sentence with a size filter", `Bauland in ${names.join(", ")} ab 1000 m²`, 1000],
] as const)("keeps each municipality once in %s", (_, text, areaMin) => {
  const { placeNames, criteria } = parseRequest(text);
  const { places, notFound, namesakes } = resolvePlaces(placeNames, text);
  expect(notFound).toEqual([]);
  expect(namesakes).toEqual([]);
  expect(places.map((place) => place.kind === "municipality" && place.bfs)).toEqual(bfs);
  expect(criteria).toEqual({ ...NO_CRITERIA, areaMin });
  expect(filtersSchema.safeParse({ ...criteria, places }).success).toBe(true);
});
