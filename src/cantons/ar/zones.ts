import { federalUse, type ReadZone } from "../shared/oereb";

/** Names end with the zone's abbreviation, sometimes in two parts: "Kernzone K3", "Gewerbezone GE I". */
export const readZone: ReadZone = ({ theme, text, typeCode, documents }) => {
  const use = theme === "ch.Nutzungsplanung" ? federalUse(typeCode) : null;
  if (!use) return null;
  const code = /\S{4,} ((?:\S{1,4} )?\S{1,5})$/.exec(text)?.[1] ?? text;
  // The building code carries only the municipality's name as title. Plans and their changes carry a date.
  const provisions = documents.filter(({ kind }) => kind === "provision");
  const buildingCode = provisions.find(({ title }) => !/\d/.test(title)) ?? provisions[0];
  return { code, name: text, use, documentUrl: buildingCode?.url ?? null };
};
