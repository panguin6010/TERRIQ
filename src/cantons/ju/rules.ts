import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/**
 * Older codes set an "indice d'utilisation", which is the AZ. Delémont only sets the lowest one.
 * Codes since about 2020 set an "indice brut d'utilisation du sol" (IBUS), which counts the whole gross floor area.
 * It cannot be compared with an AZ, so it only appears in the zone's name.
 */
export const rules = byNumber([
  municipality(6711, "Delémont", "Règlement communal sur les constructions de Delémont, art. 85-319",
    "https://www.delemont.ch/Htdocs/Files/v/18958.pdf/05DeveloppementDurableEconomie/PAL/RCC_Delemont_avec_page_titre.pdf?download=1", "2017-09-12", {
      residential: `
        HAa = Zone d'habitation A, secteur HAa: min.25 h10.5
        HAb = Zone d'habitation A, secteur HAb: min.35 h13.5
        HAc = Zone d'habitation A, secteur HAc: min.35 h13.5
        HAd = Zone d'habitation A, secteur HAd: min.25 h10.5
        HAe = Zone d'habitation A, secteur HAe: min.35 h13.5
        HBa = Zone d'habitation B, secteur HBa: min.45 h16.5
        HBb = Zone d'habitation B, secteur HBb: min.45 h16.5
        HBc = Zone d'habitation B, secteur HBc: min.45
        HBd = Zone d'habitation B, secteur HBd: min.45
        HBe = Zone d'habitation B, secteur HBe: min.55 h19.5
        HBf = Zone d'habitation B, secteur HBf: min.6 h16.5
        HCa = Zone d'habitation C, secteur HCa: min.65 h22.5
        HCb = Zone d'habitation C, secteur HCb: min.75 h25.5
        HCc = Zone d'habitation C, secteur HCc: min.85 h28.5
        HCd = Zone d'habitation C, secteur HCd: min1.05 h34.5
        HCe = Zone d'habitation C, secteur HCe: min1.05 h49.5
        HCf = Zone d'habitation C, secteur HCf (selon plan spécial)
        HCg = Zone d'habitation C, secteur HCg: min.8 h22.5`,
      mixed: `
        MAa = Zone mixte A, secteur MAa: min.4 h10.5
        MAb = Zone mixte A, secteur MAb: min.4 h13.5
        MBa = Zone mixte B, secteur MBa: min.45 h16.5
        MBb = Zone mixte B, secteur MBb: min.45
        MC = Zone mixte C: min.65 h22.5
        MDa = Zone mixte D, secteur MDa: min.6
        MDb = Zone mixte D, secteur MDb: min.7
        MDc = Zone mixte D, secteur MDc: min.95
        MDd = Zone mixte D, secteur MDd: min.5 h19`,
      centre: `
        CA = Zone centre A: min.5
        CBa = Zone centre B, secteur CBa: min.5 h13.5
        CBb = Zone centre B, secteur CBb: min.5 h10.5
        CBc = Zone centre B, secteur CBc: min.5 h16.5
        CBd = Zone centre B, secteur CBd: min.5 h16.5
        CBe = Zone centre B, secteur CBe: min.5
        CC = Zone centre C: min.5`,
      work: `
        AAa = Zone d'activités A, secteur AAa: min.4
        AAb = Zone d'activités A, secteur AAb: min.4
        ABa = Zone d'activités B, secteur ABa: min.4
        ABb = Zone d'activités B, secteur ABb: min.5
        ABc = Zone d'activités B, secteur ABc: min.5
        ABd = Zone d'activités B, secteur ABd: min.6
        ABe = Zone d'activités B, secteur ABe: min.6
        AC = Zone d'activités C: min.5`,
    }),
  municipality(6729, "Haute-Sorne", "Règlement communal sur les constructions de Haute-Sorne",
    "https://www.haute-sorne.ch/Htdocs/Files/v/15273.pdf", "2025-02-27", {
      residential: `
        HA = Zone d'habitation A (IBUS min. 0.33): h10.5
        HAb = Zone d'habitation A, secteur HAb (IBUS min. 0.33): h10.5
        HAe = Zone d'habitation A, secteur HAe (IBUS min. 0.33): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS min. 0.53): h13.5
        HAc = Zone d'habitation A, secteur HAc (IBUS min. 0.53)
        HAd = Zone d'habitation A, secteur HAd (IBUS min. 0.53)
        HAf = Zone d'habitation A, secteur HAf (IBUS min. 0.53)
        HAg = Zone d'habitation A, secteur HAg (IBUS min. 0.53)
        HAh = Zone d'habitation A, secteur HAh (IBUS min. 0.53)
        HB = Zone d'habitation B (IBUS min. 0.67): h16.5
        HBa = Zone d'habitation B, secteur HBa (IBUS min. 0.67): h16.5
        HC = Zone d'habitation C (IBUS min. 0.60): h16.5
        HCa = Zone d'habitation C, secteur HCa (IBUS min. 0.87): h22.5`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h10.5
        MAe = Zone mixte A, secteur MAe (IBUS min. 0.53): h10.5
        MAa = Zone mixte A, secteur MAa (IBUS min. 0.53): h13.5
        MAb = Zone mixte A, secteur MAb (IBUS min. 0.53): h13.5
        MAc = Zone mixte A, secteur MAc (IBUS min. 0.53, selon plan spécial)
        MAd = Zone mixte A, secteur MAd (IBUS min. 0.53, selon plan spécial)
        MAf = Zone mixte A, secteur MAf (IBUS min. 0.67, selon plan spécial)
        MB = Zone mixte B (IBUS min. 0.67): h16.5
        MBa = Zone mixte B, secteur MBa (IBUS 0.53 à 0.90)`,
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CB = Zone centre B (IBUS min. 0.67)`,
      work: `
        AA = Zone d'activités A (IBUS min. 0.53): h20
        AAd = Zone d'activités A, secteur AAd (IBUS min. 0.53): h20
        AAa = Zone d'activités A, secteur AAa (IBUS min. 0.53)
        AAb = Zone d'activités A, secteur AAb (IBUS min. 0.53)
        AAc = Zone d'activités A, secteur AAc (IBUS min. 0.53)
        AAf = Zone d'activités A, secteur AAf (IBUS min. 0.53)
        AAe = Zone d'activités A, secteur AAe (IBUS min. 0.67)
        AB = Zone d'activités B (IBUS min. 0.80): h20
        ABb = Zone d'activités B, secteur ABb (IBUS min. 0.80): h20
        ABc = Zone d'activités B, secteur ABc (IBUS min. 0.80): h20
        ABa = Zone d'activités B, secteur ABa (IBUS min. 0.80)`,
    }),
  municipality(6709, "Courroux", "Règlement communal sur les constructions de Courroux",
    "https://www.courroux.ch/Htdocs/Files/v/9315.pdf/Constructions---Reglement-communal-sur-les-constructions-2022.pdf?download=1", "2022-11-17", {
      residential: `
        HA = Zone d'habitation A (IBUS min. 0.33): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS min. 0.33): h10.5
        HB = Zone d'habitation B (IBUS min. 0.60): h13.5
        HBa = Zone d'habitation B, secteur HBa (IBUS min. 0.67): h13.5
        HBb = Zone d'habitation B, secteur HBb (IBUS 0.93 à 1.00, selon plan spécial)`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h13.5
        MAb = Zone mixte A, secteur MAb (IBUS 0.80 à 1.07)
        MB = Zone mixte B (IBUS min. 0.67): h13.5
        MBa = Zone mixte B, secteur MBa (IBUS min. 0.93, selon plan spécial)
        MC = Zone mixte C (IBUS min. 0.53): h13.5
        MCa = Zone mixte C, secteur MCa (IBUS min. 0.53): h13.5
        MCb = Zone mixte C, secteur MCb (IBUS min. 0.53, selon plan spécial)`,
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.53)
        CAb = Zone centre A, secteur CAb (IBUS min. 0.53)
        CB = Zone centre B (IBUS min. 0.67)
        CBa = Zone centre B, secteur CBa (IBUS min. 0.67)
        CBb = Zone centre B, secteur CBb (IBUS min. 0.67)`,
      work: `
        AA = Zone d'activités A (IBUS min. 0.53)
        AAa = Zone d'activités A, secteur AAa (IBUS min. 0.53)
        AB = Zone d'activités B (IBUS min. 0.93)
        ABa = Zone d'activités B, secteur ABa (IBUS min. 0.93)
        ABb = Zone d'activités B, secteur ABb (IBUS min. 0.67)`,
    }),
  municipality(6710, "Courtételle", "Règlement communal sur les constructions de Courtételle",
    "https://www.courtetelle.ch/Htdocs/Files/v/2b44d8e64137530662b41f1bbc3743218bb7f390440d53497b9f7589fac0ec49.pdf/Reglement-sur-les-constructions-2-2.pdf?download=1", "2015-11-12", {
      residential: `
        HA = Zone d'habitation A: min.25 az.4 h10.5
        HAa = Zone d'habitation A, secteur HAa: min.25 az.4 h10.5
        HAb = Zone d'habitation A, secteur HAb: min.25 az.6 h10.5
        HAc = Zone d'habitation A, secteur HAc: min.25 az.4
        HBa = Zone d'habitation B, secteur HBa: min.3 az.5 h12.5
        HBb = Zone d'habitation B, secteur HBb: min.4 az.6 h15.5
        HBc = Zone d'habitation B, secteur HBc: min.4 az.6 h13.5`,
      mixed: `
        MA = Zone mixte A: min.25 az.5 h10.5
        MAa = Zone mixte A, secteur MAa (selon plan spécial)
        MAb = Zone mixte A, secteur MAb: min.4 az.6 h13.5
        MAc = Zone mixte A, secteur MAc: min.5 az.8 h16.5
        MAd = Zone mixte A, secteur MAd: min.4 az.6 h15.5
        MAe = Zone mixte A, secteur MAe: min.7 az1 h12.5`,
      centre: "CA = Zone centre A",
      work: `
        AA = Zone d'activités A: h12
        AAa = Zone d'activités A, secteur AAa (selon plan spécial)
        AAb = Zone d'activités A, secteur AAb (selon plan spécial)`,
    }),
  municipality(6708, "Courrendlin", "Règlement communal sur les constructions de Courrendlin (2014), Rebeuvelier (2015, v/9987.pdf) et Vellerat (v/8743.pdf)",
    "https://www.courrendlin.ch/Htdocs/Files/v/8663.pdf/Amenagement-local---reglement-communal-sur-les-constructions.pdf", "2014-01-30", {
      residential: `
        HA = Zone d'habitation A: min.25 az.4 h10.5
        HAa = Zone d'habitation A, secteur HAa: az.4 h9
        HAb = Zone d'habitation A, secteur HAb (selon plan spécial): min.25 az.4
        HAc = Zone d'habitation A, secteur HAc (selon plan spécial): min.25 az.4
        HAm = Zone d'habitation A, secteur HAm (selon plan spécial): min.25 az.4
        HAd = Zone d'habitation A, secteur HAd (selon plan spécial)
        HB = Zone d'habitation B: min.4 az.6 h13
        HBa = Zone d'habitation B, secteur HBa: min.4 az.65 h13.5
        HBb = Zone d'habitation B, secteur HBb: min.4 az.65
        HBc = Zone d'habitation B, secteur HBc: h12
        HBd = Zone d'habitation B, secteur HBd: min.4 az.6
        HC = Zone d'habitation C: min.55 az.8 h16
        HCa = Zone d'habitation C, secteur HCa: min.7 az.8
        HA (Rebeuvelier) = Rebeuvelier, zone d'habitation A: min.25 az.4 h10.5
        HAa (Rebeuvelier) = Rebeuvelier, zone d'habitation A, secteur HAa: min.25 az.4 h10.5
        HAb (Rebeuvelier) = Rebeuvelier, zone d'habitation A, secteur HAb: min.25 az.4
        Vellerat, zone d'habitation`,
      mixed: `
        MA = Zone mixte A: min.25 az.5 h10.5
        MAb = Zone mixte A, secteur MAb: min.5 az.7 h14
        MAc = Zone mixte A, secteur MAc: min.5 az.7
        MA (Rebeuvelier) = Rebeuvelier, zone mixte A: min.35 az.6 h10.5
        MAa (Rebeuvelier) = Rebeuvelier, zone mixte A, secteur MAa: min.35 az.6`,
      centre: `
        CA = Zone centre A
        CA (Rebeuvelier) = Rebeuvelier, zone centre A
        Vellerat, zone de l'ancien village: f2`,
      work: `
        AA = Zone d'activités A: min.3 h10
        AAa = Zone d'activités A, secteur AAa: min.3 h10
        AB = Zone d'activités B: h10
        ABa = Zone d'activités B, secteur ABa: h10
        ABb = Zone d'activités B, secteur ABb: h10
        ABc = Zone d'activités B, secteur ABc: h10`,
    }),
  municipality(6730, "Val Terbi", "Règlement communal sur les constructions de Val Terbi",
    "https://www.val-terbi.ch/Htdocs/Files/v/10356.pdf/VT_reglement-communal-constructions.pdf?download=1", "2024-06-21", {
      residential: `
        HA = Zone d'habitation A (IBUS min. 0.33): h10.5
        HAc = Zone d'habitation A, secteur HAc (IBUS min. 0.33): h10.5
        HAd = Zone d'habitation A, secteur HAd (IBUS min. 0.33)
        HAf = Zone d'habitation A, secteur HAf (IBUS min. 0.33)
        HAi = Zone d'habitation A, secteur HAi (IBUS min. 0.33, selon plan spécial)
        HAl = Zone d'habitation A, secteur HAl (IBUS min. 0.33, selon plan spécial)
        HAa = Zone d'habitation A, secteur HAa (IBUS min. 0.53): h13.5
        HAb = Zone d'habitation A, secteur HAb (IBUS min. 0.53, selon plan spécial)
        HAg = Zone d'habitation A, secteur HAg (IBUS min. 0.53, selon plan spécial)
        HAh = Zone d'habitation A, secteur HAh (IBUS min. 0.53, selon plan spécial)
        HAe = Zone d'habitation A, secteur HAe (IBUS min. 0.47)
        HAj = Zone d'habitation A, secteur HAj (selon plan spécial)
        HAk = Zone d'habitation A, secteur HAk (selon plan spécial)
        HB = Zone d'habitation B (IBUS min. 0.67): h16.5
        HBa = Zone d'habitation B, secteur HBa (IBUS min. 0.60): h16.5
        HBb = Zone d'habitation B, secteur HBb (IBUS min. 0.60): h16.5
        HBc = Zone d'habitation B, secteur HBc (IBUS min. 0.60, selon plan spécial)
        HBd = Zone d'habitation B, secteur HBd (IBUS min. 0.67, selon plan spécial)`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h10.5
        MAa = Zone mixte A, secteur MAa (IBUS min. 0.53): h13.5
        MB = Zone mixte B (IBUS min. 0.67): h16.5`,
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.53)
        CAc = Zone centre A, secteur CAc (IBUS min. 0.53, selon plan spécial)
        CB = Zone centre B (IBUS min. 0.67, secteurs compris)`,
      work: `
        AA = Zone d'activités A (IBUS min. 0.53): h13.5
        AAa = Zone d'activités A, secteur AAa (IBUS min. 0.53): h38
        AAb = Zone d'activités A, secteur AAb (IBUS min. 0.53, selon plan spécial)`,
    }),
  municipality(6757, "Saignelégier", "Règlement communal sur les constructions de Saignelégier",
    "https://www.saignelegier.ch/FileDownload/Download/36", "2014-10-24", {
      residential: `
        HA = Zone d'habitation A: min.25 az.4 h10
        HAa = Zone d'habitation A, secteur HAa: min.25 az.4 h10.5
        HAb = Zone d'habitation A, secteur HAb: min.25 az.4
        HAc = Zone d'habitation A, secteur HAc (selon plan spécial)
        HAd = Zone d'habitation A, secteur HAd (selon plan spécial)
        HB = Zone d'habitation B: min.4 az.6 h13.5
        HBa = Zone d'habitation B, secteur HBa (selon plan spécial)
        HBb = Zone d'habitation B, secteur HBb: min.4 az.8
        HC = Zone d'habitation C: min.6 az.8 h16.5
        HCa = Zone d'habitation C, secteur HCa (selon plan spécial)
        HCb = Zone d'habitation C, secteur HCb (selon plan spécial)`,
      mixed: `
        MA = Zone mixte A: min.3 az.5 h10.5
        MAa = Zone mixte A, secteur MAa (selon plan spécial)
        MAb = Zone mixte A, secteur MAb (selon plan spécial)
        MAd = Zone mixte A, secteur MAd (selon plan spécial)
        MAc = Zone mixte A, secteur MAc: min.25 az.4 h10.5
        MB = Zone mixte B: min.4 az.6 h13.5
        MBa = Zone mixte B, secteur MBa (selon plan spécial)
        MBb = Zone mixte B, secteur MBb (selon plan spécial)`,
      centre: "CA = Zone centre A",
      work: `
        AA = Zone d'activités A: uz.6 h13.5
        AAa = Zone d'activités A, secteur AAa (selon plan spécial)
        AAc = Zone d'activités A, secteur AAc (selon plan spécial)`,
    }),
  municipality(6784, "Courgenay", "Règlement communal sur les constructions de Courgenay",
    "https://www.courgenay.ch/_doc/1060441", "1996-05-02", {
      residential: `
        HA = Zone d'habitation A: az.4 h12
        HAa = Zone d'habitation A, secteur HAa
        HAb = Zone d'habitation A, secteur HAb (selon plan spécial)
        HAc = Zone d'habitation A, secteur HAc (selon plan spécial)
        HAd = Zone d'habitation A, secteur HAd (selon plan spécial)
        HAe = Zone d'habitation A, secteur HAe (selon plan spécial)
        HAf = Zone d'habitation A, secteur HAf (selon plan spécial)
        HAg = Zone d'habitation A, secteur HAg: az.4
        HAh = Zone d'habitation A, secteur HAh: az.8
        HAi = Zone d'habitation A, secteur HAi: az.4
        HAj = Zone d'habitation A, secteur HAj: az.4`,
      mixed: "MA = Zone mixte A: az.6 h12",
      centre: "CA = Zone centre A",
      work: "AA = Zone d'activités A: h12",
    }),
  municipality(6771, "Alle", "Règlement communal sur les constructions d'Alle, modifié jusqu'en 2022",
    "https://www.alle.ch/wp-content/uploads/2026/08/6771_RCC_Alle.pdf", "1997-02-12", {
      residential: `
        HA = Zone d'habitation A: az.4 h12
        HAa = Zone d'habitation A, secteur HAa
        HAb = Zone d'habitation A, secteur HAb: az.8 h21
        HAc = Zone d'habitation A, secteur HAc (selon plan spécial)
        HAd = Zone d'habitation A, secteur HAd (selon plan spécial)
        HAe = Zone d'habitation A, secteur HAe (selon plan spécial): az.5
        HAf = Zone d'habitation A, secteur HAf (selon plan spécial): az.4
        HAg = Zone d'habitation A, secteur HAg (selon plan spécial): min.25 az.4
        HAh = Zone d'habitation A, secteur HAh (selon plan spécial): az.4
        HAi = Zone d'habitation A, secteur HAi (selon plan spécial): az.5
        HAj = Zone d'habitation A, secteur HAj: min.25 az.4
        HAk = Zone d'habitation A, secteur HAk (selon plan spécial): min.3 az.5`,
      mixed: `
        MA = Zone mixte A: az.6 h12
        MAa = Zone mixte A, secteur MAa (selon plan spécial): az.6`,
      centre: "CA = Zone centre A",
      work: `
        AA = Zone d'activités A: h14
        AAa = Zone d'activités A, secteur AAa: h12
        AAb = Zone d'activités A, secteur AAb: h14`,
    }),
  municipality(6754, "Le Noirmont", "Règlement communal sur les constructions du Noirmont",
    "https://www.noirmont.ch/files/329/R%C3%A8glements/R%C3%A8glement%20sur%20les%20constructions(RCC)_2026.pdf", "2026-08-20", {
      residential: `
        HA = Zone d'habitation A (IBUS 0.33 à 0.53): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS 0.33 à 0.53): h10.5
        HAb = Zone d'habitation A, secteur HAb (IBUS 0.33 à 0.67): h10.5
        HAc = Zone d'habitation A, secteur HAc (IBUS 0.53 à 0.80): h16.5
        HAd = Zone d'habitation A, secteur HAd (IBUS 0.53 à 0.80): h12.5
        HAg = Zone d'habitation A, secteur HAg (IBUS 0.33 à 0.53, selon plan spécial)
        HAh = Zone d'habitation A, secteur HAh (IBUS 0.33 à 0.53, selon plan spécial)
        HAk = Zone d'habitation A, secteur HAk (IBUS 0.33 à 0.53, selon plan spécial)
        HAi = Zone d'habitation A, secteur HAi (IBUS 0.33 à 0.90, selon plan spécial)
        HAj = Zone d'habitation A, secteur HAj (IBUS 0.53 à 0.80, selon plan spécial)
        HAl = Zone d'habitation A, secteur HAl (IBUS min. 0.53, selon plan spécial)
        HAm = Zone d'habitation A, secteur HAm (selon plan spécial)`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h10.5
        MAa = Zone mixte A, secteur MAa (IBUS 0.53 à 0.80): h10.5
        MAb = Zone mixte A, secteur MAb (IBUS 0.53 à 0.80, selon plan spécial)
        MB = Zone mixte B (IBUS min. 0.67): h13.5
        MBa = Zone mixte B, secteur MBa (IBUS min. 0.93, selon plan spécial)`,
      centre: `
        CA = Zone centre A (IBUS min. 0.67)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.67)
        CAc = Zone centre A, secteur CAc (IBUS min. 0.67)
        CB = Zone centre B (IBUS min. 0.53)
        CBa = Zone centre B, secteur CBa (IBUS min. 0.53)
        CBb = Zone centre B, secteur CBb (IBUS min. 0.53)
        CBc = Zone centre B, secteur CBc (IBUS min. 0.53)`,
      work: `
        AA = Zone d'activités A (IBUS min. 0.53): h12
        AAb = Zone d'activités A, secteur AAb (IBUS min. 0.53): h12
        AAc = Zone d'activités A, secteur AAc (IBUS min. 0.53): h12
        AAa = Zone d'activités A, secteur AAa (IBUS min. 0.53, selon plan spécial)
        AAd = Zone d'activités A, secteur AAd (IBUS min. 0.53): h14
        AAe = Zone d'activités A, secteur AAe (IBUS min. 0.53): h14
        AAf = Zone d'activités A, secteur AAf (selon plan spécial)`,
    }),
  municipality(6790, "Fontenais", "Règlement communal sur les constructions de Fontenais",
    "https://www.fontenais.ch/File/494/Fontenais%201.3%20RCC%20du%209%20janvier%202024.pdf", "2024-01-09", {
      residential: `
        HA = Zone d'habitation A (IBUS 0.33 à 0.55): h10.5
        HAd = Zone d'habitation A, secteur HAd (IBUS 0.40 à 0.80): h12
        HB = Zone d'habitation B (IBUS 0.53 à 0.80): h13
        HBa = Zone d'habitation B, secteur HBa: h14
        HBb = Zone d'habitation B, secteur HBb: h14`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h13
        MAa = Zone mixte A, secteur MAa (IBUS min. 0.67): h13`,
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.67)`,
      work: "AA = Zone d'activités A (IBUS min. 0.53): h13.5",
    }),
  municipality(6712, "Develier", "Règlement communal sur les constructions de Develier",
    "https://www.develier.ch/Htdocs/Files/v/6171.pdf/Reglement-communal-sur-les-constructions_2022.pdf?download=1", "2022-01-24", {
      residential: `
        HA = Zone d'habitation A (IBUS min. 0.33): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS min. 0.33): h10.5
        HB = Zone d'habitation B (IBUS min. 0.53): h13.5
        HBb = Zone d'habitation B, secteur HBb (IBUS min. 0.53): h13.5
        HBa = Zone d'habitation B, secteur HBa (IBUS min. 0.53)
        HBc = Zone d'habitation B, secteur HBc (IBUS min. 0.53)`,
      mixed: `
        MA = Zone mixte A (IBUS min. 0.53): h10.5
        MAa = Zone mixte A, secteur MAa (IBUS 0.80 à 1.07)
        MAb = Zone mixte A, secteur MAb (IBUS min. 0.53)
        MAc = Zone mixte A, secteur MAc (IBUS min. 0.53): h13.5`,
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.53)
        CAb = Zone centre A, secteur CAb (IBUS min. 0.53)`,
      work: `
        AA = Zone d'activités A (IBUS min. 0.67): h15
        AAa = Zone d'activités A, secteur AAa (IBUS min. 0.67): h13`,
    }),
  municipality(6742, "Les Bois", "Règlement communal sur les constructions des Bois",
    "https://www.lesbois.ch/Htdocs/Files/v/14421.pdf/140-01_Reglement-constructions.pdf?download=1", "2010-10-05", {
      residential: `
        HA = Zone d'habitation A: min.25 az.4 h12
        HAa = Zone d'habitation A, secteur HAa: min.25 az.4 h11.5
        HAb = Zone d'habitation A, secteur HAb: min.25 az.4
        HAc = Zone d'habitation A, secteur HAc: min.25 az.4
        HAd = Zone d'habitation A, secteur HAd: min.4 az.6`,
      mixed: `
        MA = Zone mixte A: min.25 az.5 h12
        MAa = Zone mixte A, secteur MAa: min.25 az.5`,
      centre: "CA = Zone centre A",
      work: `
        AA = Zone d'activités A: h12
        AAa = Zone d'activités A, secteur AAa (selon plan spécial)`,
    }),
  municipality(6743, "Les Breuleux", "Règlement communal sur les constructions des Breuleux, adopté le 14 décembre 2004",
    "https://www.breuleux.ch/files/47/Reglements/Reglement%20constructions.pdf", "2004-12-14", {
      residential: `
        HA = Zone d'habitation A: min.2 az.3 h10.5
        HAa = Zone d'habitation A, secteur HAa (selon plan spécial)
        HAb = Zone d'habitation A, secteur HAb (selon plan spécial)
        HAc = Zone d'habitation A, secteur HAc (selon plan spécial)
        HAd = Zone d'habitation A, secteur HAd (selon plan spécial)
        HAe = Zone d'habitation A, secteur HAe (selon plan spécial)
        HB = Zone d'habitation B: min.4 az.6 h13.5`,
      mixed: `
        MA = Zone mixte A: min.25 az.6 h13.5
        MAa = Zone mixte A, secteur MAa (selon plan spécial)
        MAb = Zone mixte A, secteur MAb (selon plan spécial)
        MAc = Zone mixte A, secteur MAc (selon plan spécial)
        MAd = Zone mixte A, secteur MAd: min.25 az.6 h7`,
      centre: `
        CA = Zone centre A
        CB = Zone centre B`,
      work: `
        AA = Zone d'activités A: h15.5
        AAa = Zone d'activités A, secteur AAa (selon plan spécial)`,
    }),
  municipality(6778, "Bure", "Règlement communal sur les constructions de Bure",
    "https://www.bure.ch/Htdocs/Files/v/f8624256f987097ac17f345583e3fa41b9c9014d03481f4a3e22e1fab0133a20.pdf/R18-Reglement-communal-sur-les-constructions-des-le-30.08.2024.pdf", "2024-08-30", {
      residential: `
        HA = Zone d'habitation A (IBUS min. 0.33): h10.5
        HAb = Zone d'habitation A, secteur HAb (IBUS min. 0.33): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS min. 0.33, selon plan spécial)
        HAc = Zone d'habitation A, secteur HAc (IBUS min. 0.47): h13.5`,
      mixed: "MA = Zone mixte A (IBUS min. 0.53): h10.5",
      centre: `
        CA = Zone centre A (IBUS min. 0.53)
        CAa = Zone centre A, secteur CAa (IBUS min. 0.53)
        CAb = Zone centre A, secteur CAb (IBUS min. 0.53)
        CB = Zone centre B (IBUS min. 0.67)
        CBa = Zone centre B, secteur CBa (IBUS min. 0.67)
        CBb = Zone centre B, secteur CBb (IBUS min. 0.67)`,
      work: "AA = Zone d'activités A (IBUS min. 0.53): h13.5",
    }),
  municipality(6724, "Soyhières", "Règlement communal sur les constructions de Soyhières",
    "https://www.soyhieres.ch/Htdocs/Files/v/6481.pdf/6724_RCC_Soyhieres---LATC-et-a-lOATC.pdf", "2025-05-16", {
      residential: `
        HA = Zone d'habitation A (IBUS 0.33 à 0.53): h10.5
        HAa = Zone d'habitation A, secteur HAa (IBUS 0.33 à 0.53): h10.5
        HAb = Zone d'habitation A, secteur HAb (IBUS 0.33 à 0.67, selon plan spécial)`,
      mixed: `
        MA = Zone mixte A (IBUS 0.53 à 0.80): h10.5
        MAa = Zone mixte A, secteur MAa (IBUS 0.53 à 0.80): h16
        MAb = Zone mixte A, secteur MAb (IBUS 0.53 à 0.80, selon plan spécial)`,
      centre: `
        CA = Zone centre A (IBUS 0.53 à 0.80)
        CAa = Zone centre A, secteur CAa (IBUS 0.53 à 0.80)
        CAb = Zone centre A, secteur CAb (IBUS 0.53 à 0.80)`,
      work: "AA = Zone d'activités A (IBUS 0.53 à 0.80): h13.5",
      public: "UA = Zone d'utilité publique A",
    }),
]);
