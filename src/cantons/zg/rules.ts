import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.zg.ch/api/attachments/${id}`;

export const rules = byNumber([
  municipality(1711, "Zug", "Bauordnung der Stadt Zug, § 36", code(1373), "2018-09-24", {
    residential: `
      W1 = Wohnzone 1: f1 az.25
      W2A = Wohnzone 2A: f2 az.4
      W2B = Wohnzone 2B: f2 az.5
      W2C = Wohnzone 2C: f2 az.5
      W3 = Wohnzone 3: f3 az.65
      W4 = Wohnzone 4: f4 az.75`,
    mixed: `
      WA2 = Wohn- und Arbeitszone 2: f2 az.6
      WA3 = Wohn- und Arbeitszone 3: f3 az.8
      WA4 = Wohn- und Arbeitszone 4: f4 az1
      WA5 = Wohn- und Arbeitszone 5: f5 az1.5
      WAA = Wohn- und Arbeitszone A: bmz4
      WAB = Wohn- und Arbeitszone B: bmz5`,
    centre: `
      KA = Kernzone A
      KB = Kernzone B: f4 az1.1
      KC = Kernzone C: f5 az2.1
      KD = Kernzone D: f3 az.7`,
    work: `
      AA = Arbeitszone: bmz8
      BsV TCZ = Bauzone mit speziellen Vorschriften Technologiecluster Zug`,
  }),
  municipality(1701, "Baar", "Bauordnung der Gemeinde Baar, § 44", code(317), "2016-03-01", {
    residential: `
      W2a = Wohnzone W2a: f2 az.3
      W2b = Wohnzone W2b: f2 az.5
      W3 = Wohnzone W3: f3 az.6`,
    mixed: `
      WA3 = Wohn- und Arbeitszone WA3: f3 az.6
      WA4 = Wohn- und Arbeitszone WA4: f4 az.9
      WA5 = Wohn- und Arbeitszone WA5: bmz5
      BsV = Bauzone mit speziellen Vorschriften`,
    centre: `
      KA = Kernzone A: f4 az1.25
      KB = Kernzone B
      OS = Ortsbildschutzzone`,
    work: `
      AA = Arbeitszone AA: bmz3
      AB = Arbeitszone AB: bmz4
      AC = Arbeitszone AC: bmz4
      AD = Arbeitszone AD: bmz5`,
  }),
  municipality(1708, "Steinhausen", "Bauordnung der Gemeinde Steinhausen, § 10", code(3005), "2026-04-02", {
    residential: `
      W2a = Wohnzone W2a: f2 min.25 az.45
      W2b = Wohnzone W2b: f2 min.4 az.65
      W3 = Wohnzone W3: f3 min.55 az.75
      W4 = Wohnzone W4: f4 min.65 az.85
      W5 = Wohnzone W5: f5 min.8 az1`,
    mixed: `
      WA3 = Wohn- und Arbeitszone WA3: f3 min.7 az1.15
      WA4 = Wohn- und Arbeitszone WA4: f4 min1 az1.4
      BsV H = Bauzone mit speziellen Vorschriften Hofgelände`,
    centre: "K = Kernzone (AZ 1.35, im Reglement steht zudem 1.00): f5 min.9 az1.35",
    work: `
      AA = Arbeitszone AA: min1.2 az2 h25
      AB = Arbeitszone AB: min1.2 az2 h25
      AC = Arbeitszone AC: az2 h25`,
  }),
  municipality(1706, "Oberägeri", "Bauordnung der Gemeinde Oberägeri, Art. 3", code(2984), "2025-05-22", {
    residential: `
      W1 = Wohnzone W1: f1 az.3
      W2a = Wohnzone W2a: f2 az.35
      W2b = Wohnzone W2b: f2 az.56
      W2c = Wohnzone W2c: f2 az.56
      W3 = Wohnzone W3: f3 az.7`,
    mixed: "WA3 = Wohn- und Arbeitszone WA3: f3 az.76",
    centre: `
      KA = Kernzone A: f3
      KB = Kernzone B: f3
      KU = Kernzone KU: f2`,
    work: `
      AA = Arbeitszone A: bmz4 h12.5
      AB = Arbeitszone B: h12`,
  }),
  municipality(1709, "Unterägeri", "Bauordnung der Gemeinde Unterägeri, Art. 3", code(2983), "2025-02-27", {
    residential: `
      W1a = Wohnzone W1a: f1 az.275
      W1b = Wohnzone W1b: f1 az.275
      W2a = Wohnzone W2a: f2 az.33
      W2b = Wohnzone W2b: f2 az.48
      W3 = Wohnzone W3: f3 az.65
      W4 = Wohnzone W4: f4 az.7`,
    mixed: `
      WA3 = Wohn- und Arbeitszone WA3: f3 az1.05
      WA4 = Wohn- und Arbeitszone WA4: f4 az1.05`,
    centre: `
      KA = Kernzone A: f3
      KB = Kernzone B: f3
      KC = Kernzone C: f4 az1.2`,
    work: "AA = Arbeitszone: bmz6.6 h14",
  }),
  municipality(1710, "Walchwil", "Bauordnung der Gemeinde Walchwil, § 12", code(3072), "2026-05-13", {
    residential: `
      W1 = Wohnzone W1 (+0.05 mit Dachgeschoss): f1 az.45
      W2 = Wohnzone W2 (+0.05 mit Dachgeschoss): f2 az.55
      W3 = Wohnzone W3: f3 az.7`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2: f2 home.55 az.75
      WA3 = Wohn- und Arbeitszone WA3: f3 home.7 az.9`,
    centre: "K = Kernzone: f2 az.9",
  }),
]);
