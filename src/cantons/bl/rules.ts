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
  municipality(2831, "Pratteln", "Zonenreglement Siedlung der Gemeinde Pratteln, Tabelle zu Art. 16–26", code(14765), "2018-05-08", {
    residential: `
      W1a = Wohnzone W1a (NZ 35 %): f2 uz.25
      W1b = Wohnzone W1b (NZ 40 %): f2 uz.25
      W2a = Wohnzone W2a (NZ 50 %): f2 uz.28
      W2b = Wohnzone W2b (NZ 55 %): f2 uz.28
      W3 = Wohnzone W3 (NZ 70 %): f3 uz.28`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2 (NZ 55 %): f2 uz.28
      WG3 = Wohn- und Geschäftszone WG3 (NZ 70 %): f3 uz.28`,
    centre: "K = Kernzone",
    work: `
      Ga = Gewerbezone Ga
      Gb = Gewerbezone Gb
      Gc = Gewerbezone Gc
      Gf = Gewerbezone Gf
      Gg = Gewerbezone Gg
      Gh = Gewerbezone Gh
      Gi = Gewerbezone Gi
      Ir = Industriezone Ir
      Is = Industriezone Is
      It = Industriezone It
      Iv = Industriezone Iv
      Iw = Industriezone Iw
      Ix = Industriezone Ix
      Iy = Industriezone Iy`,
  }),
  municipality(2763, "Arlesheim", "Zonenreglement Siedlung der Gemeinde Arlesheim, § 45.2", code(5585), "2017-07-04", {
    residential: `
      W1 = Wohnzone W1 (mit Flachdach 1 Geschoss mehr): f1 az.4
      W2 = Wohnzone W2 (mit Flachdach 1 Geschoss mehr): f2 az.59`,
    mixed: `
      WG3 = Wohn- und Geschäftszone WG3 (mit Flachdach 1 Geschoss mehr): f3 az.84
      WG4 = Wohn- und Geschäftszone WG4 (mit Flachdach 1 Geschoss mehr): f4 az.97`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      G3a = Gewerbezone G3a
      G3b = Gewerbezone G3b`,
  }),
  municipality(2825, "Füllinsdorf", "Zonenreglement Siedlung der Gemeinde Füllinsdorf, § 57", code(18554), "2023-06-20", {
    residential: `
      W1 = Wohnzone W1 (NZ 25 %): f1
      W2 = Wohnzone W2 (NZ 50 %): f2
      W3a = Wohnzone W3a (NZ 75 %): f3
      W3b = Wohnzone W3b (NZ 75 %): f3`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2 (NZ 50 %): f2
      WG3 = Wohn- und Geschäftszone WG3 (NZ 75 %): f3`,
    centre: "K2 = Kernzone K2 (NZ 65 %): f2",
    work: `
      G12 = Gewerbezone G12
      G15 = Gewerbezone G15
      G15a = Gewerbezone G15a
      G15b = Gewerbezone G15b`,
  }),
  municipality(2775, "Therwil", "Zonenreglement Siedlung der Gemeinde Therwil, Ziff. 2", code(14766), "2020-04-28", {
    residential: `
      W1 = Wohnzone W1: uz.21
      W2 = Wohnzone W2: uz.26
      W2a = Wohnzone W2a: uz.21
      W2b = Wohnzone W2b: uz.23
      W3 = Wohnzone W3: uz.23`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: uz.26
      WG3 = Wohn- und Geschäftszone WG3: uz.26`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2765, "Binningen", "Zonenreglement Siedlung der Gemeinde Binningen, Zonentabelle", code(18516), "2013-09-17", {
    residential: `
      W2a = Wohnzone W2a (GFZ 45 %): f2
      W2b = Wohnzone W2b (GFZ 75 %): f2
      W3 = Wohnzone W3 (GFZ 110 %): f3`,
    mixed: `
      WG3 = Wohn- und Geschäftszone WG3 (GFZ 110 %): f3
      WG4 = Wohn- und Geschäftszone WG4 (GFZ 120 %): f4`,
    centre: "Z = Zentrumszone",
    work: "G = Gewerbezone",
  }),
  municipality(2861, "Sissach", "Zonenreglement Siedlung der Gemeinde Sissach, Ziff. 5", code(9221), "2003-12-13", {
    residential: `
      W1 = Wohnzone W1 (NZ 23 %): f1 uz.28
      W1a = Wohnzone W1a (NZ 25 %): f1 uz.28
      W2 = Wohnzone W2 (NZ 45 %): f2 uz.28
      W2a = Wohnzone W2a (NZ 49 %): f2 uz.28`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2 (NZ 45 %): f2 uz.28
      WG3 = Wohn- und Geschäftszone WG3 (NZ 60 %): f3 uz.28`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2884, "Diegten", "Zonenreglement Siedlung der Gemeinde Diegten, Ziff. 5", code(14916), "2021-06-29", {
    residential: `
      W1a = Wohnzone W1a (NZ 23 %): f1 uz.26
      W1b = Wohnzone W1b (NZ 25 %): f1 uz.3
      W2 = Wohnzone W2 (NZ 44 %): f2 uz.26`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2 (NZ 47 %): f2 uz.26",
    centre: "K = Kernzone",
    work: "G1 = Gewerbezone G1",
  }),
  municipality(2792, "Wahlen", "Zonenreglement Siedlung der Gemeinde Wahlen, Art. 33", code(5587), "2013-03-12", {
    residential: "W2 = Wohnzone W2: f2 uz.25",
    mixed: "WG2 = Wohn- und Geschäftszone WG2: f2 uz.25",
    centre: "K = Kernzone",
  }),
  municipality(2767, "Bottmingen", "Zonenreglement Siedlung der Gemeinde Bottmingen, D/1.1", code(1464), "2004-11-30", {
    residential: `
      W2a = Wohnzone W2a: f2 uz.2
      W2b = Wohnzone W2b: f2 uz.23
      W3 = Wohnzone W3: f3 uz.22`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 uz.25
      WG2a = Wohn- und Geschäftszone WG2a: f2 uz.25
      WG3 = Wohn- und Geschäftszone WG3: f3 uz.22
      WG3a = Wohn- und Geschäftszone WG3a: f3 uz.22`,
    work: "G = Gewerbezone",
  }),
  municipality(2787, "Laufen", "Zonenreglement Siedlung der Gemeinde Laufen, Art. 3", code(13767), "2019-05-28", {
    residential: `
      W2a = Wohnzone W2a (GFZ 0.40): f2
      W2b = Wohnzone W2b (GFZ 0.50): f2
      W3 = Wohnzone W3 (GFZ 0.75): f3`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2 (GFZ 0.50): f2",
    centre: `
      Z1 = Zentrumszone 1 (GFZ 0.90): f3
      Z2 = Zentrumszone 2 (GFZ 1.20): f4`,
    work: `
      G = Gewerbezone
      J1 = Industriezone 1
      J2 = Industriezone 2
      J3 = Industriezone 3
      GS = Zone für das steinverarbeitende Gewerbe`,
  }),
  municipality(2828, "Lausen", "Zonenreglement Siedlung der Gemeinde Lausen, § 25", code(21572), "2022-03-29", {
    residential: `
      W1 = Wohnzone W1: az.48 uz.27
      W2 = Wohnzone W2: az.65 uz.27
      W3 = Wohnzone W3: az.75 uz.25`,
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: az.7 uz.27
      WG3 = Wohn- und Geschäftszone WG3: az.8 uz.25`,
    centre: `
      Z = Zentrumszone: az.85 uz.24
      K = Kernzone: uz.35
      K I = Kernzone Ergänzung I: az.33 uz.22
      K II = Kernzone Ergänzung II: az.8 uz.25
      K III = Kernzone Ergänzung III: az.65 uz.27`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      I1 = Industriezone I1`,
  }),
  municipality(2823, "Bubendorf", "Zonenreglement Siedlung der Gemeinde Bubendorf, Ziff. 3", code(17614), "2021-06-22", {
    residential: `
      W1 = Wohnzone W1: uz.28
      W2 = Wohnzone W2: uz.28
      W2a = Wohnzone W2a: uz.25`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2: uz.28",
    centre: "K2 = Kernzone K2: uz.4",
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      G3 = Gewerbezone G3`,
  }),
  municipality(2788, "Liesberg", "Zonenreglement Siedlung der Gemeinde Liesberg, § 3", code(11414), "2017-05-30", {
    residential: "W2 = Wohnzone W2: f2 az.45",
    mixed: "WG2 = Wohn- und Geschäftszone WG2: f2 az.45",
    centre: "Dorfkern (eigener Teilzonenplan)",
    work: `
      G = Gewerbezone
      I = Industriezone`,
  }),
  municipality(2893, "Reigoldswil", "Zonenreglement Siedlung der Gemeinde Reigoldswil, Art. 2", code(19165), "2024-09-17", {
    residential: `
      W1 = Wohnzone W1: uz.3
      W2 = Wohnzone W2: uz.3`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2: uz.3",
    centre: `
      K2 = Kernzone K2: f2 uz.5
      K3 = Kernzone K3: f3 uz.5`,
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2
      G3 = Gewerbezone G3`,
  }),
  municipality(2822, "Augst", "Zonenreglement Siedlung der Gemeinde Augst, D 1.1", code(14645), "2020-05-05", {
    residential: "W2 = Wohnzone W2: f2 uz.24",
    mixed: `
      WG2 = Wohn- und Geschäftszone WG2: f2 uz.25
      WG3 = Wohn- und Geschäftszone WG3: f3 uz.25`,
    centre: "K2 = Kernzone K2: f2 uz.35",
    work: `
      G1 = Gewerbezone G1
      G2 = Gewerbezone G2`,
  }),
  municipality(2883, "Bretzwil", "Zonenreglement Siedlung der Gemeinde Bretzwil, Art. 2", code(18740), "2024-02-27", {
    residential: `
      W1 = Wohnzone W1: uz.25
      W2 = Wohnzone W2: uz.27`,
    mixed: "WG2 = Wohn- und Geschäftszone WG2: uz.28",
    centre: "K2 = Kernzone K2: f2 uz.38",
    work: "G1 = Gewerbezone G1",
  }),
]);
