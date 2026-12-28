import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.bl.ch/api/attachments/${id}`;

/**
 * "Bebauungsziffer" is an ÜZ and "Ausnützungsziffer" an AZ. The "Nutzungsziffer" (NZ) of some municipalities leaves out
 * attics and basements, so it is no AZ and is only named here.
 */
export const rules = byNumber([
  municipality(2829, "Liestal", "Zonenreglement Siedlung der Stadt Liestal, Art. 2", code(20976), "2024-04-16", {
    residential: `
      W2 = Wohnzone W2: f2 az.56
      W2a = Wohnzone W2a (0.74 bei einheitlichem Plan): f2 az.65
      Spezialzone Wohnen Bestand`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 az.6
      WG3 = Wohn- und Geschäftszone WG3: f3 az.8
      WG3a = Wohn- und Geschäftszone WG3a (Erzenbergstrasse): f3 az.8
      WG3b = Wohn- und Geschäftszone WG3b: f3 az.8
      WG3c = Wohn- und Geschäftszone WG3c: f3
      WG3d = Wohn- und Geschäftszone WG3d: f3 az.8
      WG4 = Wohn- und Geschäftszone WG4: f4 az.95`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2770, "Muttenz", "Zonenreglement Siedlung der Gemeinde Muttenz", code(5591), "2015-09-01", {
    residential: `
      W1 = Wohnzone W1: f1 az.35 uz.2
      W1a = Wohnzone W1a: f1 az.4 uz.25
      W2 = Wohnzone W2: f2 az.55 uz.28
      W2a = Wohnzone W2a: f2 az.65 uz.33
      W3 = Wohnzone W3: f3 az.78 uz.28
      W4 = Wohnzone W4: f4 az.85 uz.28`,
    mixed: `
      WG3 = Wohn- und Geschäftszone WG3: f3 az.78 uz.28
      WG4 = Wohn- und Geschäftszone WG4: f4 az.85 uz.3`,
    centre: "K = Kernzone",
    work: `
      G10 = Gewerbezone bis 10 m Höhe
      G13 = Gewerbezone bis 13 m Höhe
      G18 = Gewerbezone bis 18 m Höhe
      G26 = Gewerbezone bis 26 m Höhe
      I Süd = Industriezone Süd
      I Nord 1 = Industriezone Nord 1
      I Nord 2 = Industriezone Nord 2`,
  }),
  municipality(2769, "Münchenstein", "Zonenreglement Siedlung der Gemeinde Münchenstein, § 2", code(22718), "2025-02-25", {
    residential: `
      W1a = Wohnzone W1a: f1 uz.2
      W1b = Wohnzone W1b: f1 uz.17
      W2a = Wohnzone W2a: f2 uz.23
      W2b = Wohnzone W2b: f2 uz.21
      W3 = Wohnzone W3: f3 uz.25
      W4 = Wohnzone W4: f4 uz.25`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 uz.23
      WG3 = Wohn- und Geschäftszone WG3: f3 uz.25
      WG3+ = Wohn- und Geschäftszone WG3+: f3 uz.25
      WG4+ = Wohn- und Geschäftszone WG4+: f4 uz.25`,
    centre: `
      Z3a = Zentrumszone Z3a: f3 uz.3
      Z3b = Zentrumszone Z3b: f3 uz.4
      Z4 = Zentrumszone Z4: f4 uz.3`,
    work: `
      G10 = Gewerbezone G10
      G12 = Gewerbezone G12
      G15 = Gewerbezone G15
      G25 = Gewerbezone G25
      G30 = Gewerbezone G30
      J20 = Industriezone J20
      J25 = Industriezone J25`,
  }),
  municipality(2761, "Aesch (BL)", "Zonenreglement Siedlung der Gemeinde Aesch, § 21", code(9251), "2015-08-18", {
    residential: `
      W2a = Wohnzone W2a (NZ 28 %): f2 uz.16
      W2b = Wohnzone W2b (NZ 38 %): f2 uz.22
      W2c = Wohnzone W2c (NZ 38 %): f2 uz.22
      W3a = Wohnzone W3a (NZ 60 %): f3 uz.22`,
    mixed: `
      WG2a = Wohn- und Geschäftszone WG2a (NZ 38 %): f2 uz.22
      WG2b = Wohn- und Geschäftszone WG2b (NZ 60 %): f2 uz.35`,
    centre: `
      KA = Kernzone KA (NZ 105 %)
      KB = Kernzone KB (NZ 90 %)
      KC = Kernzone KC (NZ 75 %): f3 uz.27
      KD = Kernzone KD (NZ 60 %): f2 uz.35
      KE = Kernzone KE (NZ 60 %): f3 uz.35`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2784, "Dittingen", "Zonenreglement Siedlung der Gemeinde Dittingen, Ziff. 8", code(13518), "2009-02-17", {
    residential: "W2 = Wohnzone W2: f2 az.4",
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 az.5
      WG3 = Wohn- und Geschäftszone WG3: f3 az.6`,
    work: `
      G = Gewerbezone
      I = Industriezone`,
  }),
  municipality(2785, "Duggingen", "Zonenreglement Siedlung der Gemeinde Duggingen, Ziff. 5", code(5541), "2018-05-22", {
    residential: `
      W2a = Wohnzone W2a (NZ 36 %): f2 uz.23
      W2b = Wohnzone W2b (NZ 44 %): f2 uz.27`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2 (NZ 44 %): f2 uz.27",
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      G3 = Gewerbezone G3
      I = Industriezone`,
  }),
  municipality(2786, "Grellingen", "Zonenreglement Siedlung der Gemeinde Grellingen, Ziff. 9", code(14544), "2018-11-06", {
    residential: `
      W2a = Wohnzone W2a: f2 uz.25
      W2b = Wohnzone W2b: f2 uz.28
      W3 = Wohnzone W3: f3 uz.28`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 uz.3
      WG3 = Wohn- und Geschäftszone WG3: f3 uz.28
      WG3a = Wohn- und Geschäftszone WG3a: f3 uz.28`,
    work: "G = Gewerbezone",
  }),
  municipality(2891, "Niederdorf", "Zonenreglement Siedlung der Gemeinde Niederdorf, Art. 2", code(11397), "2014-03-18", {
    residential: `
      W2 = Wohnzone W2: f2 uz.26
      W3 = Wohnzone W3: f3 uz.21`,
    mixed: `
      WG3 = Wohn- und Geschäftszone WG3: f3 uz.26
      WG3-E = Wohn- und Geschäftszone WG3-E: f3 uz.26`,
    centre: "ZZ3 = Zentrumszone ZZ3: f3 uz.26",
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2793, "Zwingen", "Zonenreglement Siedlung der Gemeinde Zwingen, § 29", code(13521), "2016-11-01", {
    residential: `
      W1 = Wohnzone W1: f2 az.5
      W2 = Wohnzone W2: f2 az.6 uz.27
      W4 = Wohnzone W4`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 az.65
      WG2 mässig störend = Wohn- und Geschäftszone WG2 für mässig störende Betriebe: f2 az.65`,
    centre: `
      K = Kernzone
      Z = Zentrumszone: f4 az.75 uz.31`,
    work: `
      G1 = Gewerbezone G1
      G3 = Gewerbezone G3
      I1 = Industriezone I1`,
  }),
]);
