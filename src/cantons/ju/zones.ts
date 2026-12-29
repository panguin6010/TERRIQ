import type { ExactZone, MunicipalityContext, ZoneRule, ZoneUse } from "../types";
import { fromPlan, NOTHING, type PackedZone } from "./plans";
import { rules } from "./rules";

/** One zone of the canton's plan. Written by scripts/pack-ju-vs.py. */
export interface PlanZone extends PackedZone {
  code: string;
  locality?: string;
  /** The plan's "IU / IBUS": it does not say which of the two. See `usesAz`. */
  min?: number;
  max?: number;
  /** Hauteur totale. */
  height?: number;
  /** The zone follows a plan spécial, not only the building code. */
  special?: boolean;
  /** Address of the building code or plan spécial that applies, and when that or the area itself last changed. */
  date?: string;
  url?: string;
}

const USES: Record<string, ZoneUse> = {
  "Zone d'habitation": "residential", "Zone de maisons de vacances": "residential", "Zone mixte": "mixed", "Zone centre": "centre",
  "Zone d'activités": "work", "Zone d'utilité publique": "public", "Zone de sport et de loisirs": "restricted", "Zone verte": "restricted",
  "Zone de camping": "restricted", "Zone de fermes": "other",
};

/** What 0.25, 0.4, 0.5, 0.7 and 0.8 became when they were rewritten as gross figures, a third higher. */
const GROSS = new Set([0.33, 0.53, 0.67, 0.93, 1.06, 1.07]);
const isGross = ({ min, max }: PlanZone) => GROSS.has(min!) || GROSS.has(max!);

/**
 * Codes before 2019 set an "indice d'utilisation" (IU), which is the AZ. Later ones set an "indice brut d'utilisation du
 * sol" (IBUS), which is not. All sixteen codes that we read follow this, and so do the figures in the plan.
 */
const usesAz = (zone: PlanZone) => zone.date !== undefined && zone.date < "2019" && !isGross(zone);

/** Localities with a building code of their own, inside a municipality whose main code we read. */
const OWN_CODE: Record<string, (code: string) => string | null> = {
  Rebeuvelier: (code) => `${code} (Rebeuvelier)`,
  Vellerat: (code) => (code === "H2" ? "Vellerat, zone d'habitation" : code.startsWith("Zone de l'ancien village") ? "Vellerat, zone de l'ancien village" : null),
  "La Chaux-des-Breuleux": () => null,
};

const number = (value: number) => value.toFixed(2);

function describe({ code, name }: PlanZone): string {
  const [, letter, sector] = /^[ACHMSU]([A-Z])([a-z]\d?)?$/.exec(code) ?? [];
  if (code === name || code.length > 6) return code;
  return letter ? `${name} ${letter}${sector ? `, secteur ${code}` : ""}` : name;
}

/** The building code decides, the plan fills its gaps. In a plan spécial it is the other way round. */
export function toRule(bfs: number, zone: PlanZone): ZoneRule {
  const use = USES[zone.name] ?? "restricted";
  const wanted = OWN_CODE[zone.locality ?? ""] ? OWN_CODE[zone.locality!]!(zone.code) : zone.code;
  const known = rules[bfs]?.zones.find((rule) => rule.code === wanted && rule.use === use);
  const az = usesAz(zone);
  const plan = { azMin: (az && zone.min) || null, azMax: (az && zone.max) || null, heightMax: zone.height ?? null };
  // A few areas were changed to a gross figure after the code that we read.
  const outdated = isGross(zone) && (known?.azMin || known?.azMax);
  if (known && !zone.special && !outdated) return { ...known, azMin: known.azMin ?? plan.azMin, azMax: known.azMax ?? plan.azMax, heightMax: known.heightMax ?? plan.heightMax };
  const index = az || (!zone.min && !zone.max) ? null
    : `${isGross(zone) ? "IBUS" : "IU/IBUS"} ${zone.min && zone.max ? `${number(zone.min)} à ${number(zone.max)}` : zone.min ? `min. ${number(zone.min)}` : `max. ${number(zone.max!)}`}`;
  const notes = [index, zone.special ? "selon plan spécial" : null].filter(Boolean).join(", ");
  return { ...NOTHING, ...plan, code: known?.code ?? zone.code, name: describe(zone) + (notes && ` (${notes})`), use };
}

export async function readJuraPlan({ bfs }: Pick<MunicipalityContext, "bfs">): Promise<ExactZone[]> {
  const { default: plan } = (await import(`./${bfs}-plan.json`)) as { default: PlanZone[] };
  return fromPlan(bfs, plan, (zone) => ({ ...toRule(bfs, zone), documentUrl: zone.url ?? rules[bfs]?.source.url ?? null }),
    (until) => `zone réservée jusqu'au ${until} : construction en principe bloquée`);
}
