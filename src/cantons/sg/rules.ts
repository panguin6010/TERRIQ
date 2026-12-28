import { byNumber, readZones, type RuleKind, type ZoneWords } from "../shared/rules";
import type { MunicipalRules } from "../types";

const WORDS: ZoneWords = {
  W: ["Wohnzone", "residential"], WE: ["Wohnzone", "residential"], WL: ["Wohnzone", "residential"], WZ: ["Wohnzone", "residential"],
  WEA: ["Wohnzone", "residential"], WT: ["Wohnzone Terrassen", "residential"],
  WG: ["Wohn-Gewerbezone", "mixed"], WGT: ["Wohn-Gewerbezone Terrassen", "mixed"], SPZ: ["Schwerpunktzone", "mixed"],
  K: ["Kernzone", "centre"], DK: ["Dorfkernzone", "centre"],
  GI: ["Gewerbe-Industriezone", "work"], I: ["Industriezone", "work"], IA: ["Industriezone", "work"], A: ["Arbeitszone", "work"],
};

/**
 * Figures read from the page images of each building code (Baureglement) on 2026-12-28, not from the text layer:
 * some codes have struck out their AZ, and the text layer still shows it. See readZones for the notation.
 *
 * - Codes are spelled as in the canton's plot extracts, which rename some: "W2-A" is W2a there, "D2" is DK2, and a
 *   core zone is "K" plus its storeys whatever the municipality calls it. Where that link is unclear, no figures.
 * - "a/b" is the AZ for housing and the AZ with the extra floor area for business. Extras that grow with each
 *   business storey or need a set share of business (without a figure in the main table) are left out.
 * - A few codes limit height in metres but no storeys (marked below). `floors` follows the zone's own number there.
 * - `date` is the one printed in the document for its latest change, mostly the canton's approval.
 */
const municipality = (bfs: number, name: string, document: number, date: string, kind: RuleKind, zones: string): MunicipalRules => ({
  bfs, name, zones: readZones(zones, kind, WORDS),
  source: { title: `Baureglement ${name}`, url: `https://oereblex.sg.ch/api/attachments/${document}`, inForceSince: date, checkedOn: "2026-12-28" },
});

/** Neighbours in the Rhine valley with one shared table. */
const RHINE = "W1 1 .4, WE 2 .4, W2a 2 .45, W2b 2 .5, W3 3 .65, W4 4 .8, WG2 2 .5/.65, WG3 3 .65/.75, WG3a 3 .15/.8, WG4 4 .8/.9, DK2 2, DK3 3, K3 3, K4 4";

