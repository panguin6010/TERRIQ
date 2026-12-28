import type { MunicipalRules, ZoneRule } from "../types";
import { codeOf, inBauen, zoneUse } from "./zones";

/**
 * Figures from "Anhang 1" of each municipality's building code (Bau- und Zonenordnung), without bonuses.
 * Names follow the canton's zoning plan, which numbers zones by storeys even where the building code does not:
 * the only "Kernzone (K)" of Attinghausen is "Kernzone 3" in the plan.
 * Zones without figures are listed too, because their building code decides case by case.
 * Hotel and tourism zones are left out, as they are not offered as building land.
 */
const zone = (name: string, figures: Partial<ZoneRule> = {}): ZoneRule =>
  ({ code: codeOf(name), name, use: zoneUse(name), floors: null, azMin: null, azMax: null, ...figures });
/** A zone with storeys and Ausnützungsziffer (lowest, highest). */
const az = (name: string, floors: number | null, azMin: number | null = null, azMax: number | null = null) => zone(name, { floors, azMin, azMax });
/** A zone that limits the total height (Gesamthöhe) and not the storeys. */
const high = (name: string, heightMax: number, azMin: number | null = null, azMax: number | null = null) => zone(name, { heightMax, azMin, azMax });
const bauen = (rule: ZoneRule): ZoneRule => ({ ...rule, code: inBauen(rule.code), name: inBauen(rule.name) });

const WG = "Wohn- und Gewerbezone";

/** `since`: in force, or approved by the canton (marked "approved") where the document gives no other date. */
const municipality = (bfs: number, name: string, file: string, since: string, zones: ZoneRule[]): MunicipalRules => ({
  bfs, name, zones,
  source: {
    title: `Bau- und Zonenordnung ${name}, Anhang 1`,
    url: `https://documents.lisag.ch/PDF/Nutzungsplanung/${bfs}_BZO_${file}.pdf`,
    inForceSince: since,
    checkedOn: "2026-12-28",
  },
});

