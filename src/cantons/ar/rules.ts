import { byNumber, readZones, type RuleKind, type ZoneWords } from "../shared/rules";
import type { MunicipalRules } from "../types";

const WORDS: ZoneWords = {
  W: ["Wohnzone", "residential"], WE: ["Wohnzone", "residential"], WG: ["Wohn- und Gewerbezone", "mixed"], K: ["Kernzone", "centre"],
  GE: ["Gewerbezone", "work"], I: ["Industriezone", "work"],
};

/**
 * Figures read from the page images of each building code (Baureglement) on 2026-12-28. See readZones for the notation.
 *
 * - "a/b" is the AZ for housing and the AZ with the extra floor area for business. Extras that grow with each
 *   business storey (Herisau, Gais, Trogen) are left out.
 * - Some codes have a second, higher AZ for energy-saving houses. The one shown is for conventional houses.
 * - `date` is the one printed in the document for its latest change, mostly the canton's approval.
 */
const municipality = (bfs: number, name: string, document: number, date: string, kind: RuleKind, zones: string): MunicipalRules => ({
  bfs, name, zones: readZones(zones, kind, WORDS),
  source: { title: `Baureglement ${name}`, url: `https://oereblex.ar.ch/api/attachments/${document}`, inForceSince: date, checkedOn: "2026-12-28" },
});

export const rules = byNumber([
  municipality(3001, "Herisau", 2266, "1994-06-22", "az", "W1 1 .35, W2 2 .45, W3 3 .55, W4 4 .65, WG2 2 .5/.6, WG3 3 .6/.7, WG4 4 .7/.8, K3 3, K4 4, GE3 -, GE4 -, GE5 -, I4 -, I5 -"),
  // A third storey is allowed in WG with 30 % business or more.
  municipality(3002, "Hundwil", 918, "2009-11-10", "az", "W1 2 .4, W2 2 .5, WG 2 .55/.65, K 3, GE -"),
  // The code writes K3, the extracts K.
  municipality(3003, "Schönengrund", 260, "2017-05-23", "az", "W2 2 .5, WG2 2 .5/.6, K 3, GE -"),
  municipality(3004, "Schwellbrunn", 2477, "2024-10-15", "az", "W1 1 .45, W2 2 .5, W3 3 .7, WG2 2 .5/.6, WG3 3 .7/.8, K 3, GE -, I -"),
  municipality(3005, "Stein", 586, "2006-03-07", "az", "WE 2 .4, W2 2 .5, WG2 2 .5/.6, WG3 3 .6/.7, K 3, GE -"),
  municipality(3006, "Urnäsch", 80, "2010-06-15", "az", "W1 1 .45, W2 2 .55, W3 3 .65, WG2 2 .55/.65, WG3 3 .65/.75, K -, GE -, I -"),
  municipality(3007, "Waldstatt", 1720, "2010-06-15", "az", "W1 1 .5, W2 2 .6, W3 3 .7, WG2 2 .6/.65, WG3 3 .7/.8, K 3, GE -, I -"),
  municipality(3021, "Bühler", 1646, "2013-02-19", "az", "W2 2 .5, W3 3 .65, WG2 2 .5/.55, WG3 3 .65/.7, K2 2, K3 3, GE -, I -"),
  municipality(3022, "Gais", 919, "2010-11-23", "az", "W1 1 .4, W2 2 .5, W3 3 .6, WG2 2 .45, WG3 3 .55, K -, GE -"),
  municipality(3023, "Speicher", 1458, "2009-01-20", "az", "W35 2 .35, W45 2 .45, W60 3 .6, WG45 2 .45/.55, WG60 3 .6/.7, K 3, GE I -, GE II -"),
  municipality(3024, "Teufen", 587, "2012-06-17", "bmz", "W2a 2 1.5, W2b 2 1.7, W3 3 2, WG2 2 1.7, WG3 3 2, K2 2, K3 3, GE I -, GE II -"),
  // The document gives the day the municipality adopted it, no approval.
  municipality(3025, "Trogen", 588, "2009-03-31", "az", "W2a 2 .4, W2b 2 .5, W3 3 .6, WG2 2 .45, WG3 3 .55, K -, GE -"),
  municipality(3031, "Grub", 261, "2014-12-16", "az", "W1 1 .4, W2 2 .5, W3a 3 .6, W3b 3 .8, WG2 2 .5/.55, WG3 3 .6/.65, K 3, GE -"),
  municipality(3032, "Heiden", 222, "2016-12-20", "az", "W2a 2 .4, W2b 2 .5, W3 3 .6, WG2 2 .5/.6, WG3 3 .6/.7, K3 3, GE2 2, GE3 -"),
  municipality(3033, "Lutzenberg", 1459, "2009-04-07", "bmz", "W1.4 2 1.4, W1.8 2 1.8, WG2.0 2 2, WG2.4 3 2.4, K -, GE -"),
  municipality(3034, "Rehetobel", 589, "2009-04-07", "az", "W1 2 .5, W2 2 .6, W3 3 .7, WG2 2 .6/.65, WG3 3 .7/.75, K 3, GE I -, GE II -"),
  municipality(3035, "Reute", 837, "2009-06-16", "az", "W2 2 .6, WG2 2 .6/.7, WG3 3 .7/.8, GE I -"),
  municipality(3036, "Wald", 2142, "2008-05-06", "az", "W1 1 .4, W2 2 .5, WG2 2 .45/.6, WG3 3 .6/.7, K 3, GE I -, GE II -"),
  municipality(3037, "Walzenhausen", 1457, "2016-03-01", "az", "W1 1 .4, W2 2 .5, W3 3 .6, WG2 2 .5/.55, WG3 3 .6/.65, K2 2, K3 3, GE I -, GE II -"),
  municipality(3038, "Wolfhalden", 1250, "2006-12-05", "az", "W1 1 .4, W2 2 .5, W3 3 .6, WG2 2 .5/.55, WG3 3 .6/.65, K2 2, K3 3, GE I -, GE II -"),
]);