export const rules = byNumber([
  municipality(3201, "Häggenschwil", 1267, "2012-07-04", "az", "WE 2 .4, W2 2 .5, W3 3 .6, WG2 2 .5, WG3 3 .6, K3=Kernzone 3 .65"),
  municipality(3202, "Muolen", 2267, "2010-12-17", "az", "W2a 2 .3, W2b 2 .4, WG2 2 .4/.5, K2=Kernzone 2 .5"),
  municipality(3203, "St. Gallen", 18349, "2018-01-01", "az", "W2 2, W2a 2, W3 3, W3a 3, W4 4, W4a 4, WG3 3, WG3a 3, WG4 4, WG4a 4, WG5 5, WG5a 5, K3 3, K4 4, K5 5"),
  municipality(3204, "Wittenbach", 2265, "2016-11-24", "bmz", "W1 1 .8, W2 2 1.2, W3 3 1.6, W4 4 2, WG3 3 1.8, WG4 4 2.2, K=Kernzone -, GI - 4.5"),
  municipality(3211, "Berg", 739, "2011-04-26", "az", "W2a 2 .4, W2b 2 .5, W3 3 .6, WG2 2 .5/.6, WG3 3 .6/.75, K3=Kernzone 3 .8/1"),
  municipality(3212, "Eggersriet", 4661, "2015-12-17", "az", "WE 2, W2 2, W3 3, WG2 2, WG3 3, K2 2, K3 3"),
  municipality(3213, "Goldach", 18205, "2023-07-01", "az", "W2a 2 .45, W2b 2 .55, W3 3 .7, W4 4 .9, WG2 2 .55/.7, WG3 3 .7/.85, WG4 4 .9/1.1, K4=Kernzone 4"),
  municipality(3214, "Mörschwil", 7996, "2005-09-08", "az", "W1a 1 .35, W1b 1 .4, W2 2 .5, W3 3 .65, WG2 2 .5/.65, WG3 3 .6/.8, K2=Kernzone Höfe 2, K3=Kernzone Dorf 3"),
  municipality(3215, "Rorschach", 21618, "2015-08-17", "az", "W2 2 .4, W3 3 .7, W4 4 .85, WZ3 3, WZ4 4, WG3 3 .7/1.2, WG4 4 .85/1.6, K5 5, K=Kernzone Altstadt -"),
  municipality(3216, "Rorschacherberg", 13617, "2016-04-26", "az", "W2a 2 .4, W2b 2 .5, W3 3 .65, W4 4 .8, WG2 2 .5, WG3 3 .65, K2=Kernzone 2 .5"),
  // Housing may use 75 % of the AZ. More than half business adds 0.1.
  municipality(3217, "Steinach", 9276, "1999-06-29", "az", "W2 2 .4, W3 3 .5, W4 4 .6, WG2 2 .375/.6, WG3 3 .45/.7, K3 3 .7, K2 2 .5"),
  municipality(3218, "Tübach", 603, "2010-01-25", "az", "W1 1 .3, W2a 2 .45, W2b 2 .5, W3 3 .6, WG2 2 .45/.55, WG3 3 .55/.65, DK2 2, K3 3"),
  municipality(3219, "Untereggen", 18824, "2023-12-14", "height", "W9 1.9, W11.5 2.4, K11.5, K13.5, A12"),
  municipality(3231, "Au", 1362, "2007-01-19", "az", RHINE),
  municipality(3232, "Balgach", 2770, "2007-01-19", "az", RHINE),
  municipality(3233, "Berneck", 2932, "2007-01-19", "az", RHINE),
  municipality(3234, "Diepoldsau", 3567, "2007-01-19", "az", RHINE),
  municipality(3235, "Rheineck", 3072, "2013-11-22", "az", "W2 2 .45, W2H 2 .4, W3 3 .65, W4 4 .75, WG2 2 .55, WG3 3 .75, K4=Kernzone 4"),
  // A new code has been partly in force since 2025-08-04, for the zones SPZ A1, SPZ A2 and A25 only.
  municipality(3236, "St. Margrethen", 11611, "2014-04-11", "az", "WE 2 .4, W2 2 .5, W3 3 .65, W4 4 .8, WG2 2 .45/.6, WG3 3 .6/.75, WG4 4 .7/.9, K3 3 .6/-, K4 4 .8/1.2, GI3 3 1, GI4 4 1.2, I=Industriezone -"),
  municipality(3237, "Thal", 19876, "2014-05-01", "az", "W2a 2 .35, W2b 2 .5, W3 3 .6, W4 4 .7, WG2 2 .5, WG3 3 .6, WG4 4 .7, K I 3, K II 2 .45"),
  municipality(3238, "Widnau", 21547, "2025-07-17", "height", "W9.5A 1.8, W10.5A 2.2, W10.5 2.6, W13.5A 3, W13.5 3.4, W16.5 4.2, WG11A 2.6, WG14 3.6, WG17 4.4, K14, K17, K20, A17, A30"),
  // Height in metres, no storeys.
  municipality(3251, "Altstätten", 8016, "2016-10-01", "az", "W1 1, W2 2, W3 3, W4 4, WG2 2, WG3 3, K1 -, K2 -, K3 -"),
  municipality(3252, "Eichberg", 23007, "2026-11-09", "height", "W11, W14, WG11, WG14, WG17, K11, K14, A17"),
  // Height in metres, no storeys, down to and including Rüthi.
  municipality(3253, "Marbach", 2923, "2014-08-28", "az", "WE1 -, WE1a -, WE2 -, W2 2, W3 3, WG2 2, WG3 3, K=Kernzone -"),
  municipality(3254, "Oberriet", 11618, "2014-08-18", "az", "W1 1, W2 2, W3 3, W4 4, WG2 2, WG3 3, K2 -, K3 -"),
  municipality(3255, "Rebstein", 16625, "2014-08-28", "az", "WE -, W2 2, W3 3, W3a 3, WG2 2, WG3 3, WG4 4, K=Kernzone -"),
  municipality(3256, "Rüthi", 13127, "2014-09-17", "az", "W2 2, W3 3, W4 4, WG2 2, WG3 3, K=Kernzone -"),
  municipality(3271, "Buchs", 22374, "2014-02-17", "az", "W2 2 .5, W3 3 .65, W4 4 .8, WG2 2 .5/.65, WG3 3 .65/.75, WG4 4 .8/.9, K3 3, K5a 5, K5b 5, K5c 5, GI2 2, GI3 3, GI4 4"),
  municipality(3272, "Gams", 8029, "2009-09-15", "az", "W2 2 .45, W2a 2 .5, W3 3 .6, WG2 2 .5/.65, WG3 3 .65/.75, K4 4 .9/1, K3 3 .6/.8"),
  municipality(3273, "Grabs", 22067, "2025-11-21", "height", "W11.2, W14.8, WG11.2, WG14.8, K12, K15, K18, A15, A20"),
  municipality(3274, "Sennwald", 9280, "2013-12-09", "az", "WE 2 .45, W2 2 .45, W3 3 .6, W4 4 .7, WG2 2 .5/.65, WG3 3 .65/.75, WG4 4 .7/.85, K2=Kernzone 2"),
  municipality(3275, "Sevelen", 11912, "2020-02-17", "az", "WE 2 .4, WEA 2 .4, W2 2 .5, W3 3 .6, W4 4 .7, WG2 2 .5/.6, WG2a 2 .5/.7, WG3 3 .6/.7, K3=Kernzone 3, DK2 2"),
  municipality(3276, "Wartau", 17810, "2010-03-26", "az", "WE 2 .4, W2 2 .5, W3 3 .65, W4 4 .8, WG2 2 .5/.65, WG3 3 .65/.75, K2 2, K3 3, GI A 2, GI B 4, GI C 5, IA -"),
  municipality(3291, "Bad Ragaz", 2756, "2010-05-01", "az", "W1a 2, W1b 2, W2a 2, W2b 2, W3 3, W4 4, WG2 2, WG3 3, DK3 3"),
  municipality(3292, "Flums", 3033, "2016-03-14", "az", "W1b 1 .35, W2a 2 .5, W2b 2 .45, W2c 2 .5, W3 3 .7, W3a 3 .7, W3b 3 .65, W4 4 .9, WG2 2 .35/.55, WG3 3 .6/.8, WG3a 3 .35/.9, WG4 4 .75/.9, K-A1 -, K-A2 -, K3 3 .7"),
  municipality(3293, "Mels", 12910, "2010-06-14", "az", "W2 2 .5, W3 3 .7, W4 4 .9, WG2 2 .5/.6, WG3 3 .7/.8, WG4 4 .9/1, K4=Kernzone 4, DK2 2, DK3 3"),
  municipality(3294, "Pfäfers", 13987, "2009-04-08", "az", "WE 1 .3, W2 2 .4, W2E -, W3 3 .55, WG2 2 .4/.55, WG3 3 .55/.7, DK2 2, DK3 3"),
  municipality(3295, "Quarten", 17750, "2022-04-19", "az", "W1 1 .35, W2 2 .45, W2b 2 .4, W3 3 .65, WG2 2 .45/.55, WG3 3 .65/.75, WG5S 5, DK2 2, DK3 3, K3 3 .7"),
  // The code numbers its core zones K1 to K4 by place, the extracts by storeys. No figures, to avoid a mix-up.
  municipality(3296, "Sargans", 11620, "2018-02-06", "az", "WE 2 .4, W2a 2 .5, W2b 2 .4, W3 3 .6, W4 4 .75, WG2 2 .5/.6, WG3 3 .6/.7, WG4 4 .75/.85, K=Kernzone -, GI A 3 .7, GI B 4, GI C 4"),
  municipality(3297, "Vilters-Wangs", 21641, "2024-07-02", "height", "WT8.5 1.6, W9.5 1.8, W11 2.2, W13.5 2.8, WG11 2.2, WG13.5 2.8, WGT11, WGT13.5, K11, K12.5"),
  municipality(3298, "Walenstadt", 15862, "2014-04-30", "az", "W2 2 .45, W3 3 .75, W4 4 .9, WG2 2 .45, WG3 3 .75, DK2 2, DK3 3, K4 4"),
  municipality(3311, "Amden", 1273, "2013-06-17", "az", "WE1 1 .25, WE2 2 .4, W2 2 .5, W3 3 .6, WG2 2 .5/.6, WG3 3 .6/.7, K2 2 .7/.8, K3 3"),
  municipality(3312, "Benken", 1658, "2018-07-19", "az", "WE -, W1 1, W2 2, W3 3, WG2 2, WG3 3, K3 3"),
  municipality(3313, "Kaltbrunn", 4569, "2018-04-10", "az", "W2 2, W3 3, WG2 2, WG3 3, WG4 4, K2 2, K3 3"),
  municipality(3315, "Schänis", 306, "1997-04-22", "az", "W1a 1 .35, W1b 1 .4, W2 2 .45, W3 3 .6, WG2 2 .45/.55, WG2a 2 .45/.55, WG3 3 .6/.7, K2 2, K3 3"),
  municipality(3316, "Weesen", 13226, "2013-03-15", "az", "W2 2 .45, W2a 2 .3, W3 3 .55, WG2 2 .45/.55, WG3 3 .55/.65, K3 3"),
  // Height in metres, no storeys.
  municipality(3338, "Schmerikon", 7625, "2016-06-22", "az", "W2a 2, W2b 2, W3 3, W4 4, WG2 2, WG3 3, WG4 4, K2 2, K3 -"),
  municipality(3339, "Uznach", 22054, "1994-01-07", "az", "WE1 1, WE2 2, W2 2, W3 3, WG2 2, WG3 3, WG4 4, SPZ=Schwerpunktzone SPZ -, K=Kernzone Altstadt -, K4 4, K3 3"),
  municipality(3340, "Rapperswil-Jona", 6302, "2013-01-09", "az", "W2a 2 .2, W2b 2 .4, W2c 2 .5, W3 3 .7, W4 4 .9, WG2 2 .5/.6, WG3 3 .7/.8, WG4 4 .9/1, DK2 2, K3a 3, K3b 3 .6/.8, K4a 4 1/1.2, K4b 4 1.2/1.4, K5a 5 1.4/1.6, K5b 5"),
  municipality(3341, "Gommiswald", 22007, "2026-01-01", "height", "W10.5, W11, W13, WG11, WG13, K13, K14, A1-13, A1-18"),
  municipality(3342, "Eschenbach", 8696, "2019-07-15", "height", "W9, W11.5, W14.5, WG11.5, WG14.5, K12.5, K15.5, A1-16, A1-24, A2-20, A2-24"),
  municipality(3352, "Ebnat-Kappel", 11629, "2017-12-29", "az", "WE 2, W2 2, W3 3, WG2 2, WG3 3, K2 2, K3 3, K4 4"),
  municipality(3359, "Wildhaus-Alt St. Johann", 15825, "2014-06-11", "az", "WE 2, W2 2, W3 3, WG2 2, WG3 3, K2 2, K3 3"),
  municipality(3360, "Nesslau", 16199, "2010-05-10", "az", "WE 2 .35, W2 2 .5, W3 3 .65, WG2 2 .5/.65, WG3 3 .65/.8, K2a 2, K2b 2, K3 3"),
  municipality(3374, "Lichtensteig", 2597, "2013-10-28", "az", "WE 2 .35, W2 2 .4, W3 3 .6, WG2 2 .45/.6, WG3 3 .6/.75, K=Kernzone -"),
  municipality(3379, "Wattwil", 1815, "2015-07-29", "az", "W2 2 .4, W2a 2 .4, W2b 2 .35, W3 3 .6, W4 4 .7, WG2 2 .5/.65, WG3 3 .6/.75, WG4 4 .7/.8, K2 2, K3 3, K4 4"),
  municipality(3392, "Kirchberg", 13910, "2016-09-09", "az", "W2a 2 .4, W2b 2 .5, W3 3 .65/.75, W4 4 .75/.85, WG2 2 .5/.65, WG3 3 .65/.75, WG4 4 .75/.85, K3 3 .75/.9, K4 4 .9/1.2, GI A 4 1, GI B -, I=Industriezone -"),
  municipality(3393, "Lütisburg", 13925, "2017-12-07", "az", "W2a 2, W2b 2, W3 3, WG2 2, WG3 3, K2 2, K3 3, GI 3"),
  municipality(3394, "Mosnang", 5596, "2008-12-18", "az", "WE 2 .4, W2 2 .5, WG2 2 .5/.65, WG3 3 .65/.8, K2a 2, K2b 2, K3 3"),
  municipality(3395, "Bütschwil-Ganterschwil", 5588, "2017-03-09", "az", "W2 2, W3 3, W4 4, WG2 2, WG3 3, WG4 4, K2 2, K3 3"),
  // Covers the former municipality of Neckertal only, not Hemberg and Oberhelfenschwil, which joined in 2023.
  municipality(3396, "Neckertal", 19597, "2024-07-10", "az", "WE 2, W2 2, W3 3, W4 4, WG2 2, WG3 3, K2 2, K3 3, DK3 3"),
  municipality(3401, "Degersheim", 3134, "2019-08-14", "az", "W1 1 .4, W2 2 .5, W3 3 .65, W4 4 .7, WG2 2 .55, WG3 3 .75, K=Kernzone -"),
  municipality(3402, "Flawil", 8000, "2017-01-30", "az", "WE 2 .4, W2 2 .5, W3 3 .6, W4 4 .7, WG2 2 .5/.6, WG3 3 .6/.7, WG4 4 .7/.8, WG-S -, K=Kernzone -"),
  municipality(3405, "Jonschwil", 21624, "2025-05-26", "az", "W2a 2 .5, W2b 2 .5, W3 3 .7, WG2 2 .6, WG3 3 .7, K2 2, K3 3"),
  municipality(3407, "Oberuzwil", 21549, "2026-01-01", "height", "W9.5 1.6, W11 2, W13.5 2.6, W16 3, WG11 2.4, WG13.5 3, WG16 3.4, K12.5, K15, K16, A13.5, A16.5, A20"),
  municipality(3408, "Uzwil", 21622, "2023-08-01", "az", "WL 2 .15, WE 2, W2 2 .55, W3 3 .65, W4 4 .75, WG2 2 .55, WG3 3 .65, WG4 4 .75, K5=Kernzone 5"),
  municipality(3422, "Niederbüren", 9398, "2017-09-21", "az", "WE 2, W2 2, WG2 2, K2=Kernzone 2, GI3 3"),
  municipality(3423, "Niederhelfenschwil", 17038, "2011-05-11", "az", "WE 2 .4, W2 2 .5, W3 3 .55, WG2 2 .5/.65, K2=Kernzone 2 .55/.75, GI3 3 .85, I=Industriezone -"),
  municipality(3424, "Oberbüren", 16952, "2009-04-02", "az", "W2a 2 .4, W2b 2 .5, W3 3 .6, WG2 2 .5, WG3 3 .6, K2=Kernzone 2 .7"),
  municipality(3426, "Zuzwil", 22561, "2026-02-11", "height", "W10, W11.5, W14.5, WG11.5, WG14.5, K13, A14, A17"),
  municipality(3427, "Wil", 16250, "2021-03-01", "az", "W1 1 .4, W2 2 .55, W3 3 .65, W4 4 .8, WG2 2 .55/.7, WG3 3 .65/.85, WG4 4 .8/1, K=Kernzone -"),
  municipality(3441, "Andwil", 6175, "1994-04-05", "az", "WE 2 .4, W2 2 .5, W3 3 .6, WG2 2 .5/.6, WG3 3 .6/.7, K2=Kernzone 2 .65/.8, GI 3"),
  municipality(3442, "Gaiserwald", 9771, "2015-02-06", "az", "W2a 2 .4, W2b 2 .5, W3 3 .6, W4 4 .7, WG2 2 .55, WG3 3 .65, WG4 4 .75, DK2 -"),
  // K and Kg both allow three storeys and only K has an AZ (0.9 for housing). The extracts may not tell them apart.
  municipality(3443, "Gossau", 16666, "2012-05-01", "az", "WE 2 .4, W2 2 .5, W3 3 .65, W4 4 .8, WG2 2 .5/.6, WG3 3 .65/.8, WG4 4 .8/1, K3=Kernzone 3, DK2 2"),
  municipality(3444, "Waldkirch", 14067, "2012-04-03", "az", "WE 2 .45, W2 2 .55, WG2 2 .5/.6, WG3 3 .65/.75, K2 2, K3 3"),
]);
