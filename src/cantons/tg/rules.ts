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
]);
