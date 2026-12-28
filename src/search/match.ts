import type { Criteria, Development, Unverified, Verdict, ZoneInfo, ZoneOption } from "./types";

/** Below this diameter no normal building fits. Roads, paths and river banks end up here. */
export const MIN_USABLE_WIDTH = 12;
/**
 * Streets widen at junctions, so width alone does not catch them. The widest circle fills a good part
 * of a building plot, but almost nothing of a street.
 */
export function looksLikeStreet(width: number, area: number): boolean {
  const filled = (Math.PI * width * width) / 4 / area;
  return width < MIN_USABLE_WIDTH || filled < 0.04 || (width < 20 && filled < 0.12);
}
/** Outlines below this size are sheds or drawing noise. */
export const EMPTY_FOOTPRINT = 25;
/** A built plot counts as underused when it uses less than half of what is possible. */
export const UNDERUSED_SHARE = 0.5;

const HOUSING = new Set(["residential", "mixed", "centre"]);
const WORK = new Set(["work", "mixed", "centre"]);

type Check = "pass" | "fail" | Unverified[];

function checkOption(option: ZoneOption, criteria: Criteria): Check {
  const unverified: Unverified[] = [];
  if (criteria.use === "housing" && !HOUSING.has(option.use)) return "fail";
  if (criteria.use === "work" && !WORK.has(option.use)) return "fail";
  // Without a stated purpose, land for schools, parks and the like is still not building land for sale.
  if (criteria.use === "any" && !HOUSING.has(option.use) && !WORK.has(option.use)) return "fail";
  if (criteria.floorsMin !== null) {
    if (option.floors === null) unverified.push("floors");
    else if (option.floors < criteria.floorsMin) return "fail";
  }
  if (criteria.azMin !== null) {
    if (option.azMax === null) unverified.push("az");
    else if (option.azMax + 1e-6 < criteria.azMin) return "fail";
  }
  return unverified.length ? unverified : "pass";
}

/**
 * match: every zone the plot can be in meets the request.
 * possible: at least one does, or a figure is missing. Null: none can.
 */
export function judgeZone(zone: ZoneInfo, criteria: Criteria): { verdict: Verdict; unverified: Unverified[]; options: ZoneOption[] } | null {
  const viable = zone.options
    .map((option) => ({ option, check: checkOption(option, criteria) }))
    .filter(({ check }) => check !== "fail");
  if (viable.length === 0) return null;
  const unverified = new Set(viable.flatMap(({ check }) => (Array.isArray(check) ? check : [])));
  if (viable.length < zone.options.length) {
    if (criteria.azMin !== null) unverified.add("az");
    if (criteria.floorsMin !== null) unverified.add("floors");
  }
  return {
    verdict: unverified.size ? "possible" : "match",
    unverified: [...unverified],
    options: viable.map(({ option }) => option),
  };
}

export function judgeDevelopment(
  plot: { buildings: number; footprint: number; buildableArea: number; floorArea: number | null },
  options: ZoneOption[],
  criteria: Criteria,
): { development: Development; allowedFloorArea: number | null; allowedFootprint: number | null } {
  // With several possible zones, the lowest limit is the safe one.
  const allowed = (limits: (number | null)[]) =>
    limits.length && limits.every((value) => value !== null) ? Math.round(Math.min(...(limits as number[])) * plot.buildableArea) : null;
  const allowedFloorArea = allowed(options.map((option) => option.azMax));
  const allowedFootprint = allowed(options.map((option) => option.uezMax));
  const judged = (development: Development) => ({ development, allowedFloorArea, allowedFootprint });
  if (plot.buildings === 0 && plot.footprint < EMPTY_FOOTPRINT) return judged("empty");
  // A coverage limit is compared with covered ground, never turned into a floor area. A register entry
  // without an outline on the map says nothing about the ground it covers.
  if (allowedFloorArea === null && allowedFootprint !== null)
    return judged(plot.footprint < EMPTY_FOOTPRINT ? "unknown" : plot.footprint < allowedFootprint * UNDERUSED_SHARE ? "underused" : "built");
  const target = allowedFloorArea ?? (criteria.azMin === null ? null : criteria.azMin * plot.buildableArea);
  if (target === null || plot.floorArea === null) return judged("unknown");
  return judged(plot.floorArea < target * UNDERUSED_SHARE ? "underused" : "built");
}
