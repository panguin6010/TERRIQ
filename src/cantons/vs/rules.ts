import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/** Monthey and Collombey-Muraz call the AZ "indice u". Monthey limits ridges, not total heights, so those are left out. */
export const rules = byNumber([
  municipality(6002, "Brig-Glis", "Bau- und Zonenreglement der Stadtgemeinde Brig-Glis, Art. 58-66",
    "https://www.brig-glis.ch/wp-content/uploads/2022/12/020-bau-und-zonenreglement.pdf", "2007-01-10", {
      residential: `
        LHZ = Landhauszone (auch LHZ-A, -B, -C): f2 az.4
        W2 = Wohnzone 2 (auch W2A): f2 az.6
        W3 = Wohnzone 3: f3 az.8
        W4 = Wohnzone 4 (auch W4-C): f4 az1
        W5 = Wohnzone 5: f5 az1.1
        W6 = Wohnzone 6: f6 az1.2`,
      mixed: `
        WG2 = Wohn- und Gewerbezone 2: f2 az.6
        WG3 = Wohn- und Gewerbezone 3: f3 az.8
        WG4 = Wohn- und Gewerbezone 4: f4 az1
        WG6 = Wohn- und Gewerbezone 6: f6 az1.2`,
      centre: `
        A = Altstadtzone
        K = Kernzone: f6
        KG-A = Kern- und Gewerbezone A: f6
        D = Dorfzone: f3
        EZ = Erhaltungszone (keine Neubauten): f3
        WZ = Weilerzone: f3`,
      work: `
        ZEZ = Zone Einkaufszentrum
        G = Gewerbezone
        I = Industriezone`,
      other: "t B+A = Zone für touristische Bauten und Anlagen",
    }),
  municipality(6153, "Monthey", "Règlement communal des constructions et des zones de Monthey, art. 105",
    "https://www.monthey.ch/data/dataimages/Upload/_Officielle/r%C3%A8glements%20communaux/UBC/Tableau_des_zones.pdf", "2011-02-23", {
      residential: `
        R9 = Zone habitation collective avec plan spécial: f6
        R8 = Zone habitation collective A: f5 az1
        R7 = Zone habitation collective B: f5 az.8
        R6 = Zone habitation collective C: f4 az.6
        R4 = Zone habitation individuelle dense: f3 az.4
        R3 = Zone habitation individuelle plaine: f2 az.25
        R2 = Zone habitation individuelle coteau A: f2 az.25
        R1 = Zone habitation individuelle coteau B: f2 az.2`,
      centre: "CA = Zone centre (5 niveaux dans le secteur est): f5",
      work: `
        AM = Zone mixte (artisanat et commerces): bmz7
        A3 = Zone grands commerces: bmz3
        A2 = Zone artisanale: bmz3
        A1 = Zone industrielle`,
      other: "M1 = Zone habitation individuelle montagne (saisonnier): f2 az.2",
    }),
  municipality(6152, "Collombey-Muraz", "Règlement communal des constructions et des zones de Collombey-Muraz, art. 62-71",
    "https://ecoles.collombey-muraz.ch/data/documents/administration/reglements_communaux/RCCZ_2014.pdf", "2014-02-05", {
      residential: `
        Zone extension village 1: min.65 az.8 h14.5
        Zone extension village 2: min.65 az.8 h12.5
        Zone habitation forte densité A: min.7 az.9 h20.5
        Zone habitation forte densité B: min.55 az.7 h14.5
        Zone habitation faible densité A: az.3 h10
        Zone habitation faible densité B: az.3 h8.5`,
      mixed: `
        Zone mixte B artisanale, commerciale et résidentielle
        Zone extension village 1 et 2: min.65 az.8`,
      centre: `
        Zone village 1: h14.5
        Zone village 2: h12.5`,
      work: `
        Zone artisanale: h10
        Zone industrielle 1: h12
        Zone industrielle 2 de la raffinerie
        Zone industrielle 3 de la Charbonnière – l'Enclos: h25
        Zone mixte A artisanale et industrielle: h12`,
    }),
]);
