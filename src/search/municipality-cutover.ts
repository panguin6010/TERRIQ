import type { CantonCode } from "@/cantons/types";

export interface Municipality { bfs: number; name: string; canton: CantonCode }
export interface Merger {
  mutation: number;
  successor: Municipality;
  retired: readonly Municipality[];
  /** Set only after boundary, parcels (or documented substitute), buildings, and zoning are verified over every predecessor. */
  verified: boolean;
}
const place = (bfs: number, name: string, canton: CantonCode): Municipality => ({ bfs, name, canton });
const merger = (mutation: number, canton: CantonCode, successor: [number, string], retired: [number, string][], verified = false): Merger => ({
  mutation, successor: place(...successor, canton), retired: retired.map((entry) => place(...entry, canton)), verified,
});

/** Swiss Federal Statistical Office mutations effective 1 January 2027, local Swiss time.
 * Source for each row: https://www.agvchapp.bfs.admin.ch/de/mutations/<mutation>
 */
export const MERGERS: readonly Merger[] = [
  merger(4004, "BE", [718, "Clairval"], [[703, "Reconvilier"], [707, "Saules (BE)"]]),
  merger(4005, "LU", [1069, "Weggis"], [[1056, "Greppen"]]),
  merger(4006, "VD", [5675, "Lucens"], [[5669, "Curtilles"]]),
  merger(4007, "VD", [5940, "La Vallée de Joux"], [[5871, "L'Abbaye"], [5872, "Le Chenit"], [5873, "Le Lieu"]]),
  merger(4008, "VD", [5428, "Gimel"], [[5436, "Saint-Oyens"], [5437, "Saubraz"]]),
  merger(4009, "VD", [5941, "Mathod-Suscévaz"], [[5919, "Mathod"], [5930, "Suscévaz"]]),
  merger(4010, "VS", [6078, "Unnergoms"], [[6052, "Bellwald"], [6057, "Fiesch"], [6061, "Lax"]]),
  merger(4011, "VS", [6297, "Visp"], [[6281, "Baltschieder"], [6004, "Eggerberg"]]),
];

export const CUTOVER = Date.parse("2027-01-01T00:00:00+01:00");
export const isAfterCutover = (now = Date.now()) => now >= CUTOVER;
const retiredIds = new Set(MERGERS.flatMap(({ retired }) => retired.map(({ bfs }) => bfs)));

/** The official register as of the given date. Do not change the December snapshot early. */
export function applyCutover(base: readonly Municipality[], now = Date.now()): Municipality[] {
  if (!isAfterCutover(now)) return [...base];
  const current = new Map(base.filter(({ bfs }) => !retiredIds.has(bfs)).map((p) => [p.bfs, p]));
  for (const { successor } of MERGERS) current.set(successor.bfs, successor);
  return [...current.values()];
}

/** Keep former names/IDs addressable. A former-locality search is NOT a whole-successor search. */
export function formerMunicipalities(now = Date.now()): Municipality[] {
  return isAfterCutover(now) ? MERGERS.flatMap(({ retired }) => [...retired]) : [];
}

export function pendingMerger(bfs: number, now = Date.now()): Merger | undefined {
  if (!isAfterCutover(now)) return undefined;
  // Retired IDs cannot be imported as current municipalities, even after successor verification.
  return MERGERS.find((m) => m.retired.some((p) => p.bfs === bfs) || (!m.verified && m.successor.bfs === bfs));
}
export const isCutoverBlocked = (bfs: number, now = Date.now()) => Boolean(pendingMerger(bfs, now));
export function pendingPlaces(now = Date.now()): Municipality[] {
  return isAfterCutover(now) ? MERGERS.filter((m) => !m.verified).map((m) => m.successor) : [];
}
