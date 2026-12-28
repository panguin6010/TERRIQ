import { describe, expect, it } from "vitest";
import { glarusUse, rules, toExactZones } from "@/cantons/gl/zones";
import { readGml } from "@/cantons/shared/gml";

/** Answers of wfs.geo.gl.ch from 2026-12-28, with fewer features, points and attributes. */
const zones = (bfs: number, attributes: Record<string, string>) => readGml(`<?xml version="1.0" encoding="UTF-8"?>
<wfs:FeatureCollection xmlns:qgs="http://www.qgis.org/gml" xmlns:gml="http://www.opengis.net/gml">
<gml:featureMember>
 <qgs:ch.gl.planning.np-${bfs}_grundnutzung-zonenflaeche gml:id="ch.gl.planning.np-${bfs}_grundnutzung-zonenflaeche.6580">
  <qgs:geometry>
   <gml:Polygon srsName="EPSG:2056">
    <gml:exterior>
     <gml:LinearRing>
      <gml:posList srsDimension="2">2723511.015 1211972.666 2723527.875 1211979.506 2723476.011 1211966.591 2723511.015 1211972.666</gml:posList>
     </gml:LinearRing>
    </gml:exterior>
   </gml:Polygon>
  </qgs:geometry>
${Object.entries(attributes).map(([key, value]) => `  <qgs:${key}>${value}</qgs:${key}>`).join("\n")}
 </qgs:ch.gl.planning.np-${bfs}_grundnutzung-zonenflaeche>
</gml:featureMember>
</wfs:FeatureCollection>`).flatMap((feature) => toExactZones(feature, rules[bfs]));

const wa3 = { t_ili_tid: "008262b9", zonentyp_code: "13-03-01", zonentyp: "Wohn- und Arbeitszone 3", zonentyp_abkuerzung: "WA3", hauptnutzung_code: "13", rechtsstatus: "inKraft" };

describe("canton Glarus", () => {
  it("adds the storeys of Glarus", () => {
    expect(zones(1632, wa3)).toEqual([expect.objectContaining({
      sourceId: "008262b9", code: "WA3", use: "mixed", floors: 3, azMax: null,
      documentUrl: "https://oereblex.gl.ch/api/attachments/205",
      geometry: { type: "Polygon", coordinates: [[[2723511.015, 1211972.666], [2723527.875, 1211979.506], [2723476.011, 1211966.591], [2723511.015, 1211972.666]]] },
    })]);
  });

  it("says in the name that Glarus Nord limits covered ground", () => {
    const [zone] = zones(1630, { ...wa3, zonentyp: "Wohnzone dicht", zonentyp_abkuerzung: "Wd II", hauptnutzung_code: "11" });
    expect(zone).toMatchObject({ code: "Wd II", name: "Wohnzone dicht (bebaute Fläche max. 40 %)", use: "residential", floors: null, azMax: null, uezMax: 0.4 });
  });

  it("gives Glarus Süd its zone names without figures", () => {
    const [zone] = zones(1631, { t_ili_tid: "x", zonentyp_code: "123161", zonentyp: "Wohnzone 3a", hauptnutzung_code: "11", rechtsstatus: "inKraft" });
    expect(zone).toMatchObject({ code: "Wohnzone 3a", use: "residential", floors: null, azMax: null, documentUrl: null });
  });

  it("leaves out zones that are not in force, not for building or without a type", () => {
    expect(zones(1632, { ...wa3, rechtsstatus: "laufendeAenderung" })).toEqual([]);
    expect(zones(1632, { ...wa3, hauptnutzung_code: "21" })).toEqual([]);
    expect(zones(1630, { zonentyp: "Deponiezone", rechtsstatus: "inKraft" })).toEqual([]);
  });

  it("does not offer railway and airfield land as building land", () => {
    expect(glarusUse("12", "Bahnhofzone")).toBe("restricted");
    expect(glarusUse("12", "Flugplatzzone A")).toBe("restricted");
    expect(glarusUse("12", "Arbeitszone 1")).toBe("work");
  });
});
