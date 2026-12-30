import { z } from "zod";
import { CANTON_CODES } from "@/cantons/types";
import { currentBfs, MERGED } from "./mergers";

export const placeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("municipality"), bfs: z.number().int().positive(), name: z.string().max(120), canton: z.enum(CANTON_CODES) }),
  z.object({ kind: z.literal("canton"), canton: z.enum(CANTON_CODES) }),
]);
export type Place = z.infer<typeof placeSchema>;

export const LAND_USES = ["housing", "work", "any"] as const;
export const DEVELOPMENT = ["all", "empty", "underused"] as const;

export const criteriaSchema = z.object({
  areaMin: z.number().min(0).max(10_000_000).nullable(),
  areaMax: z.number().min(0).max(10_000_000).nullable(),
  /** The plot's highest allowed Ausnützungsziffer must reach this. */
  azMin: z.number().min(0).max(10).nullable(),
  /** "At least W3" means at least three full storeys. */
  floorsMin: z.number().int().min(1).max(20).nullable(),
  use: z.enum(LAND_USES),
  development: z.enum(DEVELOPMENT),
});
export type Criteria = z.infer<typeof criteriaSchema>;

export const MAX_PLACES = 20;
/** A link from before a merger opens the municipality that the place is part of now. */
function toCurrent(places: Place[]): Place[] {
  const current = places.map((place) => {
    const bfs = place.kind === "municipality" ? currentBfs(place.bfs) : 0;
    return place.kind === "municipality" && bfs !== place.bfs ? { ...place, bfs, name: MERGED[bfs]!.name } : place;
  });
  return current.filter((place, i) => place.kind === "canton" || current.findIndex((other) => other.kind === "municipality" && other.bfs === place.bfs) === i);
}
export const filtersSchema = criteriaSchema.extend({ places: z.array(placeSchema).max(MAX_PLACES).transform(toCurrent) });
export type Filters = z.infer<typeof filtersSchema>;

export const NO_CRITERIA: Criteria = {
  areaMin: null, areaMax: null, azMin: null, floorsMin: null, use: "any", development: "all",
};

/** What a reader gets out of a sentence, before place names are looked up. */
export interface ParsedRequest {
  placeNames: string[];
  criteria: Criteria;
}

export type Verdict = "match" | "possible";
/** `built` = already used to a good part. `unknown` = built on, and the reserve cannot be judged. */
export type Development = "empty" | "underused" | "built" | "unknown";

export interface ZoneOption {
  code: string;
  name: string;
  use: string;
  floors: number | null;
  azMin: number | null;
  azMax: number | null;
  azHousingMax: number | null;
  bmzMax: number | null;
  uezMax: number | null;
  heightMax: number | null;
}

/** exact = zoning plan, confirmed = checked by the user, candidates = one of several, national = type only. */
export type ZoneCertainty = "exact" | "confirmed" | "candidates" | "national";

export interface ZoneInfo {
  certainty: ZoneCertainty;
  options: ZoneOption[];
  nationalName: string | null;
  /** Share of the plot in the zones that fit. */
  share: number;
  documentUrl: string | null;
}

export type Unverified = "az" | "floors" | "use";

export interface PlotResult {
  /** An unbuilt area of the federal dataset, in cantons that do not publish their plots. */
  isArea: boolean;
  id: string;
  bfs: number;
  municipality: string;
  canton: string;
  number: string;
  egrid: string | null;
  address: string | null;
  area: number;
  /** The part in zones that fit the request. */
  buildableArea: number;
  /** Streets, railways, water and forest on the plot. */
  coveredArea: number;
  usableWidth: number;
  center: [number, number];
  verdict: Verdict;
  unverified: Unverified[];
  zone: ZoneInfo;
  development: Development;
  buildings: number;
  plannedBuildings: number;
  footprint: number;
  floorArea: number | null;
  floorAreaSource: "register" | "estimate" | null;
  /** Floor area the zone allows on this plot, where the AZ is known. */
  allowedFloorArea: number | null;
  /** Ground the zone lets buildings cover, where it limits coverage (Überbauungsziffer). */
  allowedFootprint: number | null;
}
