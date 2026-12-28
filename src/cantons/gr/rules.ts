import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const code = (id: number) => `https://oereblex.gr.ch/api/attachments/${id}`;

/** Heights are left out where a code limits the building height at the eaves, not the total height. */
export const rules = byNumber([
  municipality(3901, "Chur", "Baugesetz der Stadt Chur, Zonenschema", code(12340), "2018-03-04", {
    residential: `
      W1 = Wohnzone 1: az.3
      W2 = Wohnzone 2: az.4
      W3 = Wohnzone 3: az.6
      W4 = Wohnzone 4: az.8
      W5 = Wohnzone 5: az.9`,
    mixed: `
      G3 = Gemischte Zone 3: az.6
      G4 = Gemischte Zone 4: az.8`,
    centre: `
      ZA1 = Zentrumszone Altstadt 1
      ZA2 = Zentrumszone Altstadt 2
      ZC = Zentrumszone City: az2
      ZB = Zentrumszone Bahnhof (offene Bauweise 1.2, geschlossene 2.0): az2
      ZW = Zentrumszone Chur West: az2`,
    work: `
      A1 = Arbeitszone 1
      A2 = Arbeitszone 2`,
  }),
  municipality(3851, "Davos", "Baugesetz der Landschaft Davos, Art. 93", code(20324), "2026-01-09", {
    residential: `
      Städtisches Wohnen: f5 az1
      Wohnen Dorf/Platz: f4 az.85
      Wohnzone Valbella
      Ortsrandzone I: f3 az.45
      Ortsrandzone II: f2 az.35
      Wohnzone Wald: f3`,
    mixed: "Zone für Arbeiten und Wohnen: f4 home.5 az.9",
    centre: `
      Zentrumszone (im inneren Bereich bis 1.5 und 6 Geschosse möglich): f5 az1.25
      Dorfkernzone: f3 az.55`,
    work: "Gewerbezone: f4 az2",
    other: `
      Forschungszone: f4 az1
      Zone für Kurbetriebe
      Zone für touristische Infrastruktur
      Bauzone Schatzalp
      Bauzone Stilli`,
  }),
  municipality(3619, "Ilanz/Glion", "Baugesetz der Gemeinde Ilanz/Glion, Art. 17", code(17245), "2021-10-12", {
    residential: `
      W4 = Wohnzone 4: min.8 az1 h16
      W3 = Wohnzone 3: min.6 az.8 h13
      W2 = Wohnzone 2: az.6 h12
      W1 = Wohnzone 1: az.4 h10`,
    mixed: `
      WM3 = Wohnmischzone 3: min.6 az.8 h13
      WM2 = Wohnmischzone 2: az.8 h12
      GM4 = Gewerbemischzone 4: h16`,
    centre: `
      A = Altstadtzone
      K = Kernzone: min.8 h18
      KS = Kernzone Spitalquartier
      D = Dorfzone: h12
      KE = Kernerweiterungszone: min.8 az1 h16
      DE = Dorferweiterungszone: az.7 h12`,
    work: `
      G2 = Gewerbezone 2: h15
      G1 = Gewerbezone 1: h11
      GGW = Gewerbezone Grüneck West: h15
      IG = Industrie- und Gewerbezone: h15
      AG = Agro-Gewerbezone`,
  }),
  municipality(3947, "Zizers", "Baugesetz der Gemeinde Zizers, Zonenschema", code(17585), "2022-07-05", {
    residential: `
      W I = Wohnzone I: az.5
      W II = Wohnzone II: az.65
      W III = Wohnzone III: az.7`,
    mixed: "WG = Wohn- und Gewerbezone: az.7",
    centre: `
      K = Kernzone
      Zentrumszone Stiftbungert: az.5`,
    work: `
      G = Gewerbezone
      I = Industriezone`,
    other: "C = Campuszone: az1",
  }),
  municipality(3787, "St. Moritz", "Baugesetz der Gemeinde St. Moritz, Art. 86", code(19537), "2025-03-11", {
    residential: `
      AWZ = Allgemeine Wohnzone: az.5
      VZ = Villenzone: az.2
      Villenzone Chantarella
      Spezialzone God Laret`,
    centre: `
      IDZ = Innere Dorfzone
      ÄDZ = Äussere Dorfzone: az.7
      Spezialzone Serletta`,
    other: `
      HZST = Hotelzone Stille
      HZL = Hotelzone Laudinella
      HZSH = Hotelzone Suvretta House
      Hotelzone La Margna
      Spezialzone Du Lac`,
  }),
  municipality(3986, "Tujetsch", "Baugesetz der Gemeinde Tujetsch, Art. 12", "https://tujetsch.ch/wp-content/uploads/2018/04/Baugesetz.pdf", "2009-04-20", {
    residential: `
      H1 = Wohnzone 1: az.55 h9.2
      H2 = Wohnzone 2: az.65 h11.2
      H3 = Wohnzone 3: az.85 h14.2
      H4 = Wohnzone 4: az1.05 h17.2
      HS = Wohnzone mit Sondervorschriften
      ZE = Zone für Einheimische: az.65 h11.2`,
    mixed: `
      M2 = Gemischte Zone 2: az.65 h11.2
      M3 = Gemischte Zone 3: az.85 h14.2`,
    centre: `
      Dorfzone (AZ 1.05 nur für unüberbaute Grundstücke): az1.05 h11.2
      VA = Dorferweiterungszone: az.85 h9.2
      ZC = Zentrumszone`,
    work: "G = Gewerbezone: h16.2",
    other: `
      H = Hotelzone: az1.1 h16.2
      Resortzone Dieni`,
  }),
  municipality(3668, "Thusis", "Baugesetz der Gemeinde Thusis, Art. 66", code(15980), "2020-10-27", {
    residential: `
      W2 = Wohnzone W2: az.5
      W3a = Wohnzone W3a: az.7
      W3 = Wohnzone W3: az.7
      W4 = Wohnzone W4: az.9
      W5 = Wohnzone W5: az.9`,
    mixed: "Gemischte Zone: min.8 az1",
    centre: `
      Kernzone Altdorf
      Kernzone Neudorf
      Kernzone mit obligatorischem Quartierplan
      Erweiterungszone`,
    work: `
      Arbeitszone A
      Arbeitszone B
      Arbeitszone C`,
    other: `
      Bahnhofzone
      Raststättenzone`,
  }),
]);
