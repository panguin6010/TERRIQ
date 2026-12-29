import { describe, expect, it, vi } from "vitest";
import { CUTOVER, MERGERS, isCutoverBlocked, pendingPlaces } from "@/search/municipality-cutover";
import { findMunicipalities, municipalitiesAt, spotMunicipalities } from "@/search/places";
import { municipalityStatus, claimLoad } from "@/data/municipalities";
import { importMunicipality } from "@/data/import";
import type { Database } from "@/db/client";

describe("2027 Swiss municipality mergers", () => {
  it("switches on Swiss midnight, preserves other places and counts current municipalities once", () => {
    const before = municipalitiesAt(CUTOVER - 1);
    const after = municipalitiesAt(CUTOVER);
    expect(before.length - after.length).toBe(12);
    expect(new Set(after.map((p) => p.bfs)).size).toBe(after.length);
    for (const m of MERGERS) {
      expect(after.find((p) => p.bfs === m.successor.bfs)).toEqual(m.successor);
      expect(isCutoverBlocked(m.successor.bfs, CUTOVER - 1)).toBe(false);
      expect(isCutoverBlocked(m.successor.bfs, CUTOVER)).toBe(true);
      for (const p of m.retired) {
        expect(before.find((x) => x.bfs === p.bfs)).toEqual(p);
        expect(after.some((x) => x.bfs === p.bfs)).toBe(false);
        expect(isCutoverBlocked(p.bfs, CUTOVER)).toBe(true);
        expect(findMunicipalities(p.name, CUTOVER)[0]?.bfs).toBe(p.bfs);
      }
    }
    expect(pendingPlaces(CUTOVER)).toHaveLength(8);
    expect(isCutoverBlocked(261, CUTOVER)).toBe(false);
  });

  it("supports new names only from the effective date without broadening old locality searches", () => {
    for (const [name, bfs] of [["Clairval", 718], ["Unnergoms", 6078], ["La Vallée de Joux", 5940], ["Mathod-Suscévaz", 5941]] as const) {
      expect(findMunicipalities(name, CUTOVER - 1).some((p) => p.bfs === bfs)).toBe(false);
      expect(findMunicipalities(name, CUTOVER)[0]?.bfs).toBe(bfs);
      expect(spotMunicipalities("plots in " + name, CUTOVER)).toContain(name);
    }
    expect(findMunicipalities("Mathod", CUTOVER)[0]?.bfs).toBe(5919);
    expect(findMunicipalities("Bellwald", CUTOVER)[0]?.bfs).toBe(6052);
    expect(findMunicipalities("Visp", CUTOVER)[0]?.bfs).toBe(6297);
  });

  it("does not claim or import affected data or advertise old cached data as ready", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(CUTOVER);
    try {
      const call = vi.fn();
      const db = { call } as unknown as Database;
      for (const id of [718, 703, 6078, 6297, 1069]) {
        expect(await municipalityStatus(db, id)).toMatchObject({ bfs: id, status: "error", searchable: false });
        expect(await claimLoad(db, id, "pending", "BE")).toBeNull();
        await expect(importMunicipality(db, id)).rejects.toThrow(/coverage is not verified/);
      }
      expect(call).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });
});
