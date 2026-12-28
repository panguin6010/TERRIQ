import { oerebLookup, type ReadZone } from "../shared/oereb";
import type { PlotRef, PlotZone, ZoneUse } from "../types";

export const SERVICE = "https://maps.fr.ch/RDPPF_ws/RdppfSVC.svc";

/** Every name ends with the canton's type in brackets, in both languages: "Kernzone 1 (ZV)", "Zone de ville 2 (ZV)". */
const USES: Record<string, ZoneUse> = {
  ZRFD: "residential", ZRMD: "residential", ZRHD: "residential", ZRS: "residential",
  ZM: "mixed", ZV: "centre", ZCP: "centre", ZACT: "work", ZIG: "public",
  ZL: "restricted", ZPSC: "restricted", ZPCE: "restricted",
  ZG: "other", ZTI: "other", ZTL: "other", ZTLNR: "other", ZVI: "other", AZE: "other",
};

/**
 * The type is part of the code, but not the code itself: one municipality can have three zones of type ZV.
 * ZAA (still to be approved) and AZAB (exceptions) say nothing about the use and stay unknown.
 */
export const readZone: ReadZone = ({ subTheme, text, documents }) => {
  const type = subTheme === "ch.FR.Affectationsprimaires" ? /\(([A-Z]+)\)$/.exec(text)?.[1] : undefined;
  const use = type && USES[type];
  if (!use) return null;
  const name = text.replace(/\s+\(/, " (");
  // Titles also spell it "Réglement". Without this the plan would be linked instead of the code.
  const documentUrl = documents.findLast(({ title, kind }) => kind === "provision" && /r[èée]glement/i.test(title))?.url;
  return { code: name, name, ...(documentUrl && { documentUrl }), use: type === "ZCP" && /^Zone de protection|^Schutzzone/.test(name) ? "restricted" : use };
};

/** The plan leaves out farmland, so a plot can be named after a strip along its border. Such a strip says nothing. */
const STRIP = 0.05;
export const withoutStrip = (zone: PlotZone | null): PlotZone | null => (zone && zone.share >= STRIP ? zone : null);

const lookup = oerebLookup(SERVICE, readZone, "fr");
export const lookupZone = async (plot: PlotRef) => withoutStrip(await lookup(plot));
