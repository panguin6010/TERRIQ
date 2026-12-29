import { CANTON_CODES, type CantonCode } from "@/cantons/types";
import { municipalityList } from "./places";
import { NO_CRITERIA, type Criteria, type ParsedRequest } from "./types";

const AT_LEAST = String.raw`(?:min(?:\.|destens|imum|imal|d\.?)?|mind(?:\.|estens)?|ab|über|ueber|mehr als|wenigstens|at least|over|more than|from|>=?|≥|au moins|dès|almeno)`;
const AT_MOST = String.raw`(?:max(?:\.|imal|imum)?|bis(?: zu)?|höchstens|hoechstens|unter|weniger als|at most|up to|under|less than|below|<=?|≤)`;
const NUMBER = String.raw`(\d[\d'’.,\u00a0\u202f]*(?: \d{3}(?!\d))*)`;
const AREA_UNIT = String.raw`(m2|m²|qm|quadratmeter|square met(?:er|re)s?|sqm|aren?|a|hektaren?|hectares?|ha)(?![\p{L}\d])`;
const AZ_WORD = String.raw`(?:ausn(?:ü|ue|u)tzungsziffer|ausn(?:ü|ue|u)tzung|az|utili[sz]ation (?:ratio|factor|rate)|floor area ratio|far|ius|indice d'utilisation(?: du sol)?|indice di sfruttamento)`;

