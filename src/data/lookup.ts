import type { Database } from "@/db/client";
import { cantons, isCantonCode, municipalRules } from "@/cantons";
import type { MunicipalRules, PlotRef, PlotZone } from "@/cantons/types";

const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

/** An extract names the zone but rarely its figures. Those come from the municipality's building code. */
export function withRules(zone: PlotZone, rules: MunicipalRules | null): PlotZone {
  const rule =
    rules?.zones.find((candidate) => plain(candidate.code) === plain(zone.code)) ??
    rules?.zones.find((candidate) => plain(candidate.name) === plain(zone.name));
  if (!rule) return zone;
  return {
    ...zone, code: rule.code, use: rule.use, floors: zone.floors ?? rule.floors, azMin: zone.azMin ?? rule.azMin, azMax: zone.azMax ?? rule.azMax,
    azHousingMax: zone.azHousingMax ?? rule.azHousingMax, bmzMax: zone.bmzMax ?? rule.bmzMax, uezMax: zone.uezMax ?? rule.uezMax,
    heightMax: zone.heightMax ?? rule.heightMax,
  };
}

/** Asks the canton for one plot's zone and keeps the answer. False when the canton cannot say. */
export async function lookUpZone(db: Database, plotId: string): Promise<boolean> {
  const found = await db.call<{ plot: PlotRef & { canton: string } } | null>("plot", { id: plotId });
  if (!found || !isCantonCode(found.plot.canton)) return false;
  const { canton, bfs, egrid, number, e, n } = found.plot;
  const zone = await cantons[canton].lookupZone?.({ bfs, egrid, number, e, n });
  if (!zone) return false;
  await db.call("save_zone", { id: plotId, zone: withRules(zone, municipalRules(canton, bfs)) });
  return true;
}
