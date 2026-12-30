import { afterEach, expect, it, vi } from "vitest";
import { readArchives } from "@/data/archives";
import { UpstreamError } from "@/data/http";
import { PRELOADED } from "@/data/preload";
import { readValaisPlan } from "@/cantons/vs/zones";
import { currentBfs, MERGED, NEW_NUMBERS } from "@/search/mergers";
import { parseRequest } from "@/search/parse";
import { findMunicipalities, MUNICIPALITIES } from "@/search/places";
import { resolvePlaces } from "@/search/resolve";
import { filtersSchema, NO_CRITERIA } from "@/search/types";

afterEach(() => vi.restoreAllMocks());
const entries = Object.entries(MERGED).map(([bfs, merger]) => ({ bfs: Number(bfs), ...merger }));

it("lists the municipalities of 2027: 16 fewer, four of them under a new number", () => {
  expect(entries.flatMap(({ former }) => former)).toHaveLength(16);
  expect(NEW_NUMBERS.size).toBe(4);
  for (const { bfs, name, former } of entries) {
    expect(MUNICIPALITIES.find((place) => place.bfs === bfs)?.name).toBe(name);
    expect(PRELOADED).toContain(bfs);
    for (const [old, was] of former) {
      expect(MUNICIPALITIES.some((place) => place.bfs === old), was).toBe(false);
      expect(currentBfs(old)).toBe(bfs);
      expect(findMunicipalities(was)[0]?.bfs, was).toBe(bfs);
    }
  }
});

const ask = (text: string) => resolvePlaces(parseRequest(text).placeNames, text);
it("finds a former municipality in the one of today, and says so", () => {
  expect(ask("Bauland in Greppen, min. 800 m2")).toMatchObject({ places: [{ bfs: 1069, name: "Weggis" }], notFound: [], merged: [{ former: "Greppen", name: "Weggis" }] });
  expect(ask("Bauland in Lax VS").merged).toEqual([{ former: "Lax", name: "Unnergoms" }]);
  expect(ask("Bauland in Mathod").merged).toEqual([{ former: "Mathod", name: "Mathod-Suscévaz" }]);
  for (const now of ["Mathod-Suscévaz", "Visp", "Clairval", "La Vallée de Joux"]) expect(ask(`Bauland in ${now}`)).toMatchObject({ places: [{ name: now }], merged: [] });
});

it("opens an old link in the municipality of today, once", () => {
  const place = (bfs: number, name: string) => ({ kind: "municipality", bfs, name, canton: "LU" });
  expect(filtersSchema.parse({ ...NO_CRITERIA, places: [place(1056, "Greppen"), place(1069, "Weggis"), { kind: "canton", canton: "LU" }] }).places)
    .toEqual([place(1069, "Weggis"), { kind: "canton", canton: "LU" }]);
});

/** Stands for a service that has the given files. */
const read = (bfs: number, files: Record<number, string[]>) =>
  readArchives(bfs, async (number) => {
    if (!files[number]) throw new UpstreamError("test", 404, "HTTP 404");
    return files[number].map((id) => ({ id, number }));
  }, ({ id }) => id).then((rows) => rows.map(({ id }) => id).join(""));

it("puts the files of the former municipalities together until there is a new one", async () => {
  expect(await read(718, { 703: ["a", "b"], 707: ["c"] })).toBe("abc");
  expect(await read(718, { 718: ["x"], 703: ["a", "b"], 707: ["c"] })).toBe("x");
  await expect(read(718, { 703: ["a", "b"] })).rejects.toThrow(/no complete data/);
  expect(await read(6297, { 6297: ["a"], 6281: ["b"], 6004: ["c", "d"] })).toBe("abcd");
  // The town's own file has caught up: the old one is gone, or out of date.
  expect(await read(1069, { 1069: ["a", "b"] })).toBe("ab");
  expect(await read(1069, { 1069: ["a", "b", "c"], 1056: ["b", "c", "z"] })).toBe("abc");
  await expect(read(4289, {})).rejects.toThrow(/404/);
});

it("keeps an outage apart from a file that does not exist", async () => {
  await expect(readArchives(1069, async (number) => {
    if (number === 1056) throw new UpstreamError("test", 503, "HTTP 503");
    return [{ id: "a" }];
  }, ({ id }) => id)).rejects.toThrow(/503/);
});

it("keeps every former plan in Valais, each zone once", async () => {
  const zones = await readValaisPlan({ bfs: 6078 });
  expect(new Set(zones.map(({ sourceId }) => sourceId.split(" ")[0]))).toEqual(new Set(["6052", "6057", "6061"]));
  expect(new Set(zones.map(({ sourceId }) => sourceId)).size).toBe(zones.length);
});
