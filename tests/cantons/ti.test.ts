import { expect, it } from "vitest";
import type { Restriction } from "@/cantons/shared/oereb";
import { rules } from "@/cantons/ti/rules";
import { readPlot, readZone } from "@/cantons/ti/zones";
import { withRules } from "@/data/lookup";

const entry = (text: string, share = 1, subTheme: string | null = null): Restriction =>
  ({ theme: "ch.Nutzungsplanung", subTheme, text, legend: null, typeCode: "x", area: 1, share, inForce: true, documents: [] });

// Texts as the service wrote them on 2026-12-28.
it.each([
  ["RI7 - Zona residenziale intensiva a 7 piani (GdS II)", "RI7", "RI7 - Zona residenziale intensiva a 7 piani", "residential", 7],
  ["Zona residenziale estensiva (R2)", "R2", "Zona residenziale estensiva (R2)", "residential", null],
  ["Zona residenziale - semi intensiva - R3", "R3", "Zona residenziale - semi intensiva - R3", "residential", null],
  ["Zona residenziale media (R4) (PR89)", "Zona residenziale media (R4) (PR89)", "Zona residenziale media (R4) (PR89)", "residential", null],
  ["ZONA RESIDENZIALE COMMERCIALE", "ZONA RESIDENZIALE COMMERCIALE", "ZONA RESIDENZIALE COMMERCIALE", "mixed", null],
  ["ZONA DEI NUCLEI VECCHI", "ZONA DEI NUCLEI VECCHI", "ZONA DEI NUCLEI VECCHI", "centre", null],
  ["Zona agricola", "Zona agricola", "Zona agricola", "other", null],
])("TI reads %s", (text, code, name, use, floors) => expect(readZone(entry(text))).toEqual({ code, name, use, floors }));

it.each(["Zona di interesse archeologico", "Limite del bosco accertato a contatto con la zona edificabile", "Linea d'arretramento", "Zona sospesa"])(
  "TI skips %s", (text) => expect(readZone(entry(text))).toBeNull());

it("TI counts a zone once when several plans repeat it", () => {
  const plot = readPlot([entry("Zona residenziale estensiva", 0.5, "zone"), entry("Zona residenziale estensiva", 0.5, "traffic"), entry("Zona agricola", 0.5, "zone")]);
  expect(plot).toMatchObject({ use: "residential", share: 0.5 });
  expect(readPlot([entry("Zona residenziale estensiva", 0.2), entry("Zona sospesa", 0.8)])).toBeNull();
});

it("TI adds the figures of the building code", () => {
  const figures = (text: string, bfs: number) => withRules(readPlot([entry(text)])!, rules[bfs]!);
  expect(figures("Zona residenziale a 3 piani collinare", 5091)).toMatchObject({ code: "R3c", floors: 3, azMax: 0.5, uezMax: 0.25 });
  expect(figures("ZONA RESIDENZIALE COMMERCIALE", 5108)).toMatchObject({ code: "RC", azMin: 0.8, azMax: 1.6 });
  expect(figures("Zona residenziale media (R4) (PR89)", 5118).azMax).toBeNull();
});

it("TI codes are unique within a municipality and short enough to confirm by hand", () => {
  for (const { zones } of Object.values(rules)) {
    expect(new Set(zones.map(({ code }) => code)).size).toBe(zones.length);
    expect(zones.every(({ code }) => code.length <= 40)).toBe(true);
  }
});
