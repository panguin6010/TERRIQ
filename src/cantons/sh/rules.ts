import { municipality, zones } from "../shared/figures";
import { byNumber } from "../shared/rules";
import type { ZoneRule } from "../types";

const code = (id: number) => `https://oereblex.sh.ch/api/attachments/${id}`;

/** Building codes that the canton links from its zoning plan. */
const plan = (file: string) => `https://data.geo.sh.ch/oereb/${file}.pdf`;

/**
 * Figures for ordinary buildings, without the bonuses of a Quartierplan. `heightMax` is only given where the code limits
 * the Gesamthöhe, not the ridge or the eaves. Left out: Bibern's storeys, which its code calls advice, and Altdorf's,
 * whose code is a scan that can't be read reliably.
 */
export const rules = byNumber([
  municipality(2937, "Neuhausen am Rheinfall", "Bauordnung der Gemeinde Neuhausen am Rheinfall, Art. 31-47", code(2390), "1988-09-01", {
    residential: `
      W I = Wohnzone I: f2 az.4
      W II = Wohnzone II: f2 az.5
      W III = Wohnzone III: f3 az.6
      W IV = Wohnzone IV: f4 az.8`,
    mixed: "WG = Wohn- und Gewerbezone: f4 home.6 az.8",
    centre: `
      K I = Kernzone I
      K II = Kernzone II: az.9
      K III = Kernzone III: az.9
      SRA = Sonderzone RhyTech-Quartier A`,
    work: `
      G I = Gewerbezone I
      G II = Gewerbezone II
      I I = Industriezone I
      I II = Industriezone II
      I III = Industriezone III
      I IV = Industriezone IV
      SRB = Sonderzone RhyTech-Quartier B`,
  }),
  municipality(2932, "Beringen", "Bau- und Nutzungsordnung Beringen, Art. 33",
    "https://www.beringen.ch/uploads/files/pdf/Beringen%20Online/Rechtsbuch/701.100%20Bau-%20und%20Nutzungsordnung.pdf", "2020-01-07", {
      residential: `
        W40 = Wohnzone 40: az.4 h9
        W50 = Wohnzone 50: az.5 h11
        W60 = Wohnzone 60: az.6 h16`,
      mixed: `
        WG40 = Wohn- und Gewerbezone 40: az.4 h9
        WG60 = Wohn- und Gewerbezone 60: az.6 h16`,
      centre: `
        DKB = Dorfkernzone Beringen: h14
        DKG = Dorfkernzone Guntmadingen: h12`,
      work: `
        IZ1 = Industriezone 1: h24
        IZ2 = Industriezone 2: h24
        IZ3 = Industriezone 3: h24`,
    }),
  municipality(2964, "Stein am Rhein", "Bauordnung der Stadt Stein am Rhein, Art. 51-60", code(2418), "2020-06-17", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3
      W4 = Wohnzone W4: f4`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2
      WG3 = Wohn- und Gewerbezone WG3: f3`,
    centre: `
      A = Altstadtzone
      V = Vorstadtzone: f2`,
    work: "I = Industriezone: h16.8",
  }),
  municipality(2901, "Gächlingen", "Bau- und Nutzungsordnung Gächlingen, Art. 25", plan("Gaechlingen_001_RE_1"), "2021-03-30", {
    residential: `
      W1 = Wohnzone 1: h10
      W2 = Wohnzone 2: h11.5
      W3 = Wohnzone 3: h14.5`,
    centre: `
      K = Dorfkernzone: h11.5
      D = Dorfzone: h11.5`,
    work: "A1 = Arbeitszone 1: h13",
  }),
  municipality(2903, "Löhningen", "Bauordnung der Gemeinde Löhningen, Anhang 2", plan("Loehningen_016_RE_1"), "2022-12-13", {
    residential: `
      W1 = Wohnzone 1
      W2 = Wohnzone 2`,
    centre: "K = Dorfkernzone",
    work: "A2 = Arbeitszone 2: h12",
  }),
  municipality(2904, "Neunkirch", "Bau- und Nutzungsordnung Neunkirch, Art. 28-35", plan("Neunkirch_014_RE_1"), "2020-09-22", {
    residential: `
      W1 = Wohnzone 1: az.3 h8
      W2 = Wohnzone 2: az.4 h11`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2: az.5 h12
      WA3 = Wohn- und Arbeitszone 3: az.6 h15
      D = Dienstleistungszone: h14`,
    centre: `
      K = Kernzone
      V1 = Vorstadtzone 1: az.5 h12
      V2 = Vorstadtzone 2`,
    work: `
      A1 = Arbeitszone 1: az.7 h12
      A2 = Arbeitszone 2: h20`,
  }),
  municipality(2914, "Büttenhardt", "Bau- und Nutzungsordnung Büttenhardt, Art. 35", plan("Buettenhardt_001_RE_1"), "2013-11-05", {
    residential: "W1 = Wohnzone 1: az.4 h9.5",
    centre: "K = Dorfkernzone: h12.5",
  }),
  municipality(2915, "Dörflingen", "Bauordnung der Gemeinde Dörflingen, Art. 9-13", plan("Doerflingen_001_RE_1"), "2015-06-23", {
    residential: `
      Wa = Wohnzone A: f2 h12.5
      Wb = Wohnzone B: f2 h11`,
    mixed: "WA = Wohn- und Arbeitszone: f2 h12.5",
    centre: "DK = Dorfkernzone: h13.5",
    work: "A = Arbeitszone: f2 h12.5",
  }),
  municipality(2917, "Lohn (SH)", "Bauordnung Lohn, Anhang 2", plan("13393_LOH_015_RE_1"), "2021-06-22", {
    residential: `
      W1 = Wohnzone 1: az.35 h7.5
      W2 = Wohnzone 2: az.45 h9.5
      W3 = Wohnzone 3: az.6 h10.5`,
    mixed: "WA = Wohn- und Arbeitszone: az.7 h11",
    centre: "DK = Dorfkernzone",
    work: "A = Arbeitszone: h10",
  }),
  municipality(2919, "Stetten (SH)", "Bauordnung der Gemeinde Stetten, Tabelle der Höchst- und Mindestmasse", plan("Stetten_SH_004_RE_1"), "2021-05-11", {
    residential: `
      W2 = Wohnzone 2: f2 az.4
      W3 = Wohnzone 3: f3 az.55`,
    centre: "K = Dorfkernzone: f3",
  }),
  municipality(2920, "Thayngen", "Bau- und Nutzungsordnung Thayngen, Art. 10", plan("Thayngen_021_RE_1"), "2012-08-21", {
    residential: `
      W35 = Wohnzone 35: f2 az.35
      W50 = Wohnzone 50: f2 az.5
      W60 = Wohnzone 60: f3 az.6`,
    mixed: "WG = Wohn- und Gewerbezone: f2 az.5",
    centre: `
      K = Kernzone: f3
      DK = Dorfkernzone Barzheim: f3
      D = Dorfzone Thayngen: f3`,
    work: `
      Ge = Gewerbezone
      I = Industriezone: uz.6`,
  }),
  municipality(2931, "Bargen (SH)", "Bauordnung der Gemeinde Bargen, Art. 24", plan("13383_Bauordnung_Bargen"), "2021-03-16", {
    residential: "WZ = Wohnzone: h11",
    centre: "DK = Dorfkernzone: h12",
    work: "A = Arbeitszone: h12",
  }),
  municipality(2933, "Buchberg", "Bauordnung der Gemeinde Buchberg, Art. 21-26", plan("Buchberg_001_RE_1"), "2019-06-17", {
    residential: "W1 = Wohnzone 1: f1",
    centre: `
      DK1 = Dorfkernzone 1: f2
      DK2 = Dorfkernzone 2: f2`,
    work: "A1 = Arbeitszone 1: f2 h10",
  }),
  municipality(2936, "Merishausen", "Bau- und Nutzungsordnung Merishausen, Art. 21-27", plan("Merishausen_001_RE_1"), "2001-09-11", {
    residential: `
      W1 = Wohnzone 1: f1 az.45
      W1S = Wohnzone 1S: f1 az.5
      W2 = Wohnzone 2: f2`,
    mixed: `
      WG2 = Wohn- und Gewerbezone 2: f2 az.5
      WG3 = Wohn- und Gewerbezone 3: f3 az.7`,
    centre: "K = Kernzone: f3",
    work: "ID = Industriezone",
  }),
  municipality(2938, "Rüdlingen", "Bau- und Nutzungsordnung Rüdlingen, Anhang 1", plan("13418_RUE_003_RE_1"), "2026-02-24", {
    residential: "W1 = Wohnzone 1: f1 h9",
    centre: `
      K1 = Dorfkernzone 1: f2
      K2 = Dorfkernzone 2: f1`,
  }),
  municipality(2939, "Schaffhausen", "Bauordnung für die Stadt Schaffhausen, Art. 32-46", plan("13403_SHA_101_RE_1"), "2024-01-23", {
    residential: `
      W2 = Wohnzone mit 2 Vollgeschossen: f2 az.35
      W3 = Wohnzone mit 3 Vollgeschossen: f3 az.55
      W4 = Wohnzone mit 4 Vollgeschossen: f4 az.7`,
    mixed: `
      GW = Gewerbe- und Wohnzone: f4 az.7
      E = Ergänzungszone für die Altstadt: f4 az1.5
      SvM = Sonderzone vorderes Mühlental: bmz4.5
      SEW = Sonderzone Ebnat West: bmz6`,
    centre: `
      A = Altstadtzone
      D = Dorfkernzone`,
    work: `
      G = Gewerbezone
      ID = Industriezone mit Dienstleistungen: bmz6
      I = Industriezone`,
  }),
  municipality(2951, "Beggingen", "Bauordnung Beggingen, Art. 29", plan("Beggingen_002_RE_1"), "1997-12-03", {
    residential: "W2 = Wohnzone 2: f2 az.4",
    centre: "K = Kernzone: f2",
    work: "G = Gewerbezone: bmz4",
  }),
  municipality(2952, "Schleitheim", "Bau- und Nutzungsordnung Schleitheim, Art. 27-30", plan("Schleitheim_010_RE_1"), "2022-12-13", {
    residential: `
      Wg = Wohnzone mit geringer Ausnützung: f2 az.35 h9.5
      Wm = Wohnzone mit mittlerer Ausnützung: f2 az.4 h11`,
    mixed: "WA = Wohn- und Arbeitszone: f2 az.7 h11",
    centre: "K = Dorfkernzone: f3",
    work: "A = Arbeitszone: h12",
  }),
  municipality(2953, "Siblingen", "Bauordnung der Gemeinde Siblingen, Art. 28", plan("Siblingen_013_RE_1"), "2022-03-15", {
    residential: `
      W1 = Wohnzone 1: az.35 h8
      W2 = Wohnzone 2: az.45 h13`,
    mixed: "WA = Wohn- und Arbeitszone: az.5 h15",
    centre: "D = Dorfzone: az.7 h16",
    work: "A = Arbeitszone: h15",
  }),
  municipality(2961, "Buch (SH)", "Bau- und Nutzungsordnung Buch, Art. 11", plan("Buch_SH_001_RE_1"), "2022-08-30", {
    residential: `
      WE = Wohnzone 1-2 Geschosse: f2 az.25
      W2 = Wohnzone 2 Geschosse: f2 az.35`,
    mixed: "WG = Wohn- und Gewerbezone: f2",
    centre: "DK = Dorfkernzone: f2",
  }),
  municipality(2962, "Hemishofen", "Bauordnung der Gemeinde Hemishofen, Art. 26", plan("Hemishofen_001_RE_1"), "2022-01-11", {
    residential: `
      W1 = Wohnzone 1: h11
      W2 = Wohnzone 2: h12`,
    mixed: "WA = Wohn- und Arbeitszone: h13",
    centre: "K = Dorfkernzone: h15.5",
  }),
  municipality(2963, "Ramsen", "Bau- und Nutzungsordnung Ramsen, Art. 22", plan("Ramsen_011_RE_1"), "2019-05-28", {
    residential: "W2 = Wohnzone 2: f2 h9",
    mixed: `
      WA2 = Wohn- und Arbeitszone 2: f2 h9
      WA3 = Wohn- und Arbeitszone 3: f3 h12`,
    centre: "D = Dorfzone: f2",
    work: "A2 = Arbeitszone 2: h16",
  }),
  municipality(2971, "Hallau", "Bau- und Nutzungsordnung Hallau, Art. 26-48", plan("Hallau_001_RE_1"), "2020-11-27", {
    residential: `
      WE = Wohnzone in empfindlichem Gebiet: f1
      W2 = Wohnzone 2: f2`,
    centre: `
      KA = Kernzone A
      KB = Kernzone B: f2
      D2 = Dorfzone 2: f2
      D3 = Dorfzone 3: f3
      SBZ1 = Sonderbauzone 1: f3
      SBZ2 = Sonderbauzone 2: f4`,
    work: `
      G = Gewerbezone: bmz6
      I = Industriezone: bmz8`,
    restricted: `
      Gä1 = Gärtnereizone 1
      Gä2 = Gärtnereizone 2`,
  }),
  municipality(2972, "Oberhallau", "Bauordnung Oberhallau, Art. 3.1-3.7", plan("13398_OBE_001_RE_1"), "2023-08-22", {
    residential: "W = Wohnzone: uz.4 h14.5",
    centre: "K = Kernzone: uz.4 h13.5",
    work: "A = Arbeitszone: uz.45 h13.5",
  }),
  municipality(2973, "Trasadingen", "Bau- und Nutzungsordnung Trasadingen, Art. 20", plan("Trasadingen_002_RE_1"), "2020-08-11", {
    residential: `
      WE = Einfamilienhauszone: h13.5
      W2 = Wohnzone 2-geschossig: h13.5`,
    mixed: "GW2 = Gewerbe- und Wohnzone: h13.5",
    centre: "K = Dorfkernzone: h13.5",
    work: "G = Gewerbezone: h16",
  }),
  municipality(2974, "Wilchingen", "Bau- und Nutzungsordnung Wilchingen, Art. 30", plan("Wilchingen_001_RE_1"), "2019-12-03", {
    residential: `
      W1 = Wohnzone 1: h12
      W2 = Wohnzone 2: h13
      W3 = Wohnzone 3: h14
      W4 = Wohnzone 4: h16`,
    centre: "K = Kernzone: h16",
    work: `
      A1 = Arbeitszone 1: h13
      A2 = Arbeitszone 2: h16`,
  }),
]);

/** Former municipalities whose own building code still applies. Their letters mean something else than in the main town. */
export const districts: Record<string, ZoneRule[]> = {
  Hemmental: zones({ residential: `
    WN = Wohnzone 2: f2 az.5
    WM = Wohnzone 3: f3 az.55
    E = Einfamilienhauszone: f2 az.45` }),
  Hofen: zones({ residential: `
    W1 = Wohnzone 1: az.3
    W2 = Wohnzone 2: f2 az.4` }),
  Opfertshofen: zones({ centre: "D = Dorfzone: f2" }),
  Altdorf: [],
  Bibern: [],
};
