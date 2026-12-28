import type { Queryable } from "@/db/client";
import { cantons, isCantonCode, municipalRules } from "@/cantons";
import type { MunicipalRules, PlotZone } from "@/cantons/types";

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
export async function lookUpZone(db: Queryable, plotId: string): Promise<boolean> {
  const [plot] = await db.query<{ canton: string; bfs: number; egrid: string | null; number: string; e: number; n: number }>(
    "select canton, bfs, egrid, number, st_x(center) e, st_y(center) n from plots where id = $1", [plotId],
  );
  if (!plot || !isCantonCode(plot.canton)) return false;
  const zone = await cantons[plot.canton].lookupZone?.(plot);
  if (!zone) return false;
  await db.query(
    `insert into looked_up_zones (plot_id, zone) values ($1, $2::jsonb)
     on conflict (plot_id) do update set zone = excluded.zone, looked_up_at = now()`,
    [plotId, JSON.stringify(withRules(zone, municipalRules(plot.canton, plot.bfs)))],
  );
  return true;
}
