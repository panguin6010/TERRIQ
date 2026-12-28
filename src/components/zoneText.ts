import type { ZoneOption } from "@/search/types";
import { swissNumber } from "@/lib/letter";

export const squareMetres = (value: number) => `${swissNumber(value)} m²`;
export const ratio = (value: number) => value.toFixed(2).replace(/0$/, "");
const unique = (values: string[]) => [...new Set(values)];

/** "W3", or "W3, W4" when the exact zone is open. */
export function zoneNames(options: ZoneOption[]): string {
  return unique(options.map((option) => option.code || option.name)).join(", ");
}

/** The highest allowed AZ, or the span of highest values when several zones are possible. */
export function azText(options: ZoneOption[]): string | null {
  const values = options.flatMap((option) => (option.azMax === null ? [] : [option.azMax]));
  if (values.length === 0) return null;
  const [low, high] = [Math.min(...values), Math.max(...values)];
  return low === high ? ratio(high) : `${ratio(low)}–${ratio(high)}`;
}
