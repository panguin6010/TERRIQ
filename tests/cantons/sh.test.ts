import { expect, it } from "vitest";
import { districts, rules } from "@/cantons/sh/rules";
import { toExactZone, type SchaffhausenZoneProperties } from "@/cantons/sh/zones";

/** Answers of wfs.geo.sh.ch from 2026-12-28, with fewer documents and points. */
const answer: SchaffhausenZoneProperties = {
  uuid: "376ecd14-d5e2-456f-aeb5-8cdbbd3cfbbb", gemeinde: "Schaffhausen", ortsteil: "Schaffhausen",
  zonentyp_abkuerzung: "W3", zonentyp_gemeinde: "Wohnzone mit 3 Vollgeschossen", zonentyp_kanton_code: "113.0",
  zonentyp_nutzungsziffer: "0.55", zonentyp_nutzungsziffer_art: "Ausnützungsziffer",
  rechtsdokumente: '{"dokumente":[{ "titel" : "Verordnung zum Baugesetz", "url" : "https://www.lexfind.ch/tolv/73883/de" },{ "titel" : "Bauordnung Schaffhausen", "url" : "https://data.geo.sh.ch/oereb/13403_SHA_101_RE_1.pdf" }]}',
};
const border = { type: "Polygon" as const, coordinates: [[[2688878.11, 1281887.806, 0], [2688856.048, 1281901.203, 0], [2688840.323, 1281910.751, 0], [2688878.11, 1281887.806, 0]]] };
const zone = (changes: Partial<SchaffhausenZoneProperties>, bfs = 2939) => toExactZone({ ...answer, ...changes }, border, bfs);

it("SH reads the border, the building code and its figures", () => {
  expect(zone({})).toMatchObject({
    code: "W3", name: "Wohnzone mit 3 Vollgeschossen", use: "residential", floors: 3, azMax: 0.55, inForce: true,
    documentUrl: "https://data.geo.sh.ch/oereb/13403_SHA_101_RE_1.pdf",
    geometry: { type: "Polygon", coordinates: [[[2688878.11, 1281887.806], [2688856.048, 1281901.203], [2688840.323, 1281910.751], [2688878.11, 1281887.806]]] },
  });
});

it("SH keeps the zones of former municipalities apart from the town's", () => {
  expect(zone({ zonentyp_abkuerzung: "E", zonentyp_gemeinde: "Ergänzungszone für die Altstadt" })).toMatchObject({ use: "mixed", floors: 4, azMax: 1.5 });
  expect(zone({ ortsteil: "Hemmental", zonentyp_abkuerzung: "E", zonentyp_gemeinde: "Einfamilienhauszone" })).toMatchObject({ use: "residential", floors: 2, azMax: 0.45 });
  expect(zone({ gemeinde: "Thayngen", ortsteil: "Opfertshofen", zonentyp_abkuerzung: "D" }, 2920)).toMatchObject({ use: "centre", floors: 2 });
  expect(zone({ gemeinde: "Thayngen", ortsteil: "Bibern", zonentyp_abkuerzung: "K", zonentyp_kanton_code: "142.0", zonentyp_nutzungsziffer: null }, 2920)).toMatchObject({ use: "centre", floors: null, azMax: null });
});

it("SH uses the plan's figure for zones that are missing in the code we read", () => {
  const other = { gemeinde: "Neuhausen am Rheinfall", ortsteil: "Neuhausen am Rheinfall", zonentyp_abkuerzung: "SEA", zonentyp_kanton_code: "141.0", zonentyp_nutzungsziffer_art: "Baumassenziffer" };
  expect(zone({ ...other, zonentyp_nutzungsziffer: "4.8" }, 2937)).toMatchObject({ use: "centre", bmzMax: 4.8, azMax: null, floors: null });
  expect(zone({ ...other, zonentyp_nutzungsziffer: "0" }, 2937)).toMatchObject({ bmzMax: null });
  // The plan gives 0.7 here, but the building code sets no AZ.
  expect(zone({ gemeinde: "Büttenhardt", ortsteil: "Büttenhardt", zonentyp_abkuerzung: "K", zonentyp_nutzungsziffer: "0.7" }, 2914)).toMatchObject({ azMax: null, heightMax: 12.5 });
});

it("SH survives missing documents, and never offers public or nursery zones as building land", () => {
  expect(zone({ rechtsdokumente: null, zonentyp_abkuerzung: "ZöBAG", zonentyp_kanton_code: "151.0" })).toMatchObject({ use: "public", documentUrl: null });
  expect(zone({ gemeinde: "Hallau", ortsteil: "Hallau", zonentyp_abkuerzung: "Gä1", zonentyp_kanton_code: "124.0" }, 2971)).toMatchObject({ use: "restricted" });
});

it("SH has a building code for each of its 26 municipalities", () => {
  expect(Object.keys(rules)).toHaveLength(26);
  expect(Object.keys(districts)).toHaveLength(5);
});
