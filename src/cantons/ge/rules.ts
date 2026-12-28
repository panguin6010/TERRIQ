import { zones } from "../shared/figures";

const names = [
  "Aire-la-Ville", "Anières", "Avully", "Avusy", "Bardonnex", "Bellevue", "Bernex", "Carouge (GE)", "Cartigny", "Céligny",
  "Chancy", "Chêne-Bougeries", "Chêne-Bourg", "Choulex", "Collex-Bossy", "Collonge-Bellerive", "Cologny", "Confignon",
  "Corsier (GE)", "Dardagny", "Genève", "Genthod", "Le Grand-Saconnex", "Gy", "Hermance", "Jussy", "Laconnex", "Lancy",
  "Meinier", "Meyrin", "Onex", "Perly-Certoux", "Plan-les-Ouates", "Pregny-Chambésy", "Presinge", "Puplinge", "Russin",
  "Satigny", "Soral", "Thônex", "Troinex", "Vandoeuvres", "Vernier", "Versoix", "Veyrier",
];

const dense = `
  1 = 1re zone
  2 = 2e zone
  3 = 3e zone
  4A = 4e zone urbaine
  4B = 4e zone rurale`;

/**
 * One cantonal law covers all 45 municipalities (BFS 6601 to 6645). Only the 5th zone has a floor area ratio. The other
 * zones limit the height by the distance between buildings, which one figure can't express.
 */
const building = zones({
  residential: `${dense}
    5 = 5e zone, villas (0.30 avec un standard énergétique, plus sous conditions): az.25`,
  mixed: dense,
  centre: dense,
  restricted: "4BP = 4e zone rurale protégée",
});
const source = {
  title: "Loi sur les constructions et les installations diverses (LCI, L 5 05), art. 18-59",
  url: "https://www.lexfind.ch/tolv/255440/fr", inForceSince: "2025-09-01", checkedOn: "2026-12-28",
};

export const rules = Object.fromEntries(names.map((name, index) => [6601 + index, { bfs: 6601 + index, name, zones: building, source }]));
