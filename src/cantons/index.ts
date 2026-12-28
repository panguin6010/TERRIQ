import ag from "./ag";
import ai from "./ai";
import ar from "./ar";
import be from "./be";
import bl from "./bl";
import bs from "./bs";
import fr from "./fr";
import ge from "./ge";
import gl from "./gl";
import gr from "./gr";
import ju from "./ju";
import lu from "./lu";
import ne from "./ne";
import nw from "./nw";
import ow from "./ow";
import sg from "./sg";
import sh from "./sh";
import so from "./so";
import sz from "./sz";
import tg from "./tg";
import ti from "./ti";
import ur from "./ur";
import vd from "./vd";
import vs from "./vs";
import zg from "./zg";
import zh from "./zh";
import type { CantonAdapter, CantonCode, MunicipalRules } from "./types";

/** All 26 cantons are listed once here, so work on one canton only touches that canton's folder. */
export const cantons: Record<CantonCode, CantonAdapter> = {
  AG: ag,
  AI: ai,
  AR: ar,
  BE: be,
  BL: bl,
  BS: bs,
  FR: fr,
  GE: ge,
  GL: gl,
  GR: gr,
  JU: ju,
  LU: lu,
  NE: ne,
  NW: nw,
  OW: ow,
  SG: sg,
  SH: sh,
  SO: so,
  SZ: sz,
  TG: tg,
  TI: ti,
  UR: ur,
  VD: vd,
  VS: vs,
  ZG: zg,
  ZH: zh,
};

export function isCantonCode(value: string): value is CantonCode {
  return value in cantons;
}

export function municipalRules(canton: string, bfs: number): MunicipalRules | null {
  return isCantonCode(canton) ? (cantons[canton].rules[bfs] ?? null) : null;
}
