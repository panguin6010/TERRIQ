import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/**
 * Bern sets the storeys in a second plan (Bauklassenplan), so each zone is listed once per Bauklasse.
 * Many codes limit façade or eaves heights only; those are not total heights (Gesamthöhe), so they are left out.
 */
export const rules = byNumber([
  municipality(351, "Bern", "Bauordnung der Stadt Bern (SSSB 721.1, Stand 28.03.2024, gelesen in einer Kopie), Art. 18–28 und 45–46",
    "https://habitatmobilite.ch/wp-content/uploads/2024/07/Bauordnung-der-Stadt-Bern_2024.pdf", "2024-03-28", {
    residential: `
      W, BK 2 = Wohnzone W, Bauklasse 2: f2
      W, BK 3 = Wohnzone W, Bauklasse 3: f3
      W, BK 4 = Wohnzone W, Bauklasse 4: f4
      W, BK 5 = Wohnzone W, Bauklasse 5: f5
      W, BK 6 = Wohnzone W, Bauklasse 6: f6
      W, BK E = Wohnzone W, Bauklasse E (Bestand)`,
    mixed: `
      WG, BK 2 = Gemischte Wohnzone WG, Bauklasse 2: f2
      WG, BK 3 = Gemischte Wohnzone WG, Bauklasse 3: f3
      WG, BK 4 = Gemischte Wohnzone WG, Bauklasse 4: f4
      WG, BK 5 = Gemischte Wohnzone WG, Bauklasse 5: f5
      WG, BK 6 = Gemischte Wohnzone WG, Bauklasse 6: f6
      WG, BK E = Gemischte Wohnzone WG, Bauklasse E (Bestand)`,
    centre: `
      K, BK 2 = Kernzone K, Bauklasse 2: f2
      K, BK 3 = Kernzone K, Bauklasse 3: f3
      K, BK 4 = Kernzone K, Bauklasse 4: f4
      K, BK 5 = Kernzone K, Bauklasse 5: f5
      K, BK 6 = Kernzone K, Bauklasse 6: f6
      K, BK E = Kernzone K, Bauklasse E (Bestand)
      Obere Altstadt
      Untere Altstadt
      Gewerbe- und Wohngebiet Matte`,
    work: `
      D = Dienstleistungszone D (Geschosse nach Bauklassenplan)
      IG = Industrie- und Gewerbezone IG (Höhe nach Bauklassenplan)`,
  }),
  municipality(942, "Thun", "Baureglement der Stadt Thun, Art. 41–42",
    "https://www.thun.ch/_docn/6548405/72.01_Baureglement_2022_(Stand_10.10.2025).pdf", "2025-10-10", {
    residential: `
      W2 = Wohnen W2
      W3 = Wohnen W3
      W4 = Wohnen W4`,
    mixed: `
      WA3 = Wohnen/Arbeiten WA3
      WA4 = Wohnen/Arbeiten WA4
      WA5 = Wohnen/Arbeiten WA5`,
    centre: "A = Altstadtgebiete",
    work: "A = Arbeiten",
  }),
  municipality(329, "Langenthal", "Baureglement der Stadt Langenthal, Art. 31",
    "https://www.langenthal.ch/_docn/6571589/5_1_R_Baureglement_mit_revidiertem_Anhang_I_und_II,_Referenz_07.01.2026_in_Kraft_ab_19.12.2025.pdf", "2025-12-19", {
    residential: `
      W2/A = Wohnzone W2/A: az.3
      W2/B = Wohnzone W2/B: az.4
      W2/C = Wohnzone W2/C: az.5
      W3 = Wohnzone W3: az.65
      W4 = Wohnzone W4: az.8`,
    mixed: `
      MZ2 = Mischzone MZ 2: az.6
      MZ3 = Mischzone MZ 3: az.8`,
    centre: "K = Kernzone (Zonen mit Planungspflicht)",
    work: `
      Aa = Arbeitszone Aa
      Ab = Arbeitszone Ab
      Ac = Arbeitszone Ac`,
  }),
  municipality(362, "Ittigen", "Baureglement der Gemeinde Ittigen (Publikumsversion vom 12.08.2025), Art. 211–212",
    "https://www.ittigen.ch/_docn/6680228/Baureglement_Gemeinde_Ittigen,_Publikumsversion_vom_12._August_2025.pdf", "2025-08-07", {
    residential: `
      W2 = Wohnzone W2 (GFZo 0.65): f2
      W3 = Wohnzone W3 (GFZo 0.85): f3
      W spez = Wohnzone spez (nach Bestand)`,
    mixed: `
      MA2 = Mischzone A2 (GFZo 0.75): f2
      MA3 = Mischzone A3 (GFZo 0.90): f3
      MA spez = Mischzone A spez (nach Bestand)
      MB spez = Mischzone B spez (nach Bestand)`,
    work: `
      A3 = Arbeitszone 3
      A4 = Arbeitszone 4`,
  }),
  municipality(551, "Urtenen-Schönbühl", "Baureglement der Einwohnergemeinde Urtenen-Schönbühl (Fassung April 2018), Art. 50",
    "https://www.urtenen-schoenbuehl.ch/_docn/1638260/Baureglement_04.2018.pdf", "2006-03-23", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3 min.5 az.7
      W4 = Wohnzone W4: f4 min.6 az.8`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2
      WG3 = Wohn- und Gewerbezone WG3: f3 min.6 az.8`,
    centre: `
      K = Kernzone: f3 az1.4
      LDZ = Ländliche Dorfzone: f2`,
    work: `
      ArbZ1 = Arbeitszone 1
      ArbZ2 = Arbeitszone 2`,
  }),
  municipality(321, "Aarwangen", "Baureglement der Einwohnergemeinde Aarwangen, Art. 212",
    "https://www.aarwangen.ch/_doc/4994764", "2024-01-12", {
    residential: `
      W1 = Wohnzone W1: f2
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3`,
    mixed: `
      ME = Mischzone ME (nach Bestand)
      M2 = Mischzone M2: f2
      M3 = Mischzone M3: f3`,
    centre: "MK = Mischzone Kern: f3",
    work: `
      AG = Arbeitszone Gewerbe: f3
      AI = Arbeitszone Industrie`,
  }),
  municipality(612, "Konolfingen", "Baureglement der Einwohnergemeinde Konolfingen vom 23.05.2007 mit Änderungen bis 2018, Art. 12",
    "https://www.konolfingen.ch/files/Verwaltung/Reglemente-Verordnungen/Baureglement-Konolfingen.pdf", "2020-01-17", {
    residential: `
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3
      W4 = Wohnzone W4: f4`,
    mixed: `
      M2 = Mischzone M2: f2
      M3 = Mischzone M3: f3
      M4 = Mischzone M4: f4`,
    centre: "DU = Dorfzone Ursellen (nach Bestand)",
    work: `
      A1 = Arbeitszone A1
      A2 = Arbeitszone A2`,
  }),
  municipality(412, "Kirchberg (BE)", "Baureglement 2020 der Gemeinde Kirchberg BE, Art. 39",
    "https://www.kirchberg-be.ch/_doc/2955799", "2020-10-02", {
    residential: `
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3
      W4 = Wohnzone W4: f4
      W6 = Wohnzone W6: f6`,
    centre: `
      D2 = Dorfzone D2: f2
      D3 = Dorfzone D3: f3
      K3 = Kernzone K3: f3
      K5 = Kernzone K5: f5`,
    work: "I 22 = Industriezone I 22: h22",
  }),
  municipality(929, "Hilterfingen", "Baureglement der Gemeinde Hilterfingen, Art. 211–212",
    "https://admin.hilterfingen.ch/assets/content/Themen/Reglemente/Baurechtliche-Grundordnung-Gemeindebaureglement-2013.pdf", "2014-10-09", {
    residential: `
      E1 = Wohnzone E1 (GFZo 0.35): f1
      E1/Holz = Wohnzone E1/Holz (GFZo 0.35): f1
      E2 = Wohnzone E2 (GFZo 0.45): f2
      W2 = Wohnzone W2 (GFZo 0.55): f2
      W3 = Wohnzone W3 (GFZo 0.80): f3
      W4 = Wohnzone W4 (GFZo 1.00): f4`,
    mixed: `
      M2 = Mischzone M2 (GFZo 0.65): f2
      M3 = Mischzone M3 (GFZo 0.85): f3`,
    centre: `
      MK1 = Mischzone Kern 1 (Hilterfingen)
      MK2 = Mischzone Kern 2 (Hünibach)`,
  }),
  municipality(934, "Oberhofen am Thunersee", "Baureglement der Einwohnergemeinde Oberhofen am Thunersee, Art. 211–212",
    "https://www.oberhofen.ch/images/files/Reglemente-und-Verordnungen/Bau/AGR-Gemeindebaureglement.pdf", "2024-07-25", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3`,
    mixed: "M2 = Mischzone M2: f2",
  }),
  municipality(576, "Grindelwald", "Baureglement der Einwohnergemeinde Grindelwald (Stand 20.10.2025), Art. 211–212",
    "https://www.gemeinde-grindelwald.ch/wp-content/uploads/2025/10/Baureglement-Arbeitsversion-definitive-Version.pdf", "2025-08-27", {
    residential: `
      W2 = Wohnzone W2
      W3 = Wohnzone W3`,
    mixed: `
      WA2 = Wohn- und Arbeitszone WA2
      WA3 = Wohn- und Arbeitszone WA3`,
    centre: `
      K = Kernzone K
      EK = Erweiterte Kernzone EK`,
    work: "A = Arbeitszone A",
  }),
  municipality(361, "Zollikofen", "Baureglement der Einwohnergemeinde Zollikofen (Stand Nachtrag VII), Ziff. 2.2.1",
    "https://www.zollikofen.ch/_doc/5181706", "2024-05-06", {
    residential: `
      W2 = Wohnzone W2: f2 h10.3
      W3 = Wohnzone W3: f3 h12.5
      W4 = Wohnzone W4: f4 h15.5`,
    mixed: `
      M2 = Mischzone M2: f2 h10.3
      M3 = Mischzone M3: f3 h13.5
      M4 = Mischzone M4: f4 h16.5
      MZ = Mischzone MZ: f5 h19.5`,
    work: `
      A1 = Arbeitszone A1: h14.5
      A2 = Arbeitszone A2: h17.5
      A3 = Arbeitszone A3: h20.5`,
  }),
  municipality(981, "Niederbipp", "Baureglement der Einwohnergemeinde Niederbipp, Art. 2 (ohne das frühere Gemeindegebiet Wolfisberg)",
    "https://www.niederbipp.ch/_doc/711232", "2012-12-10", {
    residential: `
      W1 = Wohnzone W1: f1 h11
      W2k = Wohnzone W2k: f2 h12.5
      W2g = Wohnzone W2g: f2 h14
      W3 = Wohnzone W3: f3 h16`,
    mixed: `
      M2 = Mischzone M2: f2 h14
      M3 = Mischzone M3: f3 h16`,
    centre: `
      KA = Kernzone A: f4 h20
      KB = Kernzone B: f3 h16`,
    work: `
      A = Arbeitszone: h16
      I = Industriezone: h22`,
  }),
  municipality(358, "Stettlen", "Baureglement der Einwohnergemeinde Stettlen, Art. 1 und 2",
    "https://www.stettlen.ch/_doc/5256949", "2019-04-18", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2
      WG3 = Wohn- und Gewerbezone WG3: f3`,
    centre: "DK = Dorfkernzone",
    work: "GI2 = Arbeitszone GI2",
    other: "BD = Bestandeszone Deisswil",
  }),
  municipality(745, "Port", "Baureglement der Einwohnergemeinde Port, Art. 4",
    "https://www.port.ch/_doc/2123027", "2019-03-04", {
    residential: `
      W2 = Wohnzone W2: f2
      W3A = Wohnzone W3A: f3
      W3B = Wohnzone W3B: f3
      W4 = Wohnzone W4: f4`,
    mixed: `
      M2 = Mischzone M2: f2
      M3 = Mischzone M3: f3
      M4 = Mischzone M4: f4`,
    centre: "K = Kernzone: f3",
    work: "A = Arbeitszone",
  }),
  municipality(608, "Grosshöchstetten", "Baureglement der Einwohnergemeinde Grosshöchstetten, Art. 10; für Schlosswil: Baureglement Schlosswil, Art. 212 (Zonen W2N, M2)",
    "https://www.grosshoechstetten.ch/_doc/2763248", "2014-12-05", {
    residential: `
      W2 = Wohnzone W2: f2
      W2 Hang = Wohnzone W2 Hang: f2
      W2N = Wohnzone Nest (Schlosswil): f2 h7.5
      W3 = Wohnzone W3: f3`,
    mixed: `
      WG3 = Wohn- und Gewerbezone WG3: f3
      M2 = Mischzone M2 (Schlosswil): f2`,
    centre: "K = Kernzone: f2",
    work: "G = Gewerbezone",
  }),
  municipality(573, "Brienz (BE)", "Baureglement der Einwohnergemeinde Brienz, Art. 39",
    "https://www.brienz.ch/_doc/1171744", "2014-04-29", {
    residential: `
      W2 = Wohnzone W2: f2
      W2P = Wohnzone W2P: f2`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2
      WG3 = Wohn- und Gewerbezone WG3: f3`,
    centre: "DK = Dorfkernzone: f2",
    work: "IG = Industrie- und Gewerbezone: f3",
  }),
  municipality(751, "Täuffelen", "Baureglement der Einwohnergemeinde Täuffelen, Art. 3 und 4",
    "https://www.taeuffelen.ch/_doc/7134850", "2026-02-06", {
    residential: `
      W1 = Wohnzone W1: f1
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3`,
    mixed: `
      M2 = Mischzone M2: f2
      M2 A = Mischzone M2 A: f2
      M3 = Mischzone M3: f3
      M3 A = Mischzone M3 A: f3`,
    work: "A = Arbeitszone",
    other: "G = Gartenbauzone",
  }),
  municipality(884, "Toffen", "Baureglement der Einwohnergemeinde Toffen, Art. 5",
    "https://www.toffen.ch/_doc/5578711", "2016-10-04", {
    residential: "W2 = Wohnzone W2: f2",
    mixed: `
      MA2 = Mischzone A2: f2
      MA3 = Mischzone A3: f3
      MB3 = Mischzone B3: f3`,
    work: "A = Arbeitszone",
  }),
  municipality(307, "Meikirch", "Baureglement der Einwohnergemeinde Meikirch, Art. 38",
    "https://www.meikirch.ch/_doc/3953224", "2014-03-01", {
    residential: `
      W1 = Wohnzone W1: f1 az.3
      W2 = Wohnzone W2: f2 az.5`,
    mixed: "WG2 = Wohn- und Gewerbezone WG2: f2 az.6",
    centre: "DK = Dorfkernzone",
    other: "Erhaltungszone Altgrächwil",
  }),
  municipality(792, "Lenk", "Baureglement der Einwohnergemeinde Lenk, Art. 2",
    "https://www.lenkgemeinde.ch/_doc/6220384", "2025-02-07", {
    residential: `
      W2 = Wohnzone W2 (GFZo 0.55): f2
      W2A = Wohnzone W2A (GFZo 0.35): f2
      W3 = Wohnzone W3 (GFZo 0.75): f3`,
    mixed: "M3 = Mischzone M3 (GFZo 0.75): f3",
    centre: "K = Kernzone: f3",
    work: `
      A = Arbeitszone: f2
      A1 = Arbeitszone A1: f2`,
    other: `
      HT = Hotelzone: f4
      KH = Kur- und Hotelzone (GFZo 1.00): f4`,
  }),
  municipality(413, "Koppigen", "Baureglement der Einwohnergemeinde Koppigen, Art. 212",
    "https://www.koppigen.ch/_doc/7220248", "2026-08-03", {
    residential: `
      E1 = Wohnzone E1: f1 h8.3
      E2 = Wohnzone E2: f2 h11.3
      W2 = Wohnzone W2: f2 h11.3
      W3 = Wohnzone W3: f3 h13.8`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2 h11.3
      MI A = Mischzone Institutionen A: f3 h15.3
      MI B = Mischzone Institutionen B: f3 h13.8`,
    centre: `
      K2 = Kernzone K2: f2
      K3 = Kernzone K3: f3`,
    work: `
      G = Gewerbezone: h11.3
      Käsereizone: h11.3`,
  }),
  municipality(424, "Wynigen", "Baureglement der Einwohnergemeinde Wynigen, Art. 4 und 5",
    "https://www.wynigen.ch/_doc/3092351", "2021-03-09", {
    residential: "W2 = Wohnzone W2: f2 h11.5",
    mixed: "WG2 = Wohn- und Gewerbezone WG2: f2 h12.5",
    centre: `
      D2 = Dorfzone D2: f2
      D3 = Dorfzone D3: f3`,
    work: `
      A1 = Arbeitszone A1: h21
      A2 = Arbeitszone A2: h12`,
    other: "GÄZ = Gärtnereizone",
  }),
  municipality(590, "Ringgenberg (BE)", "Baureglement der Einwohnergemeinde Ringgenberg, Art. 53",
    "https://www.ringgenberg.ch/_doc/5741122", "2025-04-10", {
    residential: `
      W2a = Wohnzone W2a: f2 az.4
      W2 = Wohnzone W2: f2 az.6`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2 az.6
      WG3 = Wohn- und Gewerbezone WG3: f3 az.8`,
    centre: "DK = Dorfkernzone",
    work: `
      G = Gewerbezone: f3
      I = Industriezone`,
  }),
  municipality(572, "Bönigen", "Baureglement der Einwohnergemeinde Bönigen, Art. 57",
    "https://boenigen.ch/wp-content/uploads/2025/06/Baureglement.pdf", "2025-05-20", {
    residential: `
      W2 = Wohnzone W2: f2
      W3 = Wohnzone W3: f3`,
    mixed: "WG = Wohn- und Gewerbezone: f2",
    centre: `
      KA = Kernzone A: f2
      KB = Kernzone B: f2
      KC = Kernzone C: f3`,
    work: "G = Gewerbezone: f3",
    other: "H = Hotelzone: f4",
  }),
  municipality(589, "Oberried am Brienzersee", "Baureglement der Gemeinde Oberried am Brienzersee, Art. 212",
    "https://www.oberried.ch/_doc/5873353", "2024-04-22", {
    residential: `
      W2 = Wohnzone W2: f2 h11.05
      UW2 = Wohnzone Ufer: f2 h10.4`,
    mixed: `
      WG2 = Wohn- und Gewerbezone WG2: f2 h11.55
      UWG2 = Wohn- und Gewerbezone Ufer: f2 h10.9`,
    centre: `
      DKZ = Dorfkernzone: f2 h11.55
      DKZ Derfli = Dorfkernzone Derfli: f2 h10.4
      UDKZ = Dorfkernzone Ufer: f2 h10.4`,
  }),
]);
