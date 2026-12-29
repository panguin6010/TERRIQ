import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.tg.ch/api/attachments/${id}`;

/** Thurgau limits the Geschossflächenziffer (GFZ). It counts more floor area than an AZ, so it is only named here. */
export const rules = byNumber([
  municipality(4566, "Frauenfeld", "Baureglement der Stadt Frauenfeld, Masstabelle", code(15891), "2019-01-01", {
    residential: `
      W1 = Wohnzone 1 (GFZ 0.55)
      W2a = Wohnzone 2a (GFZ 0.6)
      W2b = Wohnzone 2b (GFZ 0.7)
      W3 = Wohnzone 3 (GFZ 1.0)
      W4 = Wohnzone 4 (GFZ 1.3)`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2 (GFZ 0.75)
      WA3 = Wohn- und Arbeitszone 3 (GFZ 1.0)
      WA4 = Wohn- und Arbeitszone 4 (GFZ 1.3)`,
    centre: `
      D2 = Dorfzone 2
      KA = Kernzone Altstadt
      KV = Kernzone Vorstadt
      KS = Kernzone Stadt`,
    work: `
      Aa = Arbeitszone a (Kleingewerbe, Dienstleistung)
      A = Arbeitszone`,
  }),
  municipality(4671, "Kreuzlingen", "Baureglement der Stadt Kreuzlingen, Art. 5", code(16718), "2025-01-01", {
    residential: `
      W50 = Wohnzone (GFZ 0.50)
      W80 = Wohnzone (GFZ 0.80)
      W105 = Wohnzone (GFZ 1.05)
      W135 = Wohnzone (GFZ 1.35)`,
    mixed: `
      WA80 = Wohn- und Arbeitszone (GFZ 0.80)
      WA105 = Wohn- und Arbeitszone (GFZ 1.05)
      WA135 = Wohn- und Arbeitszone (GFZ 1.35)
      WA145 = Wohn- und Arbeitszone (GFZ 1.45)`,
    centre: `
      D = Dorfzone
      Z = Zentrumszone (GFZ 2.20)`,
    work: `
      AG = Arbeitszone Gewerbe: bmz6.6
      AI = Arbeitszone Industrie: bmz8.8`,
  }),
  municipality(4401, "Arbon", "Baureglement der Stadt Arbon, Art. 23", code(17645), "2026-01-01", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.65): h12
      W2b = Wohnzone W2b (GFZ 0.80): h12.5
      W3 = Wohnzone W3 (GFZ 1.05): h16
      W4 = Wohnzone W4 (GFZ 1.20): h19`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.80): h13
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 0.95): h16.5
      WA4 = Wohn- und Arbeitszone WA4 (GFZ 1.05): h19.5`,
    centre: `
      A = Altstadtzone
      D = Dorfzone (GFZ 1.15): h13
      K2 = Kernzone K2 (GFZ 1.15): h15.5
      K3 = Kernzone K3 (GFZ 1.45): h19.5
      K4 = Kernzone K4 (GFZ 1.60): h21`,
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h20`,
  }),
  municipality(4461, "Amriswil", "Baureglement der Stadt Amriswil, Art. 5", code(16929), "2021-09-01", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.65): h11
      W2b = Wohnzone W2b (GFZ 0.80): h12
      W3 = Wohnzone W3 (GFZ 1.05): h15
      W4 = Wohnzone W4 (GFZ 1.25): h18
      W5 = Wohnzone W5 (GFZ 1.50): h21`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.85): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.05): h15.5
      WA4 = Wohn- und Arbeitszone WA4 (GFZ 1.25): h18.5
      WA5 = Wohn- und Arbeitszone WA5 (GFZ 1.50): h21.5`,
    centre: `
      D = Dorfzone (GFZ 0.95): h13
      Z = Zentrumszone: h18.5`,
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h20
      AE = Arbeits- und Einkaufszone: h18`,
  }),
  municipality(4551, "Aadorf", "Baureglement der Gemeinde Aadorf, Art. 5", code(16980), "2023-11-01", {
    residential: `
      W2a = Wohnzone W2a: bmz1.6 h11.5
      W2b = Wohnzone W2b: bmz1.8 h12
      W3 = Wohnzone W3: bmz2.4 h16
      W4 = Wohnzone W4: bmz3 h18`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2: bmz1.9 h12.5
      WA3 = Wohn- und Arbeitszone WA3: bmz2.6 h15.5
      WA4 = Wohn- und Arbeitszone WA4: bmz3.3 h18.5`,
    centre: `
      Z4 = Zentrumszone: h18
      D2 = Dorfzone D2: h13.5
      D3 = Dorfzone D3: h16.5`,
    work: `
      AGa = Arbeitszone Gewerbe a: bmz5 h16
      AGb = Arbeitszone Gewerbe b: bmz6 h18
      AI = Arbeitszone Industrie: bmz6 h18`,
    restricted: "Wz = Weilerzone: h13.5",
    other: `
      ST1 = Spezialbauzone Tänikon 1: h15
      ST2 = Spezialbauzone Tänikon 2: h15`,
  }),
  municipality(4946, "Weinfelden", "Baureglement der Politischen Gemeinde Weinfelden, Masstabelle", code(13274), "2019-09-01", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.60)
      W2b = Wohnzone W2b (GFZ 0.70)
      W3 = Wohnzone W3 (GFZ 0.95)
      W4 = Wohnzone W4 (GFZ 1.20)
      W5 = Wohnzone W5 (GFZ 1.50)`,
    mixed: `
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.05)
      WA4 = Wohn- und Arbeitszone WA4 (GFZ 1.30)
      WA5 = Wohn- und Arbeitszone WA5 (GFZ 1.60)`,
    centre: `
      D2 = Dorfzone D2 (GFZ 0.95)
      D3 = Dorfzone D3
      WAZ4 = Wohn- und Arbeitszone Zentrum WAZ4
      WAZ5 = Wohn- und Arbeitszone Zentrum WAZ5`,
    work: `
      AG = Arbeitszone Gewerbe
      AGD = Arbeitszone Gewerbe und Dienstleistung
      AI = Arbeitszone Industrie`,
  }),
  municipality(4761, "Sirnach", "Baureglement der Gemeinde Sirnach, Masstabelle und Art. 7", code(13229), "2019-11-01", {
    residential: `
      W2 = Wohnzone W2: bmz1.4
      W3 = Wohnzone W3: bmz2.4
      W4 = Wohnzone W4: bmz3`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (mit über 30 % Gewerbe BMZ 1.6): bmz1.3
      WA3 = Wohn- und Arbeitszone WA3 (mit über 30 % Gewerbe BMZ 2.6): bmz2.2
      WA4 = Wohn- und Arbeitszone WA4 (mit über 30 % Gewerbe BMZ 3.2): bmz2.7`,
    centre: `
      D2 = Dorfzone D2: bmz1.8
      D3 = Dorfzone D3: bmz2.6
      D4 = Dorfzone D4: bmz3.4`,
    work: `
      AG = Arbeitszone Gewerbe
      AI = Arbeitszone Industrie`,
    other: `
      Pb = Pflanzenbauzone
      SL = Spitalzone Littenheid`,
  }),
  municipality(4696, "Tägerwilen", "Baureglement der Gemeinde Tägerwilen, Masstabelle", code(15524), "2017-05-09", {
    residential: `
      W1.4 = Wohnzone W1.4 (Gesamthöhe für Schrägdach): bmz1.4 h11
      W1.6 = Wohnzone W1.6 (Gesamthöhe für Schrägdach): bmz1.6 h11.5
      W2.3 = Wohnzone W2.3 (Gesamthöhe für Schrägdach): bmz2.3 h15`,
    mixed: `
      WA1.8 = Wohn- und Arbeitszone WA1.8 (Gesamthöhe für Schrägdach): bmz1.8 h12.5
      WA2.5 = Wohn- und Arbeitszone WA2.5 (Gesamthöhe für Schrägdach): bmz2.5 h15
      WA3.2 = Wohn- und Arbeitszone WA3.2 (Gesamthöhe für Schrägdach): bmz3.2 h18`,
    centre: `
      D = Dorfzone (Gesamthöhe für Schrägdach): h16
      Z = Zentrumszone (Gesamthöhe für Schrägdach): h18`,
    work: `
      A1 = Arbeitszone A1 (Gesamthöhe für Schrägdach): h17.5
      A2 = Arbeitszone A2 (Gesamthöhe für Schrägdach): h18.5`,
    other: `
      Gb = Gartenbauzone (Gesamthöhe für Schrägdach): h11.5
      SC = Spezialbauzone Chastel (Gesamthöhe für Schrägdach): h15`,
  }),
  municipality(4571, "Gachnang", "Baureglement der Politischen Gemeinde Gachnang, Ziff. 2.2", code(17623), "2026-01-01", {
    residential: `
      W1 = Wohnzone 1 (GFZ 0.55)
      W2b = Wohnzone 2b (GFZ 0.7)
      W3 = Wohnzone 3 (GFZ 1.0)`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2 (GFZ 0.75)
      WA3 = Wohn- und Arbeitszone 3 (GFZ 1.0)
      WAU = Wohn- und Arbeitszone Umnutzung`,
    centre: `
      D2 = Dorfzone 2
      D3 = Dorfzone 3`,
    work: `
      Aa = Arbeitszone a (Kleingewerbe, Dienstleistung)
      Ab = Arbeitszone b`,
    other: "Kh = Zone für kulturhistorische Bauten und Anlagen",
  }),
  municipality(4781, "Wängi", "Baureglement der Politischen Gemeinde Wängi, Art. 5", code(14059), "2019-05-01", {
    residential: `
      WE = Wohnzone E (GFZ 0.65)
      W2 = Wohnzone 2 (GFZ 0.70)
      W3 = Wohnzone 3 (GFZ 1.00)`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2 (GFZ 0.80)
      WA3 = Wohn- und Arbeitszone 3 (GFZ 1.00)`,
    centre: "D = Dorfzone",
    work: `
      Aa = Arbeitszone a
      Aa1 = Arbeitszone a1
      Ab = Arbeitszone b`,
    restricted: "We = Weilerzone",
  }),
  municipality(4546, "Schlatt (TG)", "Baureglement der Politischen Gemeinde Schlatt, Art. 5", code(15260), "2024-03-04", {
    residential: `
      W1 = Wohnzone 1 (GFZ 0.6)
      W2 = Wohnzone 2 (GFZ 0.8)`,
    mixed: "WA2 = Wohn- und Arbeitszone 2 (GFZ 0.8)",
    centre: `
      DKA = Dorfzone Klosterareal
      D2 = Dorfzone`,
    work: "A = Arbeitszone (Gesamthöhe für Flach- und Pultdach): h15",
    restricted: "WZ = Weilerzone",
    other: "FZ = Fischzuchtzone",
  }),
  municipality(4786, "Wilen (TG)", "Baureglement der Politischen Gemeinde Wilen, Art. 5", code(17152), "2020-01-01", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.65): h11
      W2b = Wohnzone W2b (GFZ 0.85): h11.5
      W3 = Wohnzone W3 (GFZ 1.05): h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.90): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.05): h15.5`,
    centre: "D = Dorfzone: f2 h13",
    work: "AG = Arbeitszone Gewerbe: h15",
  }),
  municipality(4724, "Eschlikon", "Baureglement der Gemeinde Eschlikon, Art. 5 und 8", code(16988), "2018-01-01", {
    residential: `
      W2a = Wohnzone W2a: bmz1.3 h11
      W2b = Wohnzone W2b: bmz1.6 h12
      W3 = Wohnzone W3: bmz2.2 h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (mit über 25 % Gewerbe BMZ 2.1, über 50 % BMZ 2.3): bmz1.7 h12.5
      WA2D = Wohn- und Arbeitszone WA2D (Gewerbeanteil nur für Dienstleistungen): bmz1.7 h12.5
      WA3 = Wohn- und Arbeitszone WA3 (mit über 25 % Gewerbe BMZ 2.7, über 50 % BMZ 3.2): bmz2.3 h15`,
    centre: "D = Dorfzone: h13.5",
    work: `
      AG1 = Arbeitszone AG1: h12
      AG2 = Arbeitszone AG2: h10.5
      AI = Arbeitszone Industrie: h18`,
    restricted: "Wz = Weilerzone: h12.5",
  }),
  municipality(4911, "Bürglen (TG)", "Baureglement der Politischen Gemeinde Bürglen, Art. 5", code(17929), "2026-03-01", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.65): h11
      W2b = Wohnzone W2b (GFZ 0.85): h11.5
      W3 = Wohnzone W3 (GFZ 1.0): h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.8): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.0): h15.5
      WA4 = Wohn- und Arbeitszone WA4 (GFZ 1.2): h18.5`,
    centre: `
      D2 = Dorfzone: f2 h13
      K2 = Kernzone Städtli: h13`,
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h20
      AI spez = Arbeitszone Spezialindustrie: h16`,
    other: "G spez = Spezialbauzone Sangen: h16",
  }),
  municipality(4411, "Egnach", "Baureglement der Politischen Gemeinde Egnach, Art. 5", code(16986), "2020-01-01", {
    residential: `
      W1 = Wohnzone W1 (GFZ 0.40): h8
      W2 = Wohnzone W2 (GFZ 0.80): h11.5
      W3 = Wohnzone W3 (GFZ 1.05): h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.85): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.05): h15.5`,
    centre: `
      D = Dorfzone: f2 h13
      Z3 = Zentrumszone Z3: f3 h15.5
      Z4 = Zentrumszone Z4: f4 h18.5`,
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h18`,
    restricted: "Wz = Weilerzone: h13",
    other: `
      TF = Tourismus- und Freizeitzone: h12.5
      Cp = Campingzone
      RsBA = Reitsportzone Bauten und Anlagen: h12.5
      SL = Spezialbauzone Luxburg (Umnutzung bestehender Bauten): h13`,
  }),
  municipality(4426, "Kesswil", "Baureglement der Politischen Gemeinde Kesswil, Art. 5", code(13760), "2021-09-01", {
    residential: `
      W1 = Wohnzone W1 (GFZ 0.50): h8
      W2a = Wohnzone W2a (GFZ 0.65): h11
      W2b = Wohnzone W2b (GFZ 0.80): h12`,
    mixed: "WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.80): h12.5",
    centre: "D2 = Dorfzone: f2 h13",
    work: `
      AG = Arbeitszone Gewerbe: h14
      AGb = Arbeitszone Gartenbau: h12
      SPHN1 = Spezialbauzone Produktion und Handel mit Nahrungsmitteln 1: h14
      SPHN2 = Spezialbauzone Produktion und Handel mit Nahrungsmitteln 2: h14`,
  }),
  municipality(4821, "Hüttwilen", "Baureglement der Politischen Gemeinde Hüttwilen, Art. 5", code(12296), "2017-08-01", {
    residential: "W2a = Wohnzone 2a (GFZ 0.6)",
    mixed: "WA2 = Wohn- und Arbeitszone 2 (GFZ 0.75)",
    centre: "D2 = Dorfzone 2",
    work: "Aa = Arbeitszone a",
    restricted: "We = Weilerzone",
    other: "Kh = Zone für kulturhistorische Bauten und Anlagen",
  }),
  municipality(4601, "Neunforn", "Baureglement der Politischen Gemeinde Neunforn, Art. 5", code(16981), "2024-11-05", {
    residential: `
      W1 = Wohnzone 1-geschossig (GFZ offen 0.60, halboffen 0.65): h8
      W2 = Wohnzone 2-geschossig (GFZ offen 0.60, halboffen 0.65): h9
      W2E = Wohnzone 2-geschossig Ebene (GFZ offen 0.60, halboffen 0.65): h7.5
      W2H = Wohnzone 2-geschossig Hang (GFZ offen 0.60, halboffen 0.65): h8.5`,
    centre: `
      DA = Dorfzone A (GFZ offen 0.80, halboffen 0.95): f2 h12.5
      DB = Dorfzone B (GFZ offen 0.60, halboffen 0.65): f2 h12.5`,
    work: "AG = Arbeitszone Gewerbe: bmz2.5 h13",
  }),
  municipality(4751, "Rickenbach (TG)", "Baureglement der Politischen Gemeinde Rickenbach, Art. 5", code(17055), "2019-09-16", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.65): h11
      W2b = Wohnzone W2b (GFZ 0.85): h11.5
      W3 = Wohnzone W3 (GFZ 1.05): h14.5
      W4 = Wohnzone W4 (GFZ 1.20): h17.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.90): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.05): h15.5
      WA4 = Wohn- und Arbeitszone WA4 (GFZ 1.20): h18.5
      Mü = Mühlezone`,
    centre: `
      D2 = Dorfzone D2: f2 h13
      D3 = Dorfzone D3: f3 h16`,
    work: `
      AG = Arbeitszone Gewerbe: h15
      DL = Dienstleistungszone: h17`,
  }),
  municipality(4941, "Märstetten", "Baureglement der Politischen Gemeinde Märstetten, Art. 5", code(13829), "2022-01-01", {
    residential: `
      E2H = Wohnzone E2H (ÜZ für Hauptbauten): uz.22 h11
      W2a = Wohnzone W2a (ÜZ für Hauptbauten): uz.22 h11
      W2b = Wohnzone W2b (ÜZ für Hauptbauten): uz.25 h11.5
      W3 = Wohnzone W3 (ÜZ für Hauptbauten): uz.23 h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (ÜZ für Hauptbauten, ab 30 % Gewerbe 0.27): uz.25 h12.5
      WA3 = Wohn- und Arbeitszone WA3 (ÜZ für Hauptbauten, ab 30 % Gewerbe 0.28): uz.26 h15.5`,
    centre: "D = Dorfzone: f2 h13",
    work: `
      AG = Arbeitszone Gewerbe: h13.5
      AI = Arbeitszone Industrie: h20`,
    restricted: "We = Weilerzone: h13",
  }),
  municipality(4851, "Salenstein", "Baureglement der Politischen Gemeinde Salenstein, Art. 5", code(16747), "2025-01-01", {
    residential: `
      W1 = Wohnzone W1 (GFZ 0.55): h8.5
      W2a = Wohnzone W2a (GFZ 0.70): h11.5`,
    mixed: "WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.85): h12",
    centre: "D = Dorfzone: h14.5",
    other: `
      SAb = Spezialbauzone Arenenberg: h14.5
      SKd = Spezialbauzone Kulturdenkmäler
      SSe = Spezialbauzone Sandegg: h14.5`,
  }),
  municipality(4641, "Altnau", "Baureglement der Gemeinde Altnau, Art. 5", code(13309), "2020-03-01", {
    residential: `
      W2 = Wohnzone W2: bmz1.8
      W3 = Wohnzone W3: bmz2.2`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (ab 30 % Gewerbe BMZ 2.1): bmz1.7
      WA3 = Wohn- und Arbeitszone WA3 (ab 30 % Gewerbe BMZ 2.5): bmz2`,
    centre: `
      D2 = Dorfzone: f2
      Z3 = Zentrumszone (ab 30 % Gewerbe BMZ 2.8): bmz2.5`,
    work: `
      AG = Arbeitszone Gewerbe
      AI = Arbeitszone Industrie
      AW = Arbeitszone Werft`,
    other: `
      Cp = Campingzone
      CSP = Campingzone für Spiel- und Sportanlagen
      IE = Intensiverholungszone`,
  }),
  municipality(4646, "Ermatingen", "Baureglement der Gemeinde Ermatingen, Art. 12 bis 21", code(16989), "2004-03-29", {
    residential: `
      W1S = Wohnzone eingeschossig am See: az.1
      W2 = Wohnzone zweigeschossig: az.45
      W2H = Wohnzone zweigeschossig in Hanglage: az.45
      W2HB = Wohnzone zweigeschossig in Hanglage Berg: az.35
      W3 = Wohnzone dreigeschossig: az.6`,
    mixed: `
      WG2 = Wohn- und Gewerbezone zweigeschossig: az.45
      WG3 = Wohn- und Gewerbezone dreigeschossig: az.6
      WGM = Wohn- und Gewerbezone Möbelfabrik (Neubauten mit mindestens 1/3 Gewerbe): az.7`,
    centre: "Dk = Dorfkernzone",
    work: "G = Gewerbezone",
    other: `
      AZW = Zone Ausbildungszentrum Wolfsberg
      VU = Zone Villa Ulmberg: az.35`,
  }),
  municipality(4561, "Felben-Wellhausen", "Baureglement der Gemeinde Felben-Wellhausen, Ziff. 2.2", code(14662), "2017-05-22", {
    residential: `
      W2b = Wohnzone 2b (GFZ 0.7)
      W3 = Wohnzone 3 (GFZ 1.0)`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2 (GFZ 0.75)
      WA3 = Wohn- und Arbeitszone 3 (GFZ 1.0)`,
    centre: "D3 = Dorfzone 3",
    work: `
      Aa = Arbeitszone a (Kleingewerbe, Dienstleistung)
      Ab = Arbeitszone b`,
    restricted: "We = Weilerzone",
    other: `
      Kh = Zone für kulturhistorische Bauten und Anlagen
      Ps = Zone für Pferdesport`,
  }),
  municipality(4864, "Steckborn", "Baureglement der Stadt Steckborn, Ziff. 2.2 (Masstabelle)", "https://www.steckborn.ch/_docn/4196308/Baureglement_01.01.2023.pdf", "2023-01-01", {
    residential: `
      W1 = Wohnzone W1 (GFZ 0.55, Gesamthöhe für Schrägdach): h9.5
      W2 = Wohnzone W2 (GFZ 0.75, Gesamthöhe für Schrägdach): h12.5
      W3 = Wohnzone W3 (GFZ 1.00, Gesamthöhe für Schrägdach): h15.5`,
    mixed: `
      WA1 = Wohn- und Arbeitszone WA1 (GFZ 0.55, Gesamthöhe für Schrägdach): h9.5
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.75, Gesamthöhe für Schrägdach): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.00, Gesamthöhe für Schrägdach): h15.5
      MF = Mischzone Feldbach: h13.5`,
    centre: `
      D1 = Dorfzone D1: h9.5
      D2 = Dorfzone D2: h12.5
      KA = Kernzone Altstadt`,
    work: "A = Arbeitszone: h13.5",
  }),
  municipality(4471, "Bischofszell", "Baureglement der Stadt Bischofszell, Anhang 1 (Masstabelle)", "https://bischofszell.tlex.ch/app/de/texts_of_law/7.1-1", "2023-02-10", {
    residential: `
      W2 = Wohnzone W2 (Gesamthöhe für Schrägdach): uz.24 h11.5
      W3 = Wohnzone W3 (Gesamthöhe für Schrägdach): uz.25 h14.5
      W4 = Wohnzone W4 (Gesamthöhe für Schrägdach): uz.24 h17.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (Gesamthöhe für Schrägdach): uz.24 h12
      WA3 = Wohn- und Arbeitszone WA3 (Gesamthöhe für Schrägdach): uz.25 h15.5
      WA4 = Wohn- und Arbeitszone WA4 (Gesamthöhe für Schrägdach): uz.24 h18.5`,
    centre: `
      Z3 = Zentrumszone Z3 (Gesamthöhe für Schrägdach): uz.32 h15.5
      Z4 = Zentrumszone Z4 (Gesamthöhe für Schrägdach): uz.32 h19
      KA = Kernzone Altstadt
      D = Dorfzone (ÜZ nur für Neubauten): uz.26 h13`,
    work: `
      AG = Arbeitszone Gewerbe: h13.5
      AIA = Arbeitszone Industrie A: h13.5
      AIB = Arbeitszone Industrie B: h25
      AGb = Arbeitszone Gartenbau (Gesamthöhe für Schrägdach): h9`,
    restricted: "Wz = Weilerzone (ÜZ nur für Neubauten): uz.26 h13",
  }),
  municipality(4643, "Bottighofen", "Baureglement der Gemeinde Bottighofen, Art. 4 (Masstabelle)", "https://www.bottighofen.ch/_doc/6441665", "2025-12-01", {
    residential: `
      WS = Wohnzone am See: bmz.5 h7
      W 1.0 = Wohnzone W 1.0: bmz1 h8
      W 1.6 = Wohnzone W 1.6: bmz1.6 h11
      W 2.2 = Wohnzone W 2.2: bmz2.2 h14`,
    mixed: `
      WA 1.8 = Wohn- und Arbeitszone WA 1.8 (BMZ ohne Gewerbe wie W 1.6): bmz1.8 h11
      WA 2.4 = Wohn- und Arbeitszone WA 2.4 (BMZ ohne Gewerbe wie W 2.2): bmz2.4 h14`,
    centre: `
      D 1.8 = Dorfzone D 1.8: bmz1.8 h13
      D 2.6 = Dorfzone D 2.6: bmz2.6 h16`,
    work: "AG = Arbeitszone Gewerbe: h15",
    other: `
      S-S = Spezialbauzone Schlössli: bmz2.4 h16
      S-H = Spezialbauzone Hafen: h10
      Gb = Gartenbauzone: bmz.8 h11`,
  }),
  municipality(4421, "Horn", "Baureglement der Gemeinde Horn, Masstabelle", "https://www.horn.ch/_docn/3387466/Baureglement_ab_01.01.2022.pdf", "2022-01-01", {
    residential: `
      W2 = Wohnzone W2: bmz1.8
      W3 = Wohnzone W3: bmz2.4
      W4 = Wohnzone W4: bmz3`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2: bmz1.8
      WA3 = Wohn- und Arbeitszone WA3: bmz2.4
      WA4 = Wohn- und Arbeitszone WA4: bmz3`,
    centre: `
      D2 = Dorfzone D2
      Z3 = Zentrumszone Z3
      Z4 = Zentrumszone Z4`,
    work: `
      AG = Arbeitszone Gewerbe
      AI = Arbeitszone Industrie`,
    other: `
      DF BH = Dienstleistungs- und Fremdenverkehrszone Bad Horn
      Sch = Spezialzone Schloss
      SP = Spezialzone für Pferdesport`,
  }),
  municipality(4476, "Erlen", "Baureglement der Gemeinde Erlen, Masstabelle", "https://www.erlen.ch/_docn/3522785/230_03_RG_Baureglement.pdf", "2021-02-01", {
    residential: `
      W 2a = Wohnzone W 2a (GFZ 0.65): h11
      W 2b = Wohnzone W 2b (GFZ 0.85): h11.5
      W 3 = Wohnzone W 3 (GFZ 1.00): h14.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.95): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5`,
    centre: "D 2 = Dorfzone D 2: h13",
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h20
      AGb = Arbeitszone Gartenbau: h14`,
    other: "G II = Golfplatzzone II (GFZ 0.90): h12.5",
  }),
  municipality(4951, "Wigoltingen", "Baureglement der Gemeinde Wigoltingen, Art. 5 (Masstabelle)", "https://www.wigoltingen.ch/_doc/5189806", "2024-07-01", {
    residential: `
      W2 = Wohnzone W2 (GFZ 0.65): f2
      W3 = Wohnzone W3 (GFZ 0.90): f3`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.95): f2
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.10): f3`,
    centre: "D2 = Dorfzone D2: f2",
    work: `
      Aa = Arbeitszone a: h18.5
      Ab = Arbeitszone b: h26.5
      SAMö = Spezielle Arbeitszone Mösli: h16`,
    other: "SPA = Spezialbauzone Schloss Altenklingen",
  }),
  municipality(4756, "Schönholzerswilen", "Baureglement der Gemeinde Schönholzerswilen, Art. 5 (Masstabelle)", "https://www.schoenholzerswilen.ch/_doc/6555920", "2026-01-01", {
    residential: "W2 = Wohnzone W2 (GFZ 0.8): h11",
    centre: "D2 = Dorfzone D2: h13",
    other: "SE = Spezialzone Energiegewinnung: h15",
  }),
  municipality(4611, "Thundorf", "Baureglement der Gemeinde Thundorf, Art. 5 (Masstabelle)", "https://www.thundorf.ch/_docn/2296964/BauR_Thundorf-3.2-2017.06.06_171127.pdf", "2026-09-15", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.6)
      W2b = Wohnzone W2b (GFZ 0.7)`,
    mixed: "WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.75)",
    centre: "D2 = Dorfzone D2 (GFZ 0.8)",
    work: `
      Aa = Arbeitszone a (Kleingewerbe und Dienstleistung)
      Ab = Arbeitszone b (Gartenbau)`,
    restricted: "Eh = Erhaltungszone",
    other: "Ps = Zone für Pferdesport",
  }),
  municipality(4511, "Zihlschlacht-Sitterdorf", "Baureglement der Gemeinde Zihlschlacht-Sitterdorf, Art. 5 (Masstabelle)", "https://www.zihlschlacht-sitterdorf.ch/public/upload/assets/588/Baureglement_2020.pdf?fp=1602593074361", "2020-10-01", {
    residential: `
      W2 = Wohnzone W2 (GFZ 0.70): h11
      W3 = Wohnzone W3 (GFZ 1.05): h14.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.90): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5`,
    centre: `
      D2 = Dorfzone D2: h13
      D3 = Dorfzone D3: h16`,
    work: `
      AG = Arbeitszone Gewerbe: h14
      AI = Arbeitszone Industrie: h16
      AGb = Arbeitszone Gartenbau: h8`,
    restricted: "Wz = Weilerzone: h13",
    other: "K = Klinikzone (GFZ 0.95): h13",
  }),
  municipality(4691, "Münsterlingen", "Baureglement der Gemeinde Münsterlingen, Art. 5 (Masstabelle)", "https://www.muensterlingen.ch/_docn/1802063/Baureglement.pdf", "2018-08-01", {
    residential: `
      W 0.8 = Wohnzone 0.8: bmz.8 h8.5
      W 1.2 = Wohnzone 1.2: bmz1.2 h11
      W 1.4 = Wohnzone 1.4: bmz1.4 h11
      W 1.6 = Wohnzone 1.6: bmz1.6 h11.5
      W 2.0 = Wohnzone 2.0: bmz2 h14.5`,
    mixed: `
      WA 1.6 = Wohn- und Arbeitszone 1.6: bmz1.6 h12
      WA 2.2 = Wohn- und Arbeitszone 2.2: bmz2.2 h15`,
    centre: "D = Dorfzone: bmz1.8 h13",
    work: "AG = Arbeitszone Gewerbe: bmz4.5 h14",
    other: `
      K1 = Klinikzone 1: bmz3 h14
      K2 = Klinikzone 2: bmz3 h14
      K3 = Klinikzone 3: bmz4.5 h17
      Ku = Kurzone: bmz2 h14`,
  }),
  municipality(4776, "Tobel-Tägerschen", "Baureglement der Gemeinde Tobel-Tägerschen, Art. 5 (Masstabelle)", "https://www.tobel-taegerschen.ch/userdata/assets/uploads/101-baureglement-mit-genehmigungsvermerk.pdf", "2023-01-01", {
    residential: `
      W2 = Wohnzone W2 (GFZ 0.80): h11.5
      W3 = Wohnzone W3 (GFZ 0.95): h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.80): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 0.95): h15.5`,
    centre: "D = Dorfzone (GFZ 0.95): h13",
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h16
      AT = Arbeitszone Tanklager
      SH = Spezialzone Holzverarbeitung: h16`,
    restricted: "Wz = Weilerzone: h13",
    other: "SK = Spezialzone Komturei: h12.5",
  }),
  municipality(4501, "Kradolf-Schönenberg", "Baureglement der Gemeinde Kradolf-Schönenberg, Art. 5 (Masstabelle)", code(17001), "2020-10-01", {
    residential: `
      W 2a = Wohnzone W 2a (GFZ 0.70): h11
      W 2b = Wohnzone W 2b (GFZ 0.85): h11.5
      W 3 = Wohnzone W 3 (GFZ 1.05): h14.5
      EW = Einfamilienhauszone Weitenau (GFZ 0.50): h8`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.95): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5`,
    centre: `
      D = Dorfzone: h13
      Z = Zentrumszone: h18.5`,
    work: "AG = Arbeitszone Gewerbe und Dienstleistungen: h16",
    restricted: "Wz = Weilerzone (GFZ 0.90): h13",
    other: "TA = Teigiarealzone: h18.5",
  }),
  municipality(4431, "Roggwil (TG)", "Baureglement der Gemeinde Roggwil, Art. 5 (Masstabelle)", code(17436), "2023-08-01", {
    residential: `
      W 2a = Wohnzone W 2a (GFZ 0.70): h11
      W 2b = Wohnzone W 2b (GFZ 0.85): h11.5
      W 3 = Wohnzone W 3 (GFZ 1.05): h14.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.90): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5`,
    centre: `
      D 2 = Dorfzone D 2: h13
      D 3 = Dorfzone D 3: h16`,
    work: `
      AG = Arbeitszone Gewerbe: h15
      AGb = Arbeitszone Gartenbau: h12`,
    restricted: "Wz = Weilerzone: h13",
  }),
  municipality(4921, "Bussnang", "Baureglement der Gemeinde Bussnang, Art. 5 (Masstabelle)", "https://www.bussnang.ch/images/pdf/baureglemente/BauRBussnang%20_06-05-2021.pdf", "2021-05-06", {
    residential: "W2 = Wohnzone W2 (GFZ 0.65): h11",
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.80): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.15): h15.5`,
    centre: "D2 = Dorfzone D2: h13",
    work: `
      AG = Arbeitszone Gewerbe: h16
      AI = Arbeitszone Industrie: h20`,
    restricted: "Wz = Weilerzone: h13",
  }),
  municipality(4841, "Pfyn", "Baureglement der Gemeinde Pfyn, Tabelle der Höchst- und Mindestmasse", "https://pfyn.ch/politik-und-verwaltung/verwaltung/bausekretariat", "2021-01-01", {
    residential: "W2 = Wohnzone W2: bmz1.5 h10",
    mixed: "WA2 = Wohn- und Arbeitszone WA2 (BMZ 2.1 ab 30 % Gewerbe): bmz1.9 h11",
    centre: `
      St3 = Kernzone Städtli: h12.5
      D2 = Dorfzone D2: h12.5`,
    work: `
      AG = Arbeitszone Gewerbe: bmz3 h13.5
      AI = Arbeitszone Industrie: bmz4 h16.5`,
    other: "Ps = Zone für Pferdesport: bmz3 h16",
  }),
  municipality(4816, "Homburg", "Baureglement der Gemeinde Homburg, Masstabelle", "https://www.homburg.ch/Download/F/39", "2024-07-01", {
    residential: "W2b = Wohnzone W2b (GFZ 0.70)",
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 0.75)
      WAB = Wohn- und Arbeitszone Bulgen (GFZ 0.75)`,
    centre: "D2 = Dorfzone D2",
    work: "Aa = Arbeitszone a (Kleingewerbe und Dienstleistung)",
    restricted: "We = Weilerzone",
    other: `
      Pf = Pflegeheimzone (GFZ 0.70)
      SL = Sonderbauzone Lagerung`,
  }),
  municipality(4441, "Salmsach", "Baureglement der Gemeinde Salmsach, Art. 5 (Masstabelle)", code(14758), "2023-07-17", {
    residential: `
      W 2a = Wohnzone W 2a (GFZ 0.65): h11
      W 2b = Wohnzone W 2b (GFZ 0.85): h11.5
      W 3 = Wohnzone W 3 (GFZ 1.05): h14.5
      W 4 = Wohnzone W 4 (GFZ 1.20): h17.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.85): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5
      WA 4 = Wohn- und Arbeitszone WA 4 (GFZ 1.20): h18.5`,
    centre: "D 2 = Dorfzone D 2: h13",
    work: "AG = Arbeitszone Gewerbe: h14",
    restricted: "Wz = Weilerzone: h13",
    other: "H = Heimzone: h17.5",
  }),
  municipality(4741, "Lommis", "Baureglement der Gemeinde Lommis, Art. 5 (Masstabelle)", "https://lommis.ch/wp-content/uploads/2025/06/Baureglement-in-Kraft-ab-01.07.2025.pdf", "2025-07-01", {
    residential: `
      W2 = Wohnzone W2 (GFZ 0.80): h11.5
      W3 = Wohnzone W3 (GFZ 1.20): h14.5`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2 (GFZ 1.05): h12.5
      WA3 = Wohn- und Arbeitszone WA3 (GFZ 1.45): h15.5`,
    centre: `
      D2 = Dorfzone D2: h13
      D3 = Dorfzone D3: h16`,
    work: "AG = Arbeitszone Gewerbe: h16",
  }),
  municipality(4416, "Hefenhofen", "Baureglement der Gemeinde Hefenhofen, Art. 5 (Masstabelle)", "https://www.hefenhofen.ch/fileadmin/hefenhofen/Onlineschalter/Bauverwaltung/Baureglement_2022.pdf", "2022-09-01", {
    residential: `
      W 2a = Wohnzone W 2a (GFZ 0.65): h11
      W 2b = Wohnzone W 2b (GFZ 0.85): h11.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.90): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.05): h15.5`,
    centre: "D = Dorfzone: h13",
    work: `
      AG = Arbeitszone Gewerbe: h14
      AI = Arbeitszone Industrie: h19`,
    restricted: "Wz = Weilerzone: h13",
  }),
  municipality(4406, "Dozwil", "Baureglement der Gemeinde Dozwil, Art. 5 (Masstabelle)", "https://www.dozwil.ch/documents/online-schalter/baureglement-2019.pdf", "2019-07-19", {
    residential: `
      E 2 = Wohnzone E 2 (GFZ 0.65): h10.5
      W 2 = Wohnzone W 2 (GFZ 0.85): h11.5`,
    mixed: `
      WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.90): h12.5
      WA 3 = Wohn- und Arbeitszone WA 3 (GFZ 1.00): h15`,
    centre: "D 2 = Dorfzone D 2: h13",
    work: "AG = Arbeitszone Gewerbe: h14",
  }),
  municipality(4446, "Sommeri", "Baureglement der Gemeinde Sommeri, Art. 5 (Masstabelle)", "https://sommeri.ch/wp-content/uploads/Baureglement-1.pdf", "2025-09-01", {
    residential: "W 2 = Wohnzone W 2 (GFZ 0.65): h11",
    mixed: "WA 2 = Wohn- und Arbeitszone WA 2 (GFZ 0.95): h12.5",
    centre: "D 2 = Dorfzone D 2: h13",
    work: "AG = Arbeitszone Gewerbe: h14",
    other: "SB = Spezialbauzone Therapie und Betreuung Bildungsstätte: h10.5",
  }),
  municipality(4791, "Wuppenau", "Baureglement der Gemeinde Wuppenau, Art. 5 (Masstabelle)", "https://www.wuppenau.ch/_doc/4302473", "2023-01-01", {
    residential: "W = Wohnzone (GFZ 0.80)",
    mixed: "WA = Wohn- und Arbeitszone (GFZ 0.85)",
    centre: "D = Dorfzone (GFZ 0.90)",
    work: "AG = Arbeitszone Gewerbe",
    restricted: "We = Weilerzone (GFZ 0.85)",
    other: "PS = Zone für Pferdesport",
  }),
]);
