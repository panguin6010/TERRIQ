import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/**
 * The French-speaking codes call the AZ "indice u". Where a code allows more with a special plan, the figure without it is given.
 * Limits on ridges (Monthey, Steg-Hohtenn, Saas-Grund) and façades (Sion, Evolène) are not total heights, so those are left out.
 * Saas-Fee's Bauvolumenziffer is only given in the zone's name. Storeys do not count the attic in Troistorrents.
 */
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
  municipality(6266, "Sion", "Règlement communal de construction et de zones de Sion, art. 95 (indices sans plan de quartier)",
    "https://www.sion.ch/_docn/5916016/RCCZ_Sion.pdf", "1989-06-28", {
      residential: `
        T = Collectif Tours: f11 az1.1
        A = Collectif A: f7 az.9
        B = Collectif B: f4 az.7
        C = Collectif C: f3 az.5
        IP = Individuel plaine: f2 az.35 h10
        IC = Individuel coteau: f2 az.35 h9
        IS = Individuel coteau sensible: f2 az.35 h7.5`,
      mixed: `
        M1 = Mixte 1: f5
        M2 = Mixte 2: f4 az.7
        M3 = Mixte 3: f2 az.5
        M CdG = Mixte Cour de Gare (plan de quartier obligatoire)`,
      centre: `
        CH/CV = Vieille ville, villages et hameaux
        C I = Centre I (4 à 6 étages): f6
        C II = Centre II (5 à 6 étages): f6
        C III = Centre III (4 à 5 étages): f5`,
      work: `
        I1 = Industriel 1: uz.5
        I2 = Industriel 2: uz.5
        I3 = Industriel 3 (plan de quartier obligatoire): uz.7
        CA = Centres d'achat (plan de quartier obligatoire): f4 uz.5 h12`,
    }),
  municipality(6136, "Martigny", "Règlement communal des constructions et des zones de Martigny, annexe 3 (sans l'ancienne commune de Charrat)",
    "https://www.martigny.ch/files/Tableau-des-zones.pdf", "2013-01-23", {
      residential: `
        R4 = Zone habitat collectif A: f7 az.9 h24
        R3 = Zone habitat collectif B: f4 az.6 h14
        R2 = Zone habitat individuel: f2 az.4 h9
        CH = Zone de chalets Chemin-Dessus: f2 az.3 h8`,
      mixed: `
        MI = Zone mixte « parc technologique »: f5 az1 h17
        AC = Zone mixte artisanale et commerciale: uz.5 h11`,
      centre: `
        VV = Vieille ville
        VH = Hameau: f2 h9
        CC = Centre A (5 à 7 niveaux): f7 h24
        CD = Centre B: f7 az1.3 h24`,
      work: `
        CA = Zone centre d'achat: uz.4 h9
        AR = Zone artisanale: f3 uz.5 h11
        IN = Zone industrielle: uz.5 h15`,
    }),
  municipality(6023, "Conthey", "Règlement communal des constructions et des zones de Conthey, art. 134",
    "https://www.conthey.ch/files/Conthey_Reglement_communal_constructions_zones_rccz.pdf", "2019-04-17", {
      residential: `
        R7 = Zone résidentielle de forte densité, plaine: f6 az.7 h19
        R6 = Zone résidentielle de moyenne densité (hauteur 10 m, 13 m en plaine): f3 az.6 h13
        R5 = Zone résidentielle de moyenne densité, plaine: f3 az.5 h13
        R4 = Zone résidentielle de faible densité, coteau: f2 az.3 h10
        R3 = Zone résidentielle de faible densité, plaine: f2 az.3 h10
        R2 = Zone de chalets: f2 az.2 h7.5`,
      mixed: `
        R8 = Zone mixte habitat et commerce: f6 az.8 h19
        M1 = Zone mixte commerce et artisanat: f2 uz.5 h10`,
      centre: `
        VV = Zone vieux village: f3 h13
        EV = Zone extension village: f3 az.6 h13`,
      work: `
        AR = Zone artisanale: uz.4 h10
        CC = Zone centres d'achat: uz.4 h10
        ZI = Zone industrielle: uz.4 h12`,
    }),
  municipality(6021, "Ardon", "Règlement communal des constructions et des zones d'Ardon, annexe 2",
    "https://www.ardon.ch/files/N1_RCCZ-2.pdf", "2013-06-05", {
      residential: `
        Zone 3 = Zone d'habitations collectives 0.80: f4 az.8 h15.5
        Zone 4 = Zone d'habitations collectives 0.60: f3 az.6 h13
        Zone 5 = Zone résidentielle 0.30: f2 az.3 h9`,
      mixed: "Zone 6 = Zone mixte résidentielle et artisanale: f3 az.6 h12",
      centre: `
        Zone 1 = Zone centre du village: f3 h13
        Zone 2 = Zone extensive du village: f3 h13`,
      work: "Zone 7 = Zone industrielle: f3 az.8 h12",
    }),
  municipality(6037, "Val de Bagnes", "Règlements de zone de Bagnes, art. 97, et de Vollèges, art. 77a (valdebagnes.ch/_doc/3594740)",
    "https://www.valdebagnes.ch/_doc/3861625", "2002-02-06", {
      residential: `
        R1 = Bagnes, zone résidentielle forte densité: min.4 az.6 h13
        R2 = Bagnes, zone résidentielle moyenne densité: az.4 h12
        R3 = Bagnes, zone résidentielle faible densité: az.3 h9
        T2 = Bagnes, zone touristique forte densité: az.6 h12
        T3 = Bagnes, zone touristique moyenne densité: az.3 h9
        T4 = Bagnes, zone de chalets faible densité: az.25 h8
        Vollèges, zone de moyenne densité 1: az.4 h9
        Vollèges, zone de moyenne densité 2: az.4 h9
        Vollèges, zone de faible densité 1: az.3 h9
        Vollèges, zone de faible densité 2: az.3 h8`,
      mixed: `
        A1 = Bagnes, zone mixte (habitat 0.2 au plus): az.4 home.2 h9
        M5 = Bagnes, zone mixte (plan de quartier obligatoire): az.8 h15
        Vollèges, zone mixte: uz.3 h9
        Vollèges, zone touristique mixte: az.3 h7.5`,
      centre: `
        V1 = Bagnes, zone village: h11
        V2 = Bagnes, zone extension village: h11
        V3 = Bagnes, zone hameau: h8
        T1 = Bagnes, zone touristique centre: az.8 h15
        Vollèges, zone village et extension: h9`,
      work: `
        A2 = Bagnes, zone artisanale: uz.5 h11
        Vollèges, zone artisanale: uz.4 h9`,
    }),
  municipality(6024, "Nendaz", "Règlement relatif à la police des constructions de Nendaz, tableau des zones",
    "https://nendaz.org/files/Reglement-relatif-a-la-police-des-constructions.pdf", "1981-04-15", {
      residential: `
        Zone 3 = Zone d'habitations collectives H80: f6 az.8 h19
        Zone 4 = Zone d'habitations collectives H50: f4 az.5 h14
        Zone 5 = Zone d'habitations individuelles A: f3 az.3 h9
        Zone 6 = Zone d'habitations individuelles B: f2 az.2 h7.5
        Zone 7 = Zone des mayens C: f2 az.1 h7.5
        Zone 8 = Zone des mayens D: f2 az.05 h6.5`,
      mixed: "Zone 9 = Zone mixte artisanat et habitations: az.6",
      centre: `
        Zone 1 = Zone des centres villageois H80: f3 h12
        Zone 2 = Zone extensive des centres villageois: f4 az.6 h13`,
      work: "Zone 10 = Zone industrielle d'Aproz: h10",
    }),
  municipality(6084, "Hérémence", "Règlement communal des constructions et des zones d'Hérémence, tableaux en annexe",
    "https://www.heremence.ch/data/documents/reglements/RCCZVersion20081998.4.pdf", "2016-06-22", {
      residential: `
        Zone résidentielle: h10
        Zone touristique d'habitation à faible densité A: az.35 h13
        Zone touristique d'habitation à faible densité B: az.2 h10
        Zone touristique d'habitation à faible densité C: az.15 h10`,
      mixed: `
        Zone mixte artisanale et habitation: h10
        Zone touristique mixte A: az.8 h18
        Zone touristique mixte B Les Plans Verneys: az.6
        Zone touristique mixte C: az.5 h16`,
      centre: `
        Zone des villages
        Zone d'extension des villages: h15
        Zone mixte destinée à l'extension du village (selon plan spécial)`,
      work: "Zone mixte artisanale et commerciale",
      other: "Zone touristique de la Combe",
    }),
  municipality(6083, "Evolène", "Règlement communal des constructions et des zones d'Evolène, art. 55",
    "https://www.commune-evolene.ch/data/documents/administration/technique/RCCZ.pdf", "2009-08-26", {
      residential: `
        Zone 3 = Zone d'habitations du village: az.6
        Zone 4 = Zone d'habitations collectives: az.6
        Zone 5 = Zone d'habitations individuelles: az.3`,
      mixed: "Zone 8 = Zone mixte artisanale, commerciale et habitation: az.5",
      centre: `
        Zone 1 = Zone du centre des villages
        Zone 2 = Zone extensive du vieux village: az.8`,
      work: `
        Zone 6 = Zone mixte artisanale, d'extraction et de dépôt
        Zone 7 = Zone artisanale: az.6`,
    }),
  municipality(6156, "Troistorrents", "Règlement communal des constructions et des zones de Troistorrents, art. 127 et 136, homologué en octobre 2000",
    "https://www.troistorrents.ch/data/documents/RCCZ_mj_2026.02.02_compressed.pdf", "2000-10-31", {
      residential: `
        Village, zone de moyenne densité: f2 az.4 h11
        Village, zone de faible densité: f2 az.3 h9
        Morgins, zone de moyenne densité: f3 az.5 h13
        Morgins, zone de faible densité: f2 az.3 h9`,
      mixed: `
        Village, zone mixte A (moyenne densité et constructions publiques): f2 az.4 h11
        Village, zone mixte B (moyenne densité et artisanat): f2 az.4 h11
        Morgins, zone mixte hôtelière et touristique: f4 az.8 h16`,
      centre: `
        Village, zone village
        Village, zone d'extension du village: f3 az.6 h13
        Village, zone mixte A (village et constructions publiques): f3 h13
        Village, zone mixte A (extension du village et constructions publiques): f3 az.6 h13
        Morgins, zone du centre: f3 az.6 h13
        Morgins, zone d'extension du centre: f5 az.8 h19`,
      work: "Zone artisanale",
    }),
  municipality(6265, "Savièse", "Règlement de constructions et de zones de Savièse, art. 143",
    "https://www.saviese.ch/data/documents/reglements/communaux-bourgeoisiaux/reglement-constructions-zones.pdf", "1998-06-23", {
      residential: `
        R30 = Zone résidentielle R30: az.4 h9
        R20 = Zone résidentielle R20: az.3 h9
        Zone touristique: az.2 h8.5
        Zone des Mayens de la Zour: az.3 h8.5`,
      centre: `
        Zone des villages: h13
        E50 = Zone d'extension des villages: az.6 h12`,
      work: `
        Zone mixte artisanale et commerciale: uz.5 h9.5
        Zone artisanale (selon plan d'aménagement détaillé): h9.5
        Zone de dépôts`,
      other: "Zone d'équipements touristiques et de commerces",
    }),
  municipality(6141, "Saxon", "Règlement communal des constructions de Saxon, art. 64",
    "https://www.saxon.ch/wp-content/uploads/2020/11/R%C3%A8glement-Communal-des-Constructions.pdf", "2013-11-20", {
      residential: `
        Zone forte densité: f5 az.7 h18
        Zone moyenne densité: f4 az.4 h14.5
        Zone faible densité: f2 az.4 h9
        Zone de coteau: f2 az.5 h9
        Zone chalets, résidence individuelle: f2 az.2 h10
        Zone chalets, résidence collective: f2 az.3 h12.5`,
      mixed: `
        Zone mixte artisanale et d'habitations Quiess – Avouillat: az.6 home.4 h10
        Zone mixte Bains – Rottes (selon cahier des charges): min.4`,
      centre: `
        Zone village: f3
        Zone centre: f5 h17`,
      work: `
        Zone artisanale: uz.6 h10
        Zone industrielle: uz.5 h10
        Zone plan de quartier Alpwater`,
      other: "Zone plan de quartier Ecône",
    }),
  municipality(6290, "Saas-Fee", "Bau- und Zonenreglement der Gemeinde Saas-Fee, Art. 45-56",
    "https://www.3906.ch/_doc/4000226", "2007-09-19", {
      residential: `
        WZ1 = Wohnzone 1 (Bauvolumenziffer 3.35)
        WZ2 = Wohnzone 2 (Bauvolumenziffer 2.90)
        WZ2A = Wohnzone 2 A Halte – Oberi Wildi (Bauvolumenziffer 3.35)
        WZ3 = Wohnzone 3 (Bauvolumenziffer 1.90)
        WZ4 = Wohnzone 4 Leeni (Bauvolumenziffer 1.90)
        WZ5 = Wohnzone 5 Wichulti (Bauvolumenziffer 1.45)`,
      centre: `
        KZ = Kernzone (Bauvolumenziffer 3.85)
        OSZ = Ortsbildschutzzone
        SSZ = Stadelschutzzone`,
      work: "GZ = Gewerbezone",
      public: `
        OEBA = Zone für öffentliche Bauten und Anlagen
        OETBA = Zone für öffentliche und touristische Bauten und Anlagen`,
    }),
  municipality(6154, "Port-Valais", "Règlement communal des constructions et des zones de Port-Valais, art. 70-85",
    "https://www.port-valais.ch/data/documents/Constructions/Reglements/RCCZhomologule16.06.2021.pdf", "2021-06-16", {
      residential: `
        Zone 2 = Zone habitation forte densité: min.5 az.6 h17
        Zone 3A = Zone habitation moyenne densité A: min.4 az.5 h12
        Zone 3B = Zone habitation moyenne densité B: min.3 az.4 h12
        Zone 4 = Zone habitation faible densité: az.3 h9`,
      mixed: `
        Zone 5 = Zone mixte L résidentielle et touristique (selon plan de quartier)
        Zone 6 = Zone mixte A résidentielle et touristique: az.5 h12
        Zone 9 = Zone mixte T3 intérêt public et logement: h12`,
      centre: "Zone 1 = Zone village (sans indice)",
      work: `
        Zone 8 = Zone mixte T2 commerces et bureaux (hôtel jusqu'à 17 m): f3 h12
        Zone 10 = Zone artisanale A: h10
        Zone 11 = Zone artisanale B La Bretagne: h10
        Zone 12 = Zone industrielle: h15`,
      public: "Zone 14 = Zone de constructions et d'installations d'intérêt public",
      other: `
        Zone 7 = Zone mixte T1 équipements touristiques: h12
        Zone 13 = Zone de camping résidentiel`,
    }),
  municipality(6204, "Steg-Hohtenn", "Bau- und Zonenreglemente von Steg, Art. 69-77, und Hohtenn, Art. 75-81 (steg-hohtenn.ch/_doc/4290602)",
    "https://www.steg-hohtenn.ch/_doc/4290599", "2010-06-09", {
      residential: `
        W2 (Steg) = Steg, Wohnzone 2: f2 az.6
        W3 (Steg) = Steg, Wohnzone 3: f3 az.8
        W4 (Steg) = Steg, Wohnzone 4: f4 az1
        W5 (Steg) = Steg, Wohnzone 5: f5 az1.2
        W5-A (Steg) = Steg, Wohnzone 5-A (nur mit Quartierplan): f5 az1.3
        W1 (Hohtenn) = Hohtenn, Wohnzone 1: f1 az.3
        W2 (Hohtenn) = Hohtenn, Wohnzone 2: f2 az.6
        W3 (Hohtenn) = Hohtenn, Wohnzone 3: f3 az.8`,
      mixed: `
        WG3 (Steg) = Steg, Wohn- und Gewerbezone 3: f3 az.8
        WG4 (Steg) = Steg, Wohn- und Gewerbezone 4: f4 az1
        WG5 (Steg) = Steg, Wohn- und Gewerbezone 5: f5 az1.2`,
      centre: `
        D (Steg) = Steg, Dorfzone: f3
        K (Steg) = Steg, Kernzone: f5 az1.5
        D (Hohtenn) = Hohtenn, Dorfzone: f2`,
      work: `
        G (Steg) = Steg, Gewerbezone
        I (Steg) = Steg, Industriezone
        G (Hohtenn) = Hohtenn, Gewerbezone
        I (Hohtenn) = Hohtenn, Industriezone`,
      public: `
        ö B+A (Steg) = Steg, Zone für öffentliche Bauten und Anlagen
        ö B+A (Hohtenn) = Hohtenn, Zone für öffentliche Bauten und Anlagen`,
    }),
  municipality(6291, "Saas-Grund", "Bau- und Zonenreglement der Gemeinde Saas-Grund, Art. 69-76",
    "https://www.3910.ch/bauamt.html?file=files%2FDateien%2FOnline_Schalter%2FReglemente%2FBaureglement.pdf&cid=4987", "2011-03-30", {
      residential: `
        W1 = Wohnzone 1: f2 az.4
        W2 = Wohnzone 2 (auch W2-A, W2-ZSN, W2-ZSN-QP): f2 az.6
        W3 = Wohnzone 3 (auch W3-A, W3-ZSN, W3-ZSN-QP): f3 az.9
        W4 = Wohnzone 4 (auch W4-ZSN-QP): f4 az1`,
      centre: `
        D = Dorfzone (auch D-ZSN): f3
        D-A = Dorfzone Voralpen: f3`,
      public: "öB+A = Zone für öffentliche Bauten und Anlagen",
      other: "tour. B+A = Zone für touristische Bauten und Anlagen: f3",
    }),
  municipality(6246, "Saint-Léonard", "Règlement communal des constructions et des zones, art. 120-128",
    "https://stleonard.dunamibu.myhostpoint.ch/wp-content/uploads/2026/07/20180213_constructions_reglement.pdf", "1999-02-25", {
      residential: `
        R4 = Zone résidentielle R4: f4 az.6 h15
        R3 = Zone résidentielle R3: f3 az.5 h12.5
        R2 = Zone résidentielle R2: f2 az.45 h9.5
        Ri2 = Zone d'habitations individuelles Ri2: f2 az.3 h9`,
      mixed: "MI = Zone mixte MI: f2 az.5 h10",
      centre: "V = Zone village V",
      work: `
        AR = Zone artisanale AR
        IN = Zone industrielle IN`,
      public: "EP = Zone d'équipements publics",
    }),
]);
