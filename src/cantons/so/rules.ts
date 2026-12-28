import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/**
 * "Geschossflächenziffer oberirdisch" (GFZo) counts more floor area than the AZ, so it is only named here.
 * Heights are given only where the code limits the total height ("Gesamthöhe") and sets no storeys.
 */
export const rules = byNumber([
  municipality(2407, "Oensingen", "Zonenreglement der Einwohnergemeinde Oensingen, Anhang IV",
    "https://www.oensingen.ch/_docn/2672929/Zonenreglement.pdf", "2018-04-03", {
    residential: `
      WH = Wohnzone Hang (GFZo 0.60): f2
      W2 = Wohnzone W2 (GFZo 0.65): f2
      W3 = Wohnzone W3 (GFZo 0.70): f3
      W4 = Wohnzone W4 (GFZo 0.80): f4
      WL = Wohnzone Leuenfeld (GFZo 0.95, Gestaltungsplan bis 6 Geschosse): f4
      WT = Wohnzone Terrassensiedlung`,
    mixed: `
      Gs2 = Geschäftszone Gs2 (GFZo 0.75): f2
      Gs3 = Geschäftszone Gs3 (GFZo 0.95): f3
      Gs4 = Geschäftszone Gs4 (GFZo 1.10): f4
      Gs5 = Geschäftszone Gs5 (GFZo 1.25): f5`,
    centre: `
      KO = Kernzone Ortsbild
      K Dz = Kernzone Dorfzentrum (GFZo 1.25): f4
      K Ud = Kernzone Unterdorf (an der Hauptstrasse 4 Geschosse): f5`,
    work: `
      Gw1 = Gewerbezone 1: h10.5
      Gw2 = Gewerbezone 2: h18
      In = Industriezone (20 bis 30 m Höhe)`,
  }),
  municipality(2500, "Trimbach", "Zonenreglement der Einwohnergemeinde Trimbach, §§ 3–10",
    "https://www.trimbach.ch/appl/download.php?objid=837240652&id=595941411&nr=1&filename=Zonenreglement_2006.pdf&usid=7971", "2007-01-29", {
    residential: `
      W2b = Wohnzone W2b: f2 az.4
      W2c = Wohnzone W2c: f2 az.45
      W3 = Wohnzone W3: f3 az.5
      W4 = Wohnzone W4: f4 az.65`,
    mixed: `
      GW2 = Gewerbezone mit Wohnanteil GW2: f2 az.5
      GW3 = Gewerbezone mit Wohnanteil GW3: f3 az.6
      GW4 = Gewerbezone mit Wohnanteil GW4: f4 az.75`,
    centre: `
      K3 = Kernzone K3 (ohne Nichtwohngeschoss gilt W3): f3 az.6
      K4 = Kernzone K4 (ohne Nichtwohngeschoss gilt W4): f4 az.8
      VE = Zone für Volumenerhaltung`,
    work: `
      G = Gewerbezone
      In = Industriezone`,
    other: "S = Spezialzone",
  }),
  municipality(2573, "Dulliken", "Zonenreglement der Einwohnergemeinde Dulliken, Anhang",
    "https://www.dulliken.ch/_docn/2493032/Zonenreglement_Stand_01.07.19.pdf", "2020-02-25", {
    residential: `
      W2 = Wohnzone W2: f2 az.45
      W3 = Wohnzone W3: f3 az.6
      W4 = Wohnzone W4: f4 az.6`,
    mixed: `
      GW2 = Gewerbe- und Wohnzone GW2: f2 az.45
      GW3 = Gewerbe- und Wohnzone GW3: f3 az.6
      Gewerbezone mit Wohnnutzung`,
    centre: `
      Z3 = Zentrumszone Z3: f3 az.6
      Z4 = Zentrumszone Z4: f4 az.8`,
    work: `
      IG1 = Industrie- und Gewerbezone 1
      IG2 = Industrie- und Gewerbezone 2`,
    other: "G = Gärtnereizone",
  }),
  municipality(2493, "Lostorf", "Zonenreglement der Einwohnergemeinde Lostorf, Zonenschema",
    "https://www.lostorf.ch/_doc/4579615", "2019-04-02", {
    residential: `
      LH = Landhauszone (Bonus bis 0.05): f2 az.25
      W2n = Wohnzone W2n (Bonus bis 0.05): f2 az.3
      W2 = Wohnzone W2 (Bonus bis 0.05): f2 az.3
      W2d = Wohnzone W2d (Bonus bis 0.10): f2 az.4
      W3 = Wohnzone W3: f3 az.6`,
    mixed: `
      M2 = Zone Mahren: f2 az.3
      G(W) = Gewerbezone mit Wohnanteil (AZ frei, Wohnen höchstens 0.30): f2`,
    centre: `
      K2 = Kernzone K2: f2
      KR2 = Kernrandzone KR2: f2 az.25
      LK2 = Landwirtschaftliche Kernzone LK2: f2
      Z2 = Zentrumszone Z2 (Bonus bis 0.10): f2 az.65 home.4`,
    work: "IG = Industrie- und Gewerbezone",
    restricted: "WE = Weilerzone: f2",
    other: "BA = Spezialzone Bad Lostorf",
  }),
  municipality(2473, "Dornach", "Zonenreglement der Gemeinde Dornach, §§ 3–14",
    "https://www.dornach.ch/_doc/3713054", "2018-09-18", {
    residential: `
      E1-2 = Einfamilienhauszone (eingeschossig 0.20): f2 az.3
      W2a = Wohnzone W2a: f2 az.35
      W2b = Wohnzone W2b: f2 az.4
      W2c = Wohnzone W2c: f2 az.35
      W3 = Wohnzone W3: f3 az.6`,
    mixed: "GW = Gewerbezone mit Wohnanteil: f3 az.8",
    centre: `
      K1 = Kernzone 1: f3 uz.6
      K2 = Kernzone 2 (reine Wohnhäuser 2 Geschosse und 0.40): f3 az.5 home.4`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      In = Industriezone`,
    other: "BAG = Zone für Bauten und Anlagen des Goetheanums",
  }),
  municipality(2550, "Langendorf", "Zonenreglement der Einwohnergemeinde Langendorf, §§ 4–15",
    "https://langendorf-so.ch/assets/Downloads/Zonenreglement.pdf", "2020-11-10", {
    residential: `
      W2 = Wohnzone W2 (GFZo 0.55): f2
      W3 = Wohnzone W3 (GFZo 0.80): f3
      W4 = Wohnzone W4 (GFZo 0.90): f4
      W5 = Wohnzone W5 (GFZo 1.15): f5`,
    mixed: `
      MD = Mischzone Delta-Areal (GFZo 1.10): f5
      GW1 = Gewerbe- und Wohnzone GW1 (GFZo 0.80): f2
      GW2 = Gewerbe- und Wohnzone GW2 (GFZo 0.90): f3`,
    centre: "K = Kernzone: f4",
    work: `
      G = Gewerbezone (GFZo 0.55): h11
      A1 = Arbeitszone 1
      A2 = Arbeitszone 2
      AT = Arbeitszone Trittibachhof
      APA = Arbeitszone für publikumsintensive Anlagen
      IG = Industrie- und Gewerbezone: h17.5`,
  }),
  municipality(2422, "Balsthal", "Zonenreglement der Einwohnergemeinde Balsthal, §§ 51–52",
    "https://www.balsthal.ch/_docn/7085002/Zonenreglement.pdf", "2024-03-26", {
    residential: `
      W2a = Wohnzone W2a: f2 uz.25
      W2b = Wohnzone W2b: f2 uz.2
      W3 = Wohnzone W3: f3 uz.3`,
    mixed: `
      MP = Mischzone «Papieri-Areal»
      GW = Gewerbezone mit Wohnnutzung: f3 uz.3`,
    centre: `
      EK = Engere Kernzone
      K = Kernzone: f2 uz.35
      Z = Zentrumszone: f3 uz.35`,
    work: `
      G = Gewerbezone ohne Wohnnutzung: f3 uz.5
      AP = Arbeitszone «Papieri-Areal»
      IM = Industriezone Moos
      IK = Industriezone Klus: h25
      RAZ = Regionale Arbeitsplatzzone`,
  }),
  municipality(2401, "Egerkingen", "Zonenreglement der Einwohnergemeinde Egerkingen, §§ 53–54",
    "https://www.egerkingen.ch/_docn/2253370/Zonenreglement.pdf", "2014-06-06", {
    residential: `
      W2 = Wohnzone W2: f2 uz.35
      W2S = Wohnzone W2S mit speziellen Vorschriften
      W3 = Wohnzone W3: f3 uz.3
      W4 = Wohnzone W4: f4 uz.25
      SZT = Spezialzone Terrassensiedlung`,
    mixed: `
      MZ-W = Mischzone Wohnen: f3 uz.3
      MZ-A = Mischzone Arbeiten: f3`,
    centre: `
      K-A = Kernzone A: f2
      K-B = Kernzone B: f3`,
    work: `
      Ge = Gewerbezone: h15.5
      In = Industriezone
      HDZ = Hotellerie- und Dienstleistungszone: f4
      ZPA = Zone für publikumsintensive Anlagen`,
    other: "SA = Sonderzone Alterszentrum: f5",
  }),
  municipality(2543, "Bettlach", "Zonenreglement der Einwohnergemeinde Bettlach, Anhang I",
    "https://bettlach.ch/documents/EGB-DOC-2532.PDF", "2024-11-22", {
    residential: `
      W2a = Wohnzone W2a: f2 uz.35
      W2b = Wohnzone W2b: f2 uz.35
      W2c = Wohnzone W2c: f2 uz.35
      W3 = Wohnzone W3: f3 uz.3
      HZ = Hochhauszone`,
    mixed: "GW = Gewerbezone mit Wohnnutzung: f3 uz.7",
    centre: "K3 = Kernzone K3: f3 uz.4",
    work: "A = Arbeitszone: uz.7",
  }),
  municipality(2519, "Gerlafingen", "Zonenreglement der Gemeinde Gerlafingen, § 7",
    "https://www.gerlafingen.ch/_docn/5425402/Zonenreglement_230317.pdf", "2022-12-20", {
    residential: `
      W3E = Wohnzone W3E für Einfamilienhäuser (GFZo 0.50): f3
      W3 = Wohnzone W3 (GFZo 0.60): f3
      W4 = Wohnzone W4 (GFZo 0.80): f4`,
    mixed: "M = Mischzone (GFZo 0.60 bis 0.75): f4",
    centre: `
      K3 = Kernzone K3 (GFZo 0.75): f3
      K4 = Kernzone K4 (GFZo 0.85): f4`,
    work: `
      G = Gewerbezone: f4
      I = Industriezone: h20`,
  }),
  municipality(2583, "Schönenwerd", "Zonenreglement der Einwohnergemeinde Schönenwerd, §§ 48–49",
    "https://www.schoenenwerd.ch/_doc/4930663", "2023-07-04", {
    residential: `
      W2 = Wohnzone W2: f2 uz.25
      W2+ = Wohnzone W2+: f2 uz.3
      W3 = Wohnzone W3: f3 uz.25
      W4 = Wohnzone W4: f4 uz.25`,
    mixed: `
      MZA = Mischzone Aare: f4
      GW = Gewerbezone mit Wohnnutzung: f2 uz.5`,
    centre: `
      K = Kernzone (ausserhalb des Ortsbildschutzes höchstens 3 Geschosse)
      ZZ = Zentrumszone: f4 uz.5
      ZZN = Zentrumszone Nabholz (3 bis 5 Geschosse): uz.4`,
    work: `
      A = Arbeitszone: uz.75
      A+ = Arbeitszone plus: uz.75`,
    other: "SKH = Spezialzone Kosthaus",
  }),
  municipality(2581, "Olten", "Baureglement der Einwohnergemeinde der Stadt Olten, Art. 20–40",
    "https://www.olten.ch/_docn/1981522/511.a_Baureglement.pdf", "1999-11-16", {
    residential: `
      W3 = Wohnzone W3: f3 az.8
      W2 = Wohnzone W2: f2 az.6
      EH = Eigenheimzone (am Hang 3 Geschosse und 0.60): f2 az.5
      L = Landhauszone: f2 az.4`,
    mixed: `
      M3 = Mischzone M3: f3
      M2 = Mischzone M2: f2`,
    centre: `
      K = Kernzone: f5
      KR = Kernrandzone: f4
      A = Altstadtzone
      S = Schutzzone (nach Bestand)`,
    work: `
      G = Gewerbezone
      I = Industriezone`,
  }),
  municipality(2546, "Grenchen", "Zonenreglement der Stadt Grenchen (Stand 1.10.2010), §§ 12–20",
    "https://www.grenchen.ch/_doc/3104998", "2010-10-01", {
    residential: `
      W, BK 2 = Wohnzone, Bauklasse 2: f2 az.5
      W, BK 2 Hang = Wohnzone, Bauklasse 2 Hang: f3 az.6
      W, BK 3 = Wohnzone, Bauklasse 3: f3 az.6
      W, BK 3 Hang = Wohnzone, Bauklasse 3 Hang: f4 az.7
      W, BK 4 = Wohnzone, Bauklasse 4: f4 az1.0
      W, BK 5 = Wohnzone, Bauklasse 5: f5 az1.2`,
    centre: `
      Z, BK 2 Hang = Zentrumszone, Bauklasse 2 Hang: f3
      Z, BK 3 = Zentrumszone, Bauklasse 3: f3
      Z, BK 4 = Zentrumszone, Bauklasse 4: f4
      Z, BK 5 = Zentrumszone, Bauklasse 5: f5
      Z, BK 6 = Zentrumszone, Bauklasse 6: f6`,
    work: `
      A1 = Arbeitszone 1 (bis zur Hälfte Wohnen, Höhe nach Bauklasse)
      A2 = Arbeitszone 2 (Höhe nach Bauklasse)`,
    restricted: "Weilerzone Staad",
    other: "Flughafenzone",
  }),
  municipality(2575, "Fulenbach", "Zonenreglement der Gemeinde Fulenbach, §§ 5–13",
    "https://www.fulenbach.ch/_docn/4112311/8_Zonenreglement_per_01.01.2023.pdf", "2016-09-20", {
    residential: `
      W2-U = Wohnzone Ufer W2-U (GFZo 0.45): f2
      W2 = Wohnzone W2 (GFZo 0.70): f2`,
    mixed: "GeW = Gewerbezone mit Wohnanteil (GFZo 0.55): f2",
    centre: `
      Ob = Ortsbildschutzzone
      K = Kernzone (GFZo 0.70): f2
      VE = Volumenerhaltungszone`,
    work: `
      Ge = Gewerbezone
      In = Industriezone: h18`,
    other: "SpG = Spezialzone Giessi",
  }),
]);
