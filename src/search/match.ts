import type { Criteria, Development, Unverified, Verdict, ZoneOption } from "./types";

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
/** More than this share under streets, railways, water or forest is no building plot. */
export const MAX_COVERED = 0.4;
/** Enclosed buildings covering more than this, compared with the ground around them, make that ground their yard. */
const SHARED_YARD = 0.15;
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
export function judgeZone(zoneOptions: ZoneOption[], criteria: Criteria): { verdict: Verdict; unverified: Unverified[]; options: ZoneOption[] } | null {
  const viable = zoneOptions
    .map((option) => ({ option, check: checkOption(option, criteria) }))
    .filter(({ check }) => check !== "fail");
  if (viable.length === 0) return null;
  const unverified = new Set(viable.flatMap(({ check }) => (Array.isArray(check) ? check : [])));
  if (viable.length < zoneOptions.length) {
    if (criteria.azMin !== null) unverified.add("az");
    if (criteria.floorsMin !== null) unverified.add("floors");
  }
  return {
    verdict: unverified.size ? "possible" : "match",
    unverified: [...unverified],
    options: viable.map(({ option }) => option),
  };
}

/** One zone on a plot, with the options it can be, and its area there in m2. */
export interface ZonePart { area: number; options: ZoneOption[] }

/** Without a wish for a size, a sliver of a fitting zone is still not a plot to build on. */
const SMALLEST_FIT = 200;

/**
 * A plot can lie in several zones. Only the ones that meet the request count for its size and floor area.
 * `usable`: the plot without railways, water and forest, which the wished size must leave.
 */
export function judgeParts(parts: ZonePart[], usable: number, criteria: Criteria): { verdict: Verdict; unverified: Unverified[]; fitting: ZonePart[]; area: number } | null {
  const need = criteria.areaMin ?? SMALLEST_FIT;
  const judged = parts.flatMap((part) => {
    const result = judgeZone(part.options, criteria);
    return result ? [{ ...result, area: part.area }] : [];
  }).sort((a, b) => b.area - a.area);
  const total = (list: ZonePart[]) => list.reduce((sum, part) => sum + part.area, 0);
  const sure = judged.filter(({ verdict }) => verdict === "match");
  // Half a metre of tolerance, because plots are measured to the centimetre and shown to the metre.
  const fits = (list: ZonePart[]) => list.length > 0 && Math.min(total(list), usable) + 0.5 >= need;
  const fitting = fits(sure) ? sure : fits(judged) ? judged : null;
  if (!fitting) return null;
  return {
    verdict: fitting === sure ? "match" : "possible", unverified: [...new Set(fitting.flatMap(({ unverified }) => unverified))],
    fitting: fitting.map(({ area, options }) => ({ area, options })), area: total(fitting),
  };
}

export function judgeDevelopment(
  plot: { buildings: number; footprint: number; floorArea: number | null; enclosedFootprint?: number; enclosedFloorArea?: number },
  parts: ZonePart[],
  criteria: Criteria,
): { development: Development; allowedFloorArea: number | null; allowedFootprint: number | null } {
  // With several possible zones, the lowest limit is the safe one.
  const allowed = (limit: (option: ZoneOption) => number | null) => {
    let sum = 0;
    for (const { area, options } of parts) {
      const limits = options.map(limit);
      if (limits.length === 0 || limits.some((value) => value === null)) return null;
      sum += Math.min(...(limits as number[])) * area;
    }
    return parts.length ? Math.round(sum) : null;
  };
  const allowedFloorArea = allowed((option) => option.azMax);
  const allowedFootprint = allowed((option) => option.uezMax);
  const judged = (development: Development) => ({ development, allowedFloorArea, allowedFootprint });
  const area = parts.reduce((sum, part) => sum + part.area, 0);
  const target = allowedFloorArea ?? (criteria.azMin === null ? null : criteria.azMin * area);
  const { enclosedFootprint = 0, enclosedFloorArea = 0 } = plot;
  // Buildings on small plots of their own inside this one: the yard around them has given its floor area to them.
  if (enclosedFootprint > area * SHARED_YARD || (target !== null && enclosedFloorArea >= target * UNDERUSED_SHARE)) return judged("built");
  if (plot.buildings === 0 && plot.footprint < EMPTY_FOOTPRINT) return judged("empty");
  // A coverage limit is compared with covered ground, never turned into a floor area. A register entry
  // without an outline on the map says nothing about the ground it covers.
  if (allowedFloorArea === null && allowedFootprint !== null)
    return judged(plot.footprint < EMPTY_FOOTPRINT ? "unknown" : plot.footprint < allowedFootprint * UNDERUSED_SHARE ? "underused" : "built");
  if (target === null || plot.floorArea === null) return judged("unknown");
  return judged(plot.floorArea + enclosedFloorArea < target * UNDERUSED_SHARE ? "underused" : "built");
}
