import type { ExactZone, ZoneRule } from "../types";
import { codes } from "./codes";
import { zofingen } from "./4289-zofingen";

const other = (code: string, name: string, use: ZoneRule["use"]): ZoneRule => ({ code, name, use, floors: null, azMin: null, azMax: null });
/** Zones of the plans on which nothing can be built privately. */
const notForBuilding = [
  other("ÖBA", "Zone für öffentliche Bauten und Anlagen", "public"),
  other("ÖB", "Zone für öffentliche Bauten und Anlagen", "public"),
  other("ÖN", "Zone Öffentliche Nutzung", "public"),
  other("FR", "Zone Freiraum", "restricted"),
  other("G", "Grünzone", "restricted"),
  other("Gr", "Grünzone", "restricted"),
  other("GR", "Grünzone", "restricted"),
  other("GG", "Grabengartenzone", "restricted"),
  other("PG", "Pflanzgartenzone", "restricted"),
  other("US", "Uferschutzzone", "restricted"),
  other("BE", "Bestandeszone Hueb, Empert, Berg", "restricted"),
];

interface Plan {
  zones: ZoneRule[];
  /** Polygons (LV95) by zone. A key such as "WA4 2021" holds the part of WA4 that came with a later change or from another sheet. */
  read: () => Promise<{ default: unknown }>;
  /** The approved plan, and further sheets or later changes by the suffix of their key, in the canton's public register (oereblex.ag.ch). */
  documents: Record<string, number>;
}

/**
 * Zoning plans (Bauzonenpläne) that are only published as scans. The polygons were read from the colours and hatching on
 * 2026-12-29, after aligning each scan with the plot borders (typically within 1 m), and cut along those borders. Samples
 * were compared with the plans by eye. Where lines cover the colour, or colours are not clear, parts are missing on
 * purpose: the app then says that the zone has to be checked. When a plan changes, its polygons have to be read again.
 */
