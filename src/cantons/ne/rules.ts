import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

/**
 * Neuchâtel's codes limit the density in m3/m2, which is the BMZ, and the height of the eaves, which is not a total height and is left out.
 * The old town's density in Les Verrières reads "30.m3/m2", clearly a misprint, so it is left out too.
 */
export const rules = byNumber([
  municipality(6511, "Les Verrières", "Règlement d'aménagement des Verrières du 21 décembre 1994, art. 13.01-13.09",
    "https://www.lesverrieres.ch/files/Reglement_amenagement.pdf", "1994-12-21", {
      residential: `
        ZFD = Zone résidentielle à faible densité: f2 bmz1.5 uz.25
        ZPL = Zone résidentielle à faible densité soumise à plans de lotissement (habitat groupé; individuel 1.5 m3/m2 et 25 %): f2 bmz2 uz.3
        ZMD = Zone résidentielle à moyenne densité: f3 bmz2 uz.25
        ZPQ = Zone résidentielle à moyenne densité soumise à plans de quartier: f3 bmz2 uz.25`,
      centre: "ZAL = Zone d'ancienne localité: f3 uz.4",
      work: "ZI = Zone industrielle: f3 bmz3 uz.5",
      public: "ZUP = Zone d'utilité publique (selon l'emplacement)",
      other: "ZSP = Zone de sport: bmz.5 uz.1",
    }),
]);