const all: MunicipalRules[] = [
  municipality(1201, "Altdorf", "Altdorf", "2014-11-01", [
    az("Wohnzone 2", 2, 0.2, 0.4), az("Wohnzone 3", 3, 0.5, 0.6), az("Wohnzone 4", 4, 0.6, 0.8),
    az("Wohnzone Eggberge", 2), zone("Wohnzone im Landschaftsgebiet"),
    az(`${WG} 2`, 2, 0.3, 0.4), az(`${WG} 3`, 3, 0.5, 0.6), az(`${WG} 4`, 4, 0.6, 0.8), az(`${WG} Eggberge`, 2),
    az("Bahnhofzone", 6, 0.6, 1.5),
    zone("Kernzone 1"), az("Kernzone 2", 2), az("Kernzone 3", 4), az("Kernzone 4", 3),
    zone("Gewerbezone", { bmzMax: 6 }), zone("Industriezone 1", { bmzMax: 8 }), zone("Industriezone 2", { bmzMax: 8 }),
  ]),
  // Approved. The latest change of the building code.
  municipality(1202, "Andermatt", "Andermatt", "2025-06-24", [
    az("Wohnzone 2a", 2, 0.25, 0.4), az("Wohnzone 2b", 2, 0.3, 0.45), az("Wohnzone 3", 3, 0.4, 0.65), az("Wohnzone 4", 4, 0.45, 0.85),
    az(`${WG} 2`, 2, 0.3, 0.45), az(`${WG} 3`, 3, 0.4, 0.65), high("Bahnhofzone", 19.5),
    az("Kernzone 1", 2), az("Kernzone 2", 4, 0.5, 0.85),
  ]),
  municipality(1203, "Attinghausen", "Attinghausen", "2023-04-01", [
    az("Wohnzone 2", 2, 0.4, 0.6), az(`${WG} 3`, 3, 0.5, 0.7), az("Kernzone 3", 3, 0.5, 0.7), zone("Gewerbezone"),
  ]),
  // The core zone has two or three storeys, depending on a detailed plan.
  municipality(1205, "Bürglen", "Buerglen", "2014-01-01", [
    az("Wohnzone 1", 1, 0.1), az("Wohnzone 2", 2, 0.35, 0.5), az("Wohnzone 3", 3, 0.45, 0.6), zone("Wohnzone im Landschaftsgebiet"),
    high(`${WG} 2`, 12, 0.35, 0.5), high(`${WG} 3`, 15, 0.45, 0.6), high(`${WG} 4`, 19, 0.55, 0.7),
    az("Kernzone 1", null, 0.35), az("Gewerbezone", null, 0.3), az("Industriezone", null, 0.3),
  ]),
  // Approved.
  municipality(1206, "Erstfeld", "Erstfeld", "2017-04-04", [
    az("Wohnzone 2", 2, 0.35, 0.45), az("Wohnzone 3", 3, 0.5, 0.65), az("Wohnzone Kolonie", 2, 0.35, 0.45), az(`${WG} 3`, 3, 0.6, 0.8),
    az("Kernzone A", 4), az("Kernzone B", 4), high("Gewerbezone", 15), high("Gewerbezone Gygen", 15), zone("Gewerbezone Ripshausen"),
    zone("Gewerbezone Tunnelportal"), zone("Industriezone"), zone("Industriezone Niederhofen"), zone("Industriezone Flugplatz"),
  ]),
  municipality(1207, "Flüelen", "Flueelen", "2020-01-01", [
    az("Wohnzone 2A", 2), az("Wohnzone 2B", 2), az("Wohnzone 3", 3), az(`${WG} 2`, 2), az(`${WG} 3`, 3),
    zone("Kernzone A"), zone("Kernzone B"), zone("Kernzone C"), zone("Kernzone D"), high("Gewerbezone", 15), high("Industriezone", 18),
  ]),
  // Approved. Kernzone 2 allows 0.8 for housing and 0.2 more for business.
  municipality(1208, "Göschenen", "Goeschenen", "2018-02-27", [
    az("Wohnzone 2", 2, 0.3, 0.4), az("Wohnzone 3", 3, 0.4, 0.5), az(`${WG} 3`, 3, 0.5, 0.7),
    az("Kernzone 1", 2), { ...az("Kernzone 2", 3, 0.6, 1), azHousingMax: 0.8 }, az("Gewerbezone", 3),
  ]),
  // Approved.
  municipality(1209, "Gurtnellen", "Gurtnellen", "2017-07-04", [
    az("Wohnzone 1", 1, 0.2, 0.2), az("Wohnzone 2", 2, 0.3, 0.4), az("Wohnzone 3", 3, 0.4, 0.6), az(`${WG} 2`, 2, 0.3, 0.4),
    az("Kernzone 1", 3), az("Kernzone 2", 2, 0.3, 0.4), az("Gewerbezone", 2, 0.4, 0.5), zone("Industriezone", { bmzMax: 8 }),
  ]),
  // Approved.
  municipality(1210, "Hospental", "Hospental", "2024-04-23", [
    az("Wohnzone 2", 2, 0.25, 0.4), az(`${WG} 2`, 2, 0.3, 0.5), az(`${WG} 4`, 4, 0.5), zone("Kernzone 1"), high("Gewerbezone", 13),
  ]),
  // Approved.
  municipality(1211, "Isenthal", "Isenthal", "2015-06-23", [
    az("Wohnzone 2", 2, 0.2, 0.5), az(`${WG} 2`, 2, 0.2, 0.5), az(`${WG} Gitschenen`, 1, 0.2, 0.5), az("Kernzone 2", 2, 0.2, 0.5), az("Gewerbezone", 2),
  ]),
  // Approved.
  municipality(1212, "Realp", "Realp", "2020-09-08", [
    az("Wohnzone 3", 3), az(`${WG} 3`, 3), az("Kernzone", 3), az("Gewerbezone", 3),
  ]),
  municipality(1213, "Schattdorf", "Schattdorf", "2015-04-06", [
    az("Wohnzone 1", 1, 0.25, 0.35), az("Wohnzone 2", 2, 0.3, 0.45), az("Wohnzone 3", 3, 0.6, 0.8), az(`${WG} 3`, 3, 0.6, 0.8),
    az("Kernzone 1", 3, 0.7, 0.9), zone("Gewerbezone"), zone("Gewerbezone Gartenbau"), zone("Industriezone"),
  ]),
  // The top storey of the Wohn- und Gewerbezone 2 has to be a roof storey. The figures for Bauen are from 1204_BZO_Bauen.pdf (2021-01-01).
  municipality(1214, "Seedorf", "Seedorf", "2018-01-10", [
    az("Wohnzone 2", 2, 0.35, 0.55), az("Wohnzone 3", 3, 0.45, 0.65), az(`${WG} 2`, 3, 0.45, 0.65), az("Kernzone Seedorf", 3, 0.55, 0.75),
    zone("Gewerbezone"), zone("Industriezone"),
    ...[
      az("Wohnzone 2", 2, 0.2, 0.4), az("Wohnzone 2a", 2), az(`${WG} 2`, 2, 0.3, 0.45),
      az("Kernzone Bauen", 2, 0.3), zone("Industriezone Bauen", { bmzMax: 6 }), zone("Gewerbesonderzone Harder"),
    ].map(bauen),
  ]),
  // Approved.
  municipality(1215, "Seelisberg", "Seelisberg", "2014-12-16", [
    az("Wohnzone 2a", 2, 0.2, 0.6), az("Wohnzone 2b", 2, 0.2, 0.4), az("Wohnzone 2c", 2, 0.2, 0.3), az(`${WG} 3`, 3, 0.3, 0.6),
    zone("Kernzone"), zone("Gewerbezone"),
  ]),
  // Approved.
  municipality(1216, "Silenen", "Silenen", "2023-01-31", [
    az("Wohnzone 2", 2, 0.3, 0.45), az("Wohnzone 3", 3, 0.4, 0.65), zone("Wohnzone 4"), az(`${WG} 2`, 2, 0.4, 0.6), az(`${WG} 3`, 3, 0.4, 0.6),
    az("Kernzone 1 Silenen Dörfli", 2), az("Kernzone 2 Silenen", 3), az("Kernzone 3 Amsteg", 3), az("Kernzone 4 Bristen", 2),
    zone("Gewerbezone 1"), zone("Gewerbezone 2"),
  ]),
  municipality(1217, "Sisikon", "Sisikon", "2020-04-14", [
    az("Wohnzone 2", 2, 0.2), az("Wohnzone Unterdorf", 2, 0.2), az(`${WG} 3`, 3, 0.2), az("Kernzone 1", 3, 0.2), high("Gewerbezone", 13, 0.1),
  ]),
  municipality(1218, "Spiringen", "Spiringen", "2024-06-01", [
    high("Wohnzone 2", 11), high("Wohnzone 3", 13.5), high("Wohnzone Dorf 1", 8.5), high("Wohnzone Dorf 2", 11),
    high(`${WG} 2`, 11), high(`${WG} 3`, 13.5), zone("Kernzone"), zone("Gewerbezone"),
  ]),
  // Approved.
  municipality(1219, "Unterschächen", "Unterschaechen", "2018-03-13", [
    high("Wohnzone 2", 11), high("Wohnzone 3", 13.5), high("Wohnzone Dorf 1", 8.5), high("Wohnzone Dorf 2", 11),
    high(`${WG} 2`, 11), high(`${WG} 3`, 13.5), zone("Kernzone"), zone("Gewerbezone"),
  ]),
  // Approved.
  municipality(1220, "Wassen", "Wassen", "2020-02-04", [
    az("Wohnzone 2", 2, 0.3, 0.4), az("Wohnzone 3", 3, 0.4, 0.5), az(`${WG} 3`, 3, 0.4, 0.6),
    az("Kernzone 1", 3), az("Kernzone 2", 3, 0.4, 0.6), az("Gewerbezone", 2, 0.4, 0.6),
  ]),
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
