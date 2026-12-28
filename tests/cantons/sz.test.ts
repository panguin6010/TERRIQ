import { describe, expect, it } from "vitest";
import canton from "@/cantons/sz";
import { municipalities } from "@/cantons/sz/rules";
import { schwyzUse, toExactZones } from "@/cantons/sz/zones";
import { readGml } from "@/cantons/shared/gml";

/** Answers of map.geo.sz.ch from 2026-12-28, with fewer features and points. */
const member = (slug: string, id: string, typ: string, legend: string, geolink: string, hole = "") => `
    <gml:featureMember>
      <ms:ch.sz.a094b.oereb.raumplanung.nutzungsplanung_kommunal.${slug}.grundnutzung gml:id="ch.sz.a094b.oereb.raumplanung.nutzungsplanung_kommunal.${slug}.grundnutzung.${id}">
        <gml:boundedBy>
        	<gml:Envelope srsName="EPSG:2056">
        		<gml:lowerCorner>2697347.133000 1228097.428000</gml:lowerCorner>
        		<gml:upperCorner>2697401.392000 1228140.055000</gml:upperCorner>
        	</gml:Envelope>
        </gml:boundedBy>
        <ms:geom>
          <gml:Polygon srsName="EPSG:2056">
            <gml:exterior>
              <gml:LinearRing>
                <gml:posList srsDimension="2">2697397.119000 1228138.381000 2697399.805000 1228097.428000 2697347.133000 1228125.091000 2697397.119000 1228138.381000 </gml:posList>
              </gml:LinearRing>
            </gml:exterior>${hole}
          </gml:Polygon>
        </ms:geom>
        <ms:typ>${typ}</ms:typ>
        <ms:legend_text>${legend}</ms:legend_text>
        <ms:geolink>${geolink}</ms:geolink>
      </ms:ch.sz.a094b.oereb.raumplanung.nutzungsplanung_kommunal.${slug}.grundnutzung>
    </gml:featureMember>`;
const link = (id: number) => `&lt;a target=&quot;_blank&quot; href=&quot;https://oereblex.sz.ch/api/geolinks/${id}&quot;&gt;Dokumente&lt;/a&gt;`;
const collection = (...members: string[]) => `<?xml version='1.0' encoding="UTF-8" ?>
<wfs:FeatureCollection xmlns:ms="http://mapserver.gis.umn.edu/mapserver" xmlns:gml="http://www.opengis.net/gml">${members.join("")}
</wfs:FeatureCollection>`;
const hole = `
            <gml:interior>
              <gml:LinearRing>
                <gml:posList srsDimension="2">2697390.0 1228125.0 2697391.0 1228125.0 2697390.0 1228126.0 2697390.0 1228125.0</gml:posList>
              </gml:LinearRing>
            </gml:interior>`;
const zones = (slug: string, ...members: string[]) =>
  readGml(collection(...members)).flatMap((feature) => toExactZones(feature, municipalities[slug]!));

describe("canton Schwyz", () => {
  it("reads border, document and figures of a zone, despite the legend's typing error", () => {
    const [zone, ...rest] = zones("wollerau", member("wollerau", "0f072157-46f9-4460-a0da-86189d752037", "11.4.1", "Wohnzone 4 Geschose", link(1569), hole));
    expect(rest).toEqual([]);
    expect(zone).toMatchObject({
      sourceId: "0f072157-46f9-4460-a0da-86189d752037", code: "W4", name: "Wohnzone 4 Geschosse", use: "residential",
      floors: 4, azMax: 0.65, inForce: true, documentUrl: "https://oereblex.sz.ch/api/geolinks/1569",
    });
    expect(zone!.geometry).toEqual({
      type: "Polygon",
      coordinates: [
        [[2697397.119, 1228138.381], [2697399.805, 1228097.428], [2697347.133, 1228125.091], [2697397.119, 1228138.381]],
        [[2697390, 1228125], [2697391, 1228125], [2697390, 1228126], [2697390, 1228125]],
      ],
    });
  });

  it("gives the higher ratio of a mixed zone together with its limit for housing", () => {
    const [zone] = zones("schwyz", member("schwyz", "a", "13.2.1", "3-geschossige Wohnzone mit Gewerbeerleichterung", link(1475)));
    expect(zone).toMatchObject({ code: "WG3", use: "mixed", floors: 3, azMax: 0.66, azHousingMax: 0.55 });
  });

  it("does not turn other measures into an AZ", () => {
    const [einsiedeln] = zones("einsiedeln", member("einsiedeln", "a", "11.3.1", "Wohnzone 3", link(1167)));
    expect(einsiedeln).toMatchObject({ code: "W3", azMax: null, uezMax: 0.24 });
    const [innerthal] = zones("innerthal", member("innerthal", "a", "11.3.1", "Wohnzone A", link(1890)));
    expect(innerthal).toMatchObject({ code: "WA", azMax: null, name: "Wohnzone A (Geschossflächenziffer 0.55)" });
  });

  it("keeps zones without a rule, and leaves out land outside the building zones", () => {
    const found = zones("wollerau",
      member("wollerau", "a", "15.1.1", "Zone für öffentliche Bauten und Anlagen", "- - -"),
      member("wollerau", "b", "21.1.1", "Landwirtschaftszone", link(1569)));
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ use: "public", floors: null, azMax: null, documentUrl: null });
  });

  it("does not offer market gardens and protected sites as building land", () => {
    expect(schwyzUse("12.9.1", "Zone für gewerblichen Gartenbau")).toBe("restricted");
    expect(schwyzUse("14.1.2", "Schutzzone historischer und kultureller Stätten")).toBe("restricted");
    expect(schwyzUse("12.1.1", "Gewerbezone")).toBe("work");
  });

  it("fails on an error page instead of reporting no zones", () => {
    expect(() => readGml("<ServiceExceptionReport/>")).toThrow("feature collection");
  });

  it("has consistent rules for all 30 municipalities", () => {
    const all = Object.values(canton.rules);
    expect(all).toHaveLength(30);
    for (const { name, zones: rules } of all) {
      expect(new Set(rules.map((rule) => rule.name)).size, name).toBe(rules.length);
      for (const rule of rules) {
        for (const ratio of [rule.azMax, rule.azHousingMax, rule.uezMax]) if (ratio != null) expect(ratio > 0 && ratio <= 1.2, `${name} ${rule.code}`).toBe(true);
        if (rule.azHousingMax != null) expect(rule.azHousingMax, `${name} ${rule.code}`).toBeLessThan(rule.azMax!);
      }
    }
  });
});