/** Reads Swiss and plain notation: 1'500 / 1.500 / 1,500 / 1 500 / 0.6 / 0,6. */
export function readNumber(raw: string): number {
  let text = raw.replace(/['’\s\u00a0\u202f]/g, "").replace(/[.,]+$/, "");
  if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(text)) text = text.replace(/[.,]/g, "");
  return Number.parseFloat(text.replace(",", "."));
}

function squareMetres(value: string, unit: string): number {
  const factor = /^h/i.test(unit) ? 10_000 : /^a/i.test(unit) ? 100 : 1;
  return Math.round(readNumber(value) * factor);
}

const CANTON_NAMES: Record<CantonCode, string> = {
  AG: "aargau|argovie", AI: "appenzell innerrhoden", AR: "appenzell ausserrhoden", BE: "bern|berne", BL: "basel-?land(?:schaft)?|baselland",
  BS: "basel-?stadt", FR: "freiburg|fribourg", GE: "genf|geneva|genève", GL: "glarus", GR: "graubünden|graubuenden|grisons|grigioni",
  JU: "jura", LU: "luzern|lucerne", NE: "neuenburg|neuchâtel|neuchatel", NW: "nidwalden", OW: "obwalden", SG: "st\\.? ?gallen|sankt gallen",
  SH: "schaffhausen", SO: "solothurn|soleure", SZ: "schwyz", TG: "thurgau|thurgovie", TI: "tessin|ticino", UR: "uri", VD: "waadt|vaud",
  VS: "wallis|valais", ZG: "zug|zoug", ZH: "zürich|zuerich|zurich",
};
/** Names that are only ever a canton. "Bern" or "Zug" alone mean the city. */
const ONLY_CANTON = new Set<CantonCode>(["AG", "AI", "AR", "BL", "BS", "GR", "JU", "NW", "OW", "TG", "TI", "UR", "VD", "VS"]);

export function cantonFromName(name: string): CantonCode | null {
  const text = name.trim().toLowerCase();
  const prefixed = /^(?:kanton|kt\.?|canton(?: of| de| du)?|cantone)\s+/.exec(text);
  const bare = prefixed ? text.slice(prefixed[0].length) : text.replace(/\s+canton$/, "");
  for (const code of CANTON_CODES) {
    if (prefixed && bare === code.toLowerCase()) return code;
    if (new RegExp(`^(?:${CANTON_NAMES[code]})$`).test(bare) && (prefixed || bare !== text || ONLY_CANTON.has(code))) return code;
  }
  return null;
}

// Words that end a place name in running text.
const STOP = String.raw`(?=\s*(?:[,;:!?\n]|\.(?:\s|$)|$|\d|[<>≥≤]|\b(?:mit|with|avec|con|und mind|and at least|min|mind|mindestens|minimum|ab|von|zwischen|between|from|over|über|max|maximal|bis|unter|under|zone|wohnzone|az|ausnützungsziffer|ausnuetzungsziffer|für|for|at|die|das|der|that|which|where|wo|leer|unbebaut|empty|having|grösser|groesser|larger|bigger|w\d|w[ag]\d)\b))`;

function readPlaces(text: string): string[] {
  const names: string[] = [];
  const pattern = new RegExp(
    String.raw`(?:^|[\s,;])(?:in der nähe von|in der gemeinde|gemeinde|in der stadt|in the canton of|im kanton|in kanton|kanton|kt\.|in canton|canton(?: of)?|in|im|à|a|near|bei)\s+(?:der\s+|the\s+)?(\p{L}[\p{L}.'’()\- ]*?(?:\s*(?:,|/|&|\bund\b|\boder\b|\band\b|\bor\b)\s*\p{Lu}[\p{Ll}][\p{L}.'’()\- ]*?)*)${STOP}`,
    "giu",
  );
  for (const match of text.matchAll(pattern)) {
    const canton = /kanton|kt\.|canton/i.test(match[0]);
    for (const part of match[1]!.split(/\s*(?:,|\/|&|\s(?:und|oder|and|or|(?:im|in|in the)(?=\s+(?:kanton|canton)))\s)\s*/i)) {
      const name = part.replace(/^(?:in|im)\s+/i, "").replace(/\s+/g, " ").trim();
      if (name.length < 2 || /^(?:zone|wohnzone|der|die|das|einer?|the|schweiz|switzerland|an?)\b/i.test(name)) continue;
      names.push(canton && !/^(?:kanton|canton|kt)/i.test(name) ? `Kanton ${name}` : name);
    }
  }
  return [...new Set(names)];
}

/** Understands the usual ways to ask for land in German and English, without any outside service. */
export function parseRequest(input: string): ParsedRequest {
  const criteria: Criteria = { ...NO_CRITERIA };
  let text = ` ${input.normalize("NFC")} `
    // The dot in "St. Gallen" does not end a sentence, and "à bâtir" is not a place.
    .replace(/(?<!\p{L})(ste?)\.\s*(?=\p{L})/giu, "$1 ")
    .replace(/(?<!\p{L})(?:à (?:bâtir|batir|construire|vendre)|a (?:costruire)|constructibles?)(?!\p{L})/giu, " ");
  const take = (pattern: string, read: (match: RegExpExecArray) => void) => {
    const match = new RegExp(pattern, "iu").exec(text);
    if (!match) return false;
    read(match);
    // A comma keeps the neighbouring words apart once the figure is gone.
    text = text.slice(0, match.index) + " , " + text.slice(match.index + match[0].length);
    return true;
  };

  const ratio = (raw: string) => {
    const value = readNumber(raw);
    return value > 10 ? value / 100 : value;
  };
  // The Ausnützungsziffer goes first, so that its number is never read as an area.
  if (!take(String.raw`(?<!\p{L})${AZ_WORD}(?!\p{L})\s*(?:von|of|:|=|de|di)?\s*(?:${AT_LEAST})?\s*(?:von|of)?\s*${NUMBER}\s*(?:%|prozent)?`, (m) => { criteria.azMin = ratio(m[1]!); }))
    take(String.raw`(?:${AT_LEAST})?\s*${NUMBER}\s*(?:%|prozent)?\s*(?<!\p{L})${AZ_WORD}(?!\p{L})`, (m) => { criteria.azMin = ratio(m[1]!); });

  const range = String.raw`(?:zwischen|between|von|from)?\s*${NUMBER}\s*(?:${AREA_UNIT})?\s*(?:und|and|bis|to|-|–)\s*${NUMBER}\s*${AREA_UNIT}`;
  if (!take(range, (m) => {
    criteria.areaMin = squareMetres(m[1]!, m[2] ?? m[4]!);
    criteria.areaMax = squareMetres(m[3]!, m[4]!);
  })) {
    take(String.raw`(?<!\p{L})${AT_MOST}\s*${NUMBER}\s*${AREA_UNIT}`, (m) => { criteria.areaMax = squareMetres(m[1]!, m[2]!); });
    take(String.raw`(?:(?<!\p{L})${AT_LEAST}\s*)?${NUMBER}\s*\+?\s*${AREA_UNIT}`, (m) => { criteria.areaMin = squareMetres(m[1]!, m[2]!); });
  }

  // W3, WA3, WG3, W3/50, Wohnzone 3, dreigeschossig, 3 storeys
  const zone = String.raw`(?:(?<!\p{L})${AT_LEAST}\s*)?(?:(?:zone|wohnzone|bauzone|residential zone)\s*)?(?<!\p{L})(?:W[AGM]{0,2}|wohnzone|zone)\s?-?([1-9])(?:\/\d+)?(?!\d)`;
  const words: Record<string, number> = { ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  if (take(zone, (m) => { criteria.floorsMin = Number(m[1]); })) criteria.use = "housing";
  else take(String.raw`(?:(?<!\p{L})${AT_LEAST}\s*)?(\d|${Object.keys(words).join("|")})[\s-]*(?:voll)?(?:geschossig\p{L}*|geschosse?n?|stöckig\p{L}*|stockwerke?n?|store?ys?|floors?)`, (m) => {
    criteria.floorsMin = words[m[1]!.toLowerCase()] ?? Number(m[1]);
  });

  if (/wohn(?:zone|en|raum|ung|bau|haus|häuser)|residential|housing|mehrfamilien|apartment/iu.test(input)) criteria.use = "housing";
  else if (/gewerbe|industrie|arbeitszone|büro|commercial|industrial|office/iu.test(input)) criteria.use = "work";

  if (/\b(?:leere?s?r?|unbebaut\p{L}*|unüberbaut\p{L}*|grüne wiese|empty|vacant|undeveloped|unbuilt)(?!\p{L})/iu.test(input)) criteria.development = "empty";
  else if (/unternutzt|verdichtung|ausnützungsreserve|nutzungsreserve|abriss|ersatzneubau|underused|redevelop|tear.?down/iu.test(input)) criteria.development = "underused";

  let placeNames = municipalityList(text) ?? readPlaces(text);
  if (placeNames.length === 0) {
    // "Zofingen, 1500 m2": a short request that simply starts with the place.
    const first = /^\s*(\p{Lu}[\p{L}.'’\- ]{1,40}?)\s*(?:,|$)/u.exec(text.trim())?.[1];
    if (first && !/bauland|grundstück|parzelle|land|plot|zone|such|find|zeig|show|ich|i\b/iu.test(first)) placeNames = [first];
  }
  return { placeNames, criteria };
}
