import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/** Delémont sets lowest floor area ratios (indice d'utilisation minimal) and total heights, but no highest ratio. */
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
]);
