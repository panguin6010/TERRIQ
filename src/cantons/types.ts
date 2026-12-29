import type { Geometry, MultiPolygon } from "geojson";

export const CANTON_CODES = [
  "AG", "AI", "AR", "BE", "BL", "BS", "FR", "GE", "GL", "GR", "JU", "LU", "NE",
  "NW", "OW", "SG", "SH", "SO", "SZ", "TG", "TI", "UR", "VD", "VS", "ZG", "ZH",
] as const;
export type CantonCode = (typeof CANTON_CODES)[number];

/** What may be built in a zone. Mirrors the national harmonised types, reduced to what the search needs. */
export type ZoneUse = "residential" | "mixed" | "centre" | "work" | "public" | "restricted" | "other";

/** The rules of one municipal zone. `null` always means "not known", never "no limit". */
export interface ZoneRule {
  /** The municipality's own abbreviation, e.g. "W3" or "WA4". */
  code: string;
  name: string;
  use: ZoneUse;
  /** Full storeys allowed. */
  floors: number | null;
  /** Ausnützungsziffer, as a ratio (0.6, not 60). */
  azMin: number | null;
  azMax: number | null;
  /** Cap on the residential part of the AZ, where the municipality sets one. */
  azHousingMax?: number | null;
  /** Baumassenziffer in m3 per m2, used instead of an AZ by some municipalities. */
  bmzMax?: number | null;
  /** Überbauungsziffer, the share of the plot that may be covered (0.3, not 30). Not comparable with an AZ. */
  uezMax?: number | null;
  /** Highest total height (Gesamthöhe) in metres, where the plan limits height instead of storeys. */
  heightMax?: number | null;
}

export interface MunicipalRules {
  bfs: number;
  name: string;
  /** Every building zone in the municipality's building code that has figures. */
  zones: ZoneRule[];
  source: { title: string; url: string; inForceSince: string; checkedOn: string };
}

/** One polygon of the legally binding zoning plan, in EPSG:2056 (LV95). */
export interface ExactZone extends ZoneRule {
  sourceId: string;
  geometry: Geometry;
  documentUrl: string | null;
  inForce: boolean;
}

export interface MunicipalityContext {
  bfs: number;
  name: string;
  /** [minE, minN, maxE, maxN] in LV95 metres. */
  bbox: [number, number, number, number];
}

/** Ground that nobody builds on: streets, railways, water and forest, as the cadastral survey draws them. */
export interface GroundCover {
  /** Railways, water and forest stay where they are. A street can be a drive of the plot itself. */
  fixed: boolean;
  /** EPSG:2056 (LV95). */
  geometry: MultiPolygon;
}

/** One plot of the cadastral survey. `id` starts with the canton's code. */
export interface CadastralPlot {
  id: string;
  egrid: string | null;
  number: string;
  /** EPSG:2056 (LV95). */
  geometry: MultiPolygon;
}

export interface PlotRef {
  egrid: string | null;
  number: string;
  bfs: number;
  /** Plot centre in LV95. */
  e: number;
  n: number;
}

/** The main zone of one plot, looked up on demand. */
export interface PlotZone extends ZoneRule {
  /** Share of the plot in this zone, from 0 to 1. */
  share: number;
  documentUrl: string | null;
}

/**
 * Everything the app knows about one canton. Each canton owns its own folder, so cantons can be
 * extended independently. A canton without `fetchExactZones` still works: it shows real plots with
 * the national zone type, and says that the exact zone is unknown.
 */
export interface CantonAdapter {
  code: CantonCode;
  /** The canton's own zoning plan, when it can be read by machine. */
  fetchExactZones?: (municipality: MunicipalityContext) => Promise<ExactZone[]>;
  /** The canton's own open plots, for cantons missing in the national download (see src/data/plots.ts). */
  fetchPlots?: (municipality: MunicipalityContext) => Promise<CadastralPlot[]>;
  /**
   * For cantons that only answer for one plot at a time (ÖREB extract as data). Called when a person
   * opens or checks a plot, never in bulk, and the answer is kept. Null when the plot has no building
   * zone in the extract. Figures left null are filled from `rules` where code or name agree.
   */
  lookupZone?: (plot: PlotRef) => Promise<PlotZone | null>;
  /** The plans were read by us from the municipalities' PDF plans, not delivered as data. The app then asks people to check. */
  zonesReadFromPlans?: true;
  /** Building rules read from municipal building codes, keyed by BFS number. */
  rules: Record<number, MunicipalRules>;
  /** Credit that the canton's terms ask for, e.g. "© Raumdatenpool Kanton Luzern". Shown with every result and plot. */
  attribution?: string;
  /** Official extract of all public restrictions on a plot (ÖREB, PDF). Takes `?EGRID=`. */
  restrictionsUrl: string;
  /** Official page on which a person can look up the owner of a plot. */
  owner: OwnerLookup;
}

/** What a person has to do before the canton shows an owner. `offline`: no public online lookup is known. */
export type OwnerCheck = "none" | "captcha" | "sms" | "account" | "unknown" | "offline";

export interface OwnerAnswer {
  owners: { name: string; address: string }[];
  /** Lookups that the canton still allows today, when it says so. */
  left: number | null;
}

/**
 * Owners are public for one plot at a time, and cantons must prevent serial lookups (Art. 27 GBV). So the app only acts
 * when a person clicks, counts the lookups of the day, and never answers a captcha or a code itself.
 */
export interface OwnerLookup {
  /** Without a server request. Opens as close to the plot as the canton's page allows. */
  url: (plot: PlotRef) => string;
  /** A closer page that takes one more question to find. Asked after the click. Null falls back to `url`. */
  findUrl?: (plot: PlotRef) => Promise<string | null>;
  /** Lookups per person and day. Only a figure that the canton publishes, otherwise null. */
  dailyLimit: number | null;
  check: OwnerCheck;
  /** For a canton with a form that needs no captcha: the person's own number and code, passed on from the app. */
  inApp?: {
    termsUrl: string;
    sendCode: (phone: string) => Promise<void>;
    ask: (plot: PlotRef, phone: string, code: string) => Promise<OwnerAnswer>;
  };
}
