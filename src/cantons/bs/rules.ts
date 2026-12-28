import { municipality } from "../shared/figures";
import { byNumber } from "../shared/rules";

const law = "https://www.gesetzessammlung.bs.ch/app/de/texts_of_law/730.100";

/**
 * One cantonal law sets the figures. The AZ counts, or a "Vergleichsprojekt" where that allows more (§ 5), so a plot may
 * carry more than the AZ. The national data files the same numbered zones under housing, mixed use or centres.
 */
const numbered = `
  2a = Zone 2a (mit Vergleichsprojekt evtl. mehr): f2 az.6
  2 = Zone 2 (mit Vergleichsprojekt evtl. mehr): f2 az.7
  3 = Zone 3 (mit Vergleichsprojekt evtl. mehr): f3 az1
  4 = Zone 4 (mit Vergleichsprojekt evtl. mehr): f4 az1.5
  5a = Zone 5a (mit Vergleichsprojekt evtl. mehr): f5 az1.8
  5 = Zone 5: f5
  6 = Zone 6: f6`;
const conserved = `
  Schutzzone = Stadt- und Dorfbild-Schutzzone
  Schonzone = Stadt- und Dorfbild-Schonzone`;

// Bettingen is left out: its zoning is being revised, and its own zones couldn't be checked.
export const rules = byNumber([
  municipality(2701, "Basel", "Bau- und Planungsgesetz Basel-Stadt, §§ 5, 7, 10 und 36", law, "2026-08-18", {
    residential: numbered, mixed: numbered, centre: numbered + conserved, restricted: conserved,
    work: "7 = Zone 7, Industrie- und Gewerbezone",
  }),
  municipality(2703, "Riehen", "Bau- und Planungsgesetz Basel-Stadt, §§ 5, 7, 10 und 36, und Zonenordnung Riehen", law, "2026-08-18", {
    residential: `${numbered}
      2R = Zone 2R, Ein- und Zweifamilienhäuser: f2 az.6 uz.2`,
    mixed: numbered, centre: numbered + conserved, restricted: conserved,
    work: "Arbeitszone Riehen",
  }),
]);