const plans: Record<number, Plan> = {
  // Three plans, approved on 2019-12-18. The stretch by the Suhre in Rohr that was sent back for rework is left out.
  4001: { zones: codes[4001]!.zones, read: () => import("./4001-aarau-plan.json"), documents: { " Nord": 7121, " Ost": 9267, " Süd": 7125 } },
  // Approved on 2024-05-01. The plots that the plan leaves to a later change (Steinachermatt/Lostorf) are left out.
  4003: { zones: codes[4003]!.zones, read: () => import("./4003-buchs-plan.json"), documents: { "": 10492 } },
  // Approved on 2022-03-02. The western edge of the work zone, where only part of the usual uses is allowed, is left out.
  4006: {
    zones: codes[4006]!.zones,
    read: () => import("./4006-graenichen-plan.json"), documents: { "": 8669, " Liebegg": 8670 },
  },
  // Approved on 2017-04-26. The overlays W2+, WA2+ and D+, where three storeys are possible under conditions, count as W2, WA2 and D.
  // WA2 and WA3 are W2 and W3 with hatching, and have to agree with the federal zone type.
  4008: { zones: codes[4008]!.zones, read: () => import("./4008-kuettigen-plan.json"), documents: { "": 7277 } },
  // Approved on 2001-05-09. The areas of the changes "Oberfeld/Muhenstrasse" (2008) and "Bürstenfabrik Walther" (2010) are left out.
  4010: { zones: codes[4010]!.zones, read: () => import("./4010-oberentfelden-plan.json"), documents: { "": 2188 } },
  // Approved on 2008-09-24. Plots whose zone changed later (2017 to 2024) or was not approved are left out.
  4012: {
    zones: [...codes[4012]!.zones, other("OE", "Zone für öffentliche Bauten und Anlagen", "public")],
    read: () => import("./4012-suhr-plan.json"), documents: { "": 2944 },
  },
  // Approved on 2015-12-22. WA3 is W3 with dense hatching. Plots 442 and 445, all of the Zentrumszone among them, were left out
  // of the approval and are left out here too.
  4013: { zones: codes[4013]!.zones, read: () => import("./4013-unterentfelden-plan.json"), documents: { "": 20 } },
  // Two plans, approved on 2016-03-30, and one for the former municipality of Turgi, approved on 2023-03-01.
  // Here every zone had to agree with the federal zone type.
  4021: {
    zones: [
      ...codes[4021]!.zones, other("SZ (Turgi)", "Spezialzone Spinnerei (Turgi)", "mixed"), other("OE", "Zone für öffentliche Bauten und Anlagen", "public"),
      other("PA", "Parkzone", "restricted"), other("PZ", "Parkzone", "restricted"), other("FR", "Freihaltezone", "restricted"), other("FH", "Freihaltezone", "restricted"),
    ],
    read: () => import("./4021-baden-plan.json"), documents: { " Nord": 5053, " Süd": 5055, " Turgi": 9720 },
  },
  // Approved on 2022-04-06. The W3 along the main road with a special rule (§ 7 of the code) counts as W3.
  4024: {
    zones: [...codes[4024]!.zones, other("FG", "Familiengartenzone", "restricted")],
    read: () => import("./4024-birmenstorf-plan.json"), documents: { "": 8709 },
  },
  // Approved on 2018-02-28. Overlays inside W2, W2S and W3 that allow more storeys under conditions are not shown.
  4026: {
    zones: [...codes[4026]!.zones, other("PZ", "Parkzone", "restricted"), other("FH", "Freihaltezone", "restricted")],
    read: () => import("./4026-ennetbaden-plan.json"), documents: { "": 870 },
  },
  // Approved on 2016-08-17. WG2 and WG3 are W2 and W3 with hatching; every one agrees with the federal zone type. The small Spezialzone "Schönbühl" is left out.
  4027: {
    zones: [
      ...codes[4027]!.zones, other("GeS", "Gewerbezone Spezial II", "work"), other("GB", "Gartenbauzone", "restricted"),
    ],
    read: () => import("./4027-fislisbach-plan.json"), documents: { "": 876 },
  },
  // Approved on 2022-04-06. W3 and WG3 are two shades of red, told apart by their mean colour; every one agrees with the federal zone type.
  4029: {
    zones: [...codes[4029]!.zones, other("Fg", "Familiengartenzone", "restricted")],
    read: () => import("./4029-gebenstorf-plan.json"), documents: { "": 8713 },
  },
  // Approved on 2018-03-14. The sawmill area of the change of 2020-01-22 is left out; the changes of 2023 only move narrow strips at the bypass and a lane.
  4033: {
    zones: [
      ...codes[4033]!.zones, other("SPB", "Spezialzone Bestand", "restricted"), other("GB", "Zone für Gärtnerei- und Gartenbaubetriebe", "restricted"),
    ],
    read: () => import("./4033-mellingen-plan.json"), documents: { "": 861 },
  },
  // Approved on 2018-06-06. The change of 2018-10-17 only adds places for taller buildings.
  4034: {
    zones: [...codes[4034]!.zones, other("Spezialzone Überdeckung A1", "Spezialzone Überdeckung A1", "other")],
    read: () => import("./4034-neuenhof-plan.json"), documents: { "": 848 },
  },
  // Approved on 2022-08-10. The extra plan for the village centre (document 8998) limits storeys in parts of the Kernzone; it is not shown.
  4035: { zones: codes[4035]!.zones, read: () => import("./4035-niederrohrdorf-plan.json"), documents: { "": 8995 } },
  // Approved on 2020-02-12. WA2 and WA3 are W2 and W3 with hatching; the Kernzone is the hatched village part in the north.
  4037: {
    zones: [...codes[4037]!.zones, other("FG", "Familiengartenzone", "restricted")],
    read: () => import("./4037-oberrohrdorf-plan.json"), documents: { "": 7139 },
  },
  // Approved on 2014-03-19. The dwelling zone with limited height near the eastern forest edge is left out, and so is the change of 2019-12-11 at Hombergsteig 10.
  4038: {
    zones: [
      ...codes[4038]!.zones, other("SF", "Zone für Sport und Freizeit", "public"), other("Gärtnerei", "Spezialzone Gärtnerei", "restricted"),
    ],
    read: () => import("./4038-obersiggenthal-plan.json"), documents: { "": 8612 },
  },
  // Approved on 2005-01-26, with the changes up to 2022 that gave the centre WG4, Kreuzäcker WGK and A1K, and the furniture store's
  // sites A3 and A4. The plots of the change "Härdli" (2012) and those along the stream at Kreuzäcker are left out.
  4040: {
    zones: [
      ...codes[4040]!.zones, other("WGK", "Wohn- und Gewerbezone Kreuzäcker", "mixed"), other("OE", "Zone für öffentliche Bauten und Anlagen", "public"),
      other("WP", "Weinrebenparkzone", "restricted"), other("RH", "Reithofzone", "restricted"),
    ],
    read: () => import("./4040-spreitenbach-plan.json"), documents: { "": 258, " 2004": 262, " 2008": 264, " 2009": 265 },
  },
  // Approved on 2019-03-06. WS2 is W2 with thin dashes, so plots near it where the dashes are unclear are left out.
  4044: {
    zones: [
      ...codes[4044]!.zones, other("ÖBA Sportplatz", "Zone für öffentliche Bauten und Anlagen Sportplatz", "public"),
      other("P", "Parkierungszone", "other"), other("KS", "Spezialzone Kieswerk", "other"),
    ],
    read: () => import("./4044-untersiggenthal-plan.json"), documents: { "": 3403 },
  },
  // Approved on 2026-10-28. The Klosterhalbinsel, the insets and plots on the border of two sub-areas are left out.
  4045: { zones: codes[4045]!.zones, read: () => import("./4045-wettingen-plan.json"), documents: { "": 13392 } },
  // Approved on 2016-11-30. The special rules inside A I and A II (shopping centre, wholesale, transformer station) are not shown.
  4047: {
    zones: [...codes[4047]!.zones, other("BM", "Betriebszone Mühle", "mixed")],
    read: () => import("./4047-wuerenlingen-plan.json"), documents: { "": 23 },
  },
  // Approved on 2002-03-05. The areas the canton did not approve and those changed later are left out.
  4048: {
    zones: [
      ...codes[4048]!.zones,
      other("GUZ", "Gewässer- und Uferzone", "restricted"),
      other("SPGG", "Spezialzone Gärtnerei", "restricted"),
    ],
    read: () => import("./4048-wuerenlos-plan.json"), documents: { "": 4192 },
  },
  // Approved on 2015-11-04.
  4062: { zones: codes[4062]!.zones, read: () => import("./4062-berikon-plan.json"), documents: { "": 2633 } },
  // Approved on 2025-12-17, one plan each for Bremgarten and Hermetschwil-Staffeln.
  4063: {
    zones: [
      ...codes[4063]!.zones, other("OE", "Zone für öffentliche Bauten und Anlagen", "public"), other("Gartenzone", "Gartenzone G1 / G2", "restricted"),
      other("WP1", "Waffenplatzzone", "public"), other("AL", "Allmendzone", "restricted"),
    ],
    read: () => import("./4063-bremgarten-plan.json"), documents: { "": 12968, " Hermetschwil": 12969 },
  },
  // Approved on 2026-10-21. The zones Areal Bahnhof and Zentrum Mutschellen (hatching only) are left out; the Erhaltungs- und Erneuerungszone over M3 and M5 counts as M3 and M5.
  4075: {
    zones: [...codes[4075]!.zones, other("SE", "Spezialzone Erlenmatt", "restricted"), other("SB", "Spezialzone Burkertsmatt", "restricted")],
    read: () => import("./4075-rudolfstetten-plan.json"), documents: { "": 13361 },
  },
  // Approved on 2022-09-28 in two plans; the change of 2026-05-13 settles the three plots that the assembly had sent back.
  // Work zone and public land under dense hatching is left out.
  4080: {
    zones: [
      ...codes[4080]!.zones, other("S", "Schlosszone", "restricted"), other("U", "Uferschutzzone", "restricted"),
    ],
    read: () => import("./4080-villmergen-plan.json"), documents: { "": 9122, " Ballygebiet": 9121, " 2026": 13133 },
  },
  // Approved on 2014-02-26. Parts of D, W1 and G with a special rule in the code count as D, W1 and G.
  4081: { zones: codes[4081]!.zones, read: () => import("./4081-widen-plan.json"), documents: { "": 4229 } },
  // Approved on 2014-03-26. The area of the change "Seewadel" (2026) is left out.
  4082: {
    zones: [...codes[4082]!.zones, other("Spezialzone Bahnhof Süd", "Spezialzone Bahnhof Süd", "mixed")],
    read: () => import("./4082-wohlen-plan.json"), documents: { "": 8081 },
  },
  // Approved on 2014-02-26.
  4083: { zones: codes[4083]!.zones, read: () => import("./4083-zufikon-plan.json"), documents: { "": 5500 } },
  // Approved on 2025-01-22. The hatched parts of A I and A II have special rules, which are not shown.
  4092: {
    zones: [...codes[4092]!.zones, other("SpP", "Spezialzone Pestalozzipark", "restricted"), other("SpN", "Spezialzone Neuhof", "other")],
    read: () => import("./4092-birr-plan.json"), documents: { "": 10938 },
  },
  // Approved on 2021-03-24. The areas that were sent back or under appeal, which got their zones later or keep the old ones,
  // are left out. Where "W2-N" is drawn, the town may allow three storeys and an AZ of 0.6 on conditions (§ 6).
  4095: {
    zones: [
      ...codes[4095]!.zones, { ...other("W2-N", "Wohnzone 2 mit Nachverdichtung", "residential"), floors: 2, azMax: 0.5 },
      other("ZC", "Zone Campus", "mixed"), other("WP", "Zone Waffenplatz", "public"),
    ],
    read: () => import("./4095-brugg-plan.json"), documents: { "": 8465 },
  },
  // Approved on 2019-12-18. The plots that were sent back (1288, 2014, 2552) are left out. The areas "W2-N" are Wohnzone 2; there up
  // to three storeys and a ratio of 0.6 can be allowed under conditions (§ 6 of the code).
  4123: {
    zones: [
      ...codes[4123]!.zones, other("ZC", "Zone Campus", "mixed"), other("ZSp", "Zone alte Spinnerei", "mixed"), other("ZKu", "Zone Kunzareal", "mixed"),
      other("ZR", "Zone Reisezentrum", "other"), other("ZK", "Zone Königsfelden", "restricted"), other("FZ", "Freihaltezone", "restricted"), other("FGZ", "Familiengartenzone", "restricted"),
    ],
    read: () => import("./4123-windisch-plan.json"), documents: { "": 6633, " Nachverdichtung": 6633 },
  },
  // Approved on 2023-01-18.
  4134: {
    zones: [...codes[4134]!.zones, other("BZ", "Beschränkte Bauzone", "restricted")],
    read: () => import("./4134-duerrenaesch-plan.json"), documents: { "": 9334 },
  },
  // Approved on 2017-09-06, with the change of 2025-09-24 that turned three areas into public land. The former municipality of Burg is left out.
  4139: {
    zones: [...codes[4139]!.zones, other("N", "Naturschutzzone", "restricted")],
    read: () => import("./4139-menziken-plan.json"), documents: { "": 31, " 2025": 12885 },
  },
  // Approved on 2016-10-26. The changes of 2019 took land out of the building zone, or add it on conditions: that land is left out.
  4141: {
    zones: [...codes[4141]!.zones, other("OE", "Zone für öffentliche Bauten und Anlagen", "public"), other("Bürgerheim", "Spezialzone Bürgerheim", "other")],
    read: () => import("./4141-reinach-plan.json"), documents: { "": 945 },
  },
  // Approved on 2019-05-22. Left out: the area of the separate change "WSP" next to the station with the Zentrumserweiterungszone, and a
  // few plots by the Suhre where the protection of the ensemble covers the colour. The change "Hegmatte" of 2025 only concerns farmland.
  4144: { zones: codes[4144]!.zones, read: () => import("./4144-schoeftland-plan.json"), documents: { "": 7178 } },
  // Approved on 2020-03-04.
  4146: { zones: codes[4146]!.zones, read: () => import("./4146-unterkulm-plan.json"), documents: { "": 7186 } },
  // Approved on 2011-03-09. The areas changed on 2025-12-10 are left out. Aa (vertical hatching) counts as A.
  4163: {
    zones: [...codes[4163]!.zones, other("GZ", "Grünzone", "restricted")],
    read: () => import("./4163-frick-plan.json"), documents: { "": 1278 },
  },
  // Approved on 2011-04-06. Plot 630, changed on 2014-09-03, is left out.
  4200: {
    zones: codes[4200]!.zones,
    read: () => import("./4200-hunzenschwil-plan.json"), documents: { "": 2270 },
  },
  // Approved on 2026-09-16. The Mülimärt area, where the plan leaves the old zone in force, is left out.
  4201: {
    zones: [...codes[4201]!.zones, { ...other("R4-", "Ringzone 4G-", "centre"), floors: 3 }],
    read: () => import("./4201-lenzburg-plan.json"), documents: { "": 13022 },
  },
  // Approved on 2017-05-10. The plots of the two later changes (Böserai, 1482 and 1483) are left out; the change of 2026 only concerns
  // the sewage plant.
  4203: { zones: codes[4203]!.zones, read: () => import("./4203-moeriken-wildegg-plan.json"), documents: { "": 3027 } },
  // Approved on 2021-06-02.
  4206: {
    zones: [
      ...codes[4206]!.zones, other("I", "Industriezone", "work"), other("SK", "Spezialzone Kies- und Betonaufbereitung", "other"), other("FH", "Freihaltezone", "restricted"),
    ],
    read: () => import("./4206-rupperswil-plan.json"), documents: { "": 8437 },
  },
  // Approved on 2013-05-15.
  4208: {
    zones: [...codes[4208]!.zones, other("SB", "Spezialzone Brestenberg", "restricted"), other("SM", "Spezialzone Musterplatz", "restricted")],
    read: () => import("./4208-seengen-plan.json"), documents: { "": 4753 },
  },
  // Approved on 2020-01-07. The plots around the new Ziertalstrasse, partly moved to WG on approval, are left out.
  4209: {
    zones: codes[4209]!.zones,
    read: () => import("./4209-seon-plan.json"), documents: { "": 7790 },
  },
  // Approved on 2013-07-03. The Zelgli area changed on 2014-05-07 is left out; the overlay LenzoPark of 2024-07-03 on part of G is not shown.
  4210: {
    zones: codes[4210]!.zones,
    read: () => import("./4210-staufen-plan.json"), documents: { "": 4757 },
  },
  // Approved on 2023-06-07. Benzenschwil is an inset of the same plan. The two plots zoned only under a condition (§ 12 of the code) are left out.
  4234: { zones: codes[4234]!.zones, read: () => import("./4234-merenschwand-plan.json"), documents: { "": 9929, " Benzenschwil": 9929 } },
  // Approved on 2019-02-27. The Brühl area (KB), parts of which the assembly sent back, is left out.
  4236: {
    zones: [
      ...codes[4236]!.zones, other("OE", "Zone für öffentliche Bauten und Anlagen", "public"), other("Spezialzone Im Roos", "Spezialzone Im Roos", "other"),
    ],
    read: () => import("./4236-muri-plan.json"), documents: { "": 6612 },
  },
  // Approved on 2025-11-19. The strip between the railway and Landstrasse, which was not approved and keeps its zones of 2003, is left out.
  // AR also holds the parts where the plan protects dwellings nearby and allows less noise.
  4252: {
    zones: [...codes[4252]!.zones, other("FN", "Zone für Freizeitnutzung", "restricted")],
    read: () => import("./4252-kaiseraugst-plan.json"), documents: { "": 12948 },
  },
  // Approved on 2017-06-14. The areas sent back for revision are left out.
  4253: {
    zones: [...codes[4253]!.zones, other("SPZ", "Spezialzone Im Stigler", "restricted")],
    read: () => import("./4253-magden-plan.json"), documents: { "": 883 },
  },
  // Approved on 2011-02-23, with the changes "Leigrube" (W1), "Riburg" (W3) and "Zentrum" (Z). The Bata Park is left out, as are
  // the sports ground whose zone changed in 2015 and plots where the colours of the core zones could not be told apart.
  4254: {
    zones: [...codes[4254]!.zones, other("SZ", "Sportzone", "public"), other("NZ", "Naturschutzzone Siedlung", "restricted")],
    read: () => import("./4254-moehlin-plan.json"), documents: { "": 270, " Leigrube": 273, " Riburg": 275, " 2015": 281 },
  },
  // Three plans, approved on 2004-04-28. The area of the change "Habich-Dietschy-Strasse" (2009) is left out. The change of
  // 2025-10-22 turned the Feldschlösschen site from A II into A IIa, with heights of 17 to 30 m.
  4258: {
    zones: [...codes[4258]!.zones, other("A IIa", "Arbeitszone IIa: Feldschlösschen", "work"), other("Stadtgraben", "Zone Stadtgraben", "restricted")],
    read: () => import("./4258-rheinfelden-plan.json"), documents: { " West": 2980, " Mitte": 2976, " Ost": 2978 },
  },
  // Approved on 2015-06-24. The change of 2016-03-23 (Aarburg Nord) is read from its own plan, except the few plots at the northern end. Dwelling land under the special overlays Spiegelberg and Steinbille is left out.
  4271: {
    zones: [...codes[4271]!.zones, other("OE", "Zone für öffentliche Bauten und Anlagen", "public")],
    read: () => import("./4271-aarburg-plan.json"), documents: { "": 675, " 2016": 283 },
  },
  // Approved on 2011-06-29, with the change of 2018-06-06 that gave the plots at Risigasse WA3.
  4276: { zones: codes[4276]!.zones, read: () => import("./4276-koelliken-plan.json"), documents: { "": 3846, " 2018": 3851 } },
  // Approved on 2024-05-08. Plots touched by the changes "Deckel-Areal" (2024) and "erzo" (2026) are left out.
  4280: { zones: codes[4280]!.zones, read: () => import("./4280-oftringen-plan.json"), documents: { "": 10482 } },
  // Approved on 2024-05-01. The areas drawn on separate insets are left out.
  4282: { zones: codes[4282]!.zones, read: () => import("./4282-rothrist-plan.json"), documents: { "": 10486 } },
  // Approved on 2013-12-11. WA3 is W3 with hatching. The Spezialzone Rütiweg is left out, its colour is close to that of A1.
  4285: { zones: codes[4285]!.zones, read: () => import("./4285-strengelbach-plan.json"), documents: { "": 3425 } },
  // Approved on 2013-04-03. The change of 2021-04-07 turned an AR west of the station into WA4.
  // Here the federal zone type had to agree as well, because the plan is older than it.
  4289: { zones: zofingen.zones, read: () => import("./4289-zofingen-plan.json"), documents: { "": 4760, " 2021": 8261 } },
  // Approved on 2013-01-10. The Gewerbestrasse area changed on 2024-10-16 and the zones GJ and GW3 are left out.
  4304: {
    zones: codes[4304]!.zones,
    read: () => import("./4304-doettingen-plan.json"), documents: { "": 2176 },
  },
  // Approved on 2012-09-05. Plots 1155 and 1156, whose zone a court removed in 2013, and the Spezialzone Höngerrai are left out.
  // The plan has one colour for the three Arbeitszonen; they are told apart by their labels.
  // The special rules of the dotted area in E2 (§ 12 of the code) are not shown.
  4309: {
    zones: [
      ...codes[4309]!.zones, other("ZKS", "Zone Kloster Sion", "mixed"), other("LZ", "Lagerzone Chrüzacher", "other"), other("SC", "Spezialzone Chrüzacher", "other"),
      other("FS", "Zone für Freizeit und Sport", "restricted"),
    ],
    read: () => import("./4309-klingnau-plan.json"), documents: { "": 3506 },
  },
};

export async function readPlan(bfs: number): Promise<ExactZone[]> {
  const plan = plans[bfs];
  if (!plan) return [];
  const polygons = (await plan.read()).default as Record<string, number[][][][]>;
  // A town's own zones come first: G is a green zone in Rothrist, but commercial in Wohlen.
  const zones = [...plan.zones, ...notForBuilding.filter(({ code }) => !plan.zones.some((own) => own.code === code))];
  return zones.flatMap((zone) =>
    Object.entries(plan.documents).flatMap(([suffix, attachment]) =>
      (polygons[zone.code + suffix] ?? []).map((coordinates, i) => ({
        ...zone, sourceId: `${bfs} ${zone.code}${suffix} ${i}`, geometry: { type: "Polygon" as const, coordinates },
        documentUrl: `https://oereblex.ag.ch/api/attachments/${attachment}`, inForce: true,
      }))));
}
