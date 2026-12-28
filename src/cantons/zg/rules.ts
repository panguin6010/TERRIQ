import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.zg.ch/api/attachments/${id}`;
/** The town's own collection of laws. The link always shows the building code in force. */
const law = (town: string) => `https://${town}.tlex.ch/app/de/texts_of_law/7.1-1`;

export const rules = byNumber([
  municipality(1711, "Zug", "Bauordnung der Stadt Zug, § 36", law("zug"), "2023-11-03", {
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
  municipality(1701, "Baar", "Bauordnung der Gemeinde Baar, Art. 44", law("baar"), "2025-03-27", {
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
  municipality(1702, "Cham", "Bauordnung der Einwohnergemeinde Cham, § 11", law("cham"), "2026-10-27", {
    residential: `
      W1 = Wohnzone W1: f1 az.45
      W2 = Wohnzone W2: f2 az.5
      W3 = Wohnzone W3 (0.90 mit preisgünstigen Wohnungen): f3 az.7
      W4 = Wohnzone W4 (0.95 mit preisgünstigen Wohnungen): f4 az.75
      BsV2 LI = Bauzone Strukturerhaltung Lindencham: f2 az.5
      BsV2 LÖ = Bauzone Strukturerhaltung Löbern: f2 az.5
      BsV2 RI = Bauzone Strukturerhaltung Rigistrasse: f3 az.7
      BsV2 EN = Bauzone Strukturerhaltung Enikon (Schällenmatt): f3 az.7
      BsV2 SE = Bauzone Strukturerhaltung Seestrasse: f2 az.5
      BsV2 AL = Bauzone Strukturerhaltung Alpenblick: az.7`,
    mixed: `
      WA3 = Wohn- und Arbeitszone WA 3: f3 home.7 az.9
      WA4 = Wohn- und Arbeitszone WA 4: f4 home.75 az.95
      WA5 = Wohn- und Arbeitszone WA 5: f5 home1.5 az1.7
      WA Papieri = Wohn- und Arbeitszone WA Papieri: az1.4
      WA Pavatex = Wohn- und Arbeitszone WA Pavatex: az2.3
      BsV1 = Bauzone für historische Bauten und Anlagen`,
    centre: "K = Kernzone: f4 az1.15",
    work: `
      A Städtler Allmend = Arbeitszone Städtler Allmend: bmz7
      A Langacher = Arbeitszone Langacher: bmz5`,
  }),
  municipality(1703, "Hünenberg", "Bauordnung der Gemeinde Hünenberg, Art. 16", law("huenenberg"), "2025-01-07", {
    residential: `
      W1 = Wohnzone 1: f1 az.2
      W2a = Wohnzone 2a (2. Geschoss nur als Dachgeschoss): f2 az.35
      W2b = Wohnzone 2b: f2 az.35
      W3 = Wohnzone 3: f3 az.45
      W4 = Wohnzone 4: f4 az.55`,
    mixed: `
      WA = Wohn- und Arbeitszone: f3 az.45
      WA Rothus = Wohn- und Arbeitszone Rothus: f3 bmz2.7
      SL = Bauzone mit speziellen Vorschriften Langrüti`,
    centre: `
      K = Kernzone: f4 az.66
      K Dorfstrasse = Kernzone Dorfstrasse 6-39: f3 az.6
      K2 = Kernzone 2`,
    work: `
      AA = Arbeitszone A: bmz3.5
      AB = Arbeitszone B: bmz2.7
      AC = Arbeitszone C: bmz4.4
      AD = Arbeitszone D: bmz4.8`,
  }),
  municipality(1704, "Menzingen", "Bauordnung der Gemeinde Menzingen, Massvorschriften für Zonen", law("menzingen"), "2017-04-05", {
    residential: `
      W2 = Wohnzone W2: f2 az.4
      W3 = Wohnzone W3: f3 az.5
      W4 = Wohnzone W4: f4 az.6`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2: f2 home.4 az.5
      WA3 = Wohn- und Arbeitszone WA3: f3 home.5 az.6
      WA4 = Wohn- und Arbeitszone WA4: f4 home.6 az.7
      WA5 = Wohn- und Arbeitszone WA5: f4 bmz3.5`,
    centre: `
      KA = Kernzone A: f3
      KB = Kernzone B: f4 home.7 az.85
      KC = Kernzone C: f2 home.4 az.5`,
    work: "AA = Arbeitszone: f2",
  }),
  municipality(1705, "Neuheim", "Bauordnung der Gemeinde Neuheim, Art. 11", law("neuheim"), "2026-07-06", {
    residential: `
      W2 = Wohnzone 2: f2 az.6 h11.9
      W3 = Wohnzone 3: f3 min.6 az.8 h14.9
      BsV Wi = Bauzone Strukturerhaltung Windenboden: f2 az.5 h11.9`,
    mixed: `
      WA3 = Wohn- und Arbeitszone 3 (0.90 ab 10 % Gewerbe): f3 min.6 az.8 h15.4
      WA4 = Wohn- und Arbeitszone 4: bmz5 h18`,
    centre: `
      KA = Kernzone A (1.15 ab 10 % Gewerbe): f3 min.8 az1.05 h15.4
      KB = Kernzone B (1.25 ab 10 % Gewerbe): f3 min.8 az1.15 h15.4`,
    work: `
      AA = Arbeitszone A: bmz5 h18
      AB = Arbeitszone B: bmz5 h18`,
  }),
  municipality(1707, "Risch", "Bauordnung der Gemeinde Risch, Art. 7", law("risch"), "2026-06-25", {
    residential: `
      W-A = Wohnzone A: az.23 h9
      W-B = Wohnzone B: az.3 h9
      W-C = Wohnzone C: az.45 h9
      W-D = Wohnzone D: az.6 h9
      W-E = Wohnzone E: az.73 h12
      W-F = Wohnzone F: az.81 h15`,
    mixed: `
      WAr = Wohn- und Arbeitszone (14 m mit Gewerbe im Erdgeschoss): az.87 h14
      WAr-SO = Wohn- und Arbeitszone Suurstoffi Ost
      WAr-SW = Wohn- und Arbeitszone Suurstoffi West`,
    centre: `
      KA = Kernzone: h17.3
      KC = Kernzone Chäsimatt: h33
      KB = Kernzone Bahnhof Süd (zwei Hochhäuser bis 50 m und 70 m): h26.5`,
    work: "AD = Arbeits- und Dienstleistungszone: h20",
  }),
]);
