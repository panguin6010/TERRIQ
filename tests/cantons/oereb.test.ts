import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { federalUse, mainZone, readRestrictions, type Restriction } from "@/cantons/shared/oereb";

/** Real answers, shortened, fetched on 2026-12-28. One per way of writing the federal format. */
const extract = (canton: string) => JSON.parse(readFileSync(new URL(`./oereb/${canton}.json`, import.meta.url), "utf8")) as unknown;
const read = (canton: string) => readRestrictions(extract(canton));

describe("ÖREB reader", () => {
  it.each([
    ["sg", "BauG Wohnzone W3", 764, 0.617],
    ["ai", "Wohnzone W3", 4687, 0.583],
    ["gl", "Kernzone Wiederaufbaugebiet Glarus", 180, 1],
    ["fr", "Zone de ville 1 (ZV)", 891, 1],
    ["ti", "Zona Comparti Speciali CSP", 493, 1],
    ["ur", "73B (rkr) Gemeindliche Nutzungsplanung Grundnutzung Altdorf", 652, 1],
  ])("reads the zone in %s", (canton, text, area, share) => {
    const found = read(canton).find((restriction) => restriction.text === text);
    expect(found).toMatchObject({ theme: "ch.Nutzungsplanung", text, area, inForce: true });
    expect(found!.share).toBeCloseTo(share, 3);
    expect(found!.documents[0]!.url).toMatch(/^https:/);
  });

  it("takes the name from the legend where the text only names the map layer", () => {
    expect(read("ur")[0]!.legend).toBe("Wohnzone 2");
    expect(read("ow").find(({ text }) => text === "Grundnutzung (Sarnen)")!.legend).toBeTruthy();
  });

  it("has no share for lines", () => expect(read("ti")[0]).toMatchObject({ text: "Linea d'arretramento", area: null, share: null }));

  it("works out the share from the area when the extract leaves it out", () => {
    const entry = { AreaShare: "50", Lawstatus: { Code: "inForce" } };
    expect(readRestrictions({ RealEstate: { LandRegistryArea: "200", RestrictionOnLandownership: entry } })[0]!.share).toBe(0.25);
  });

  it("does not take an error page for an empty plot", () => expect(() => readRestrictions({ error: "maintenance" })).toThrow());
});

describe("main zone", () => {
  const part = (text: string, typeCode: string, share: number, more: Partial<Restriction> = {}): Restriction => ({
    theme: "ch.Nutzungsplanung", subTheme: null, text, legend: null, typeCode, area: null, share, inForce: true, documents: [], ...more,
  });
  const byNumber = (restriction: Restriction) => {
    const use = federalUse(restriction.typeCode);
    return use && { code: restriction.text, name: restriction.text, use };
  };

  it("prefers building land over a larger field", () =>
    expect(mainZone([part("L", "2110", 0.7), part("W2", "1110", 0.3)], byNumber)).toMatchObject({ code: "W2", share: 0.3 }));
  it("ignores a sliver of building land", () =>
    expect(mainZone([part("K3", "1420", 0.001), part("OE", "1510", 0.992)], byNumber)).toMatchObject({ code: "OE", use: "public" }));
  it("adds up the parts of one zone", () =>
    expect(mainZone([part("W3", "1120", 0.4), part("W2", "1110", 0.3), part("W2", "1110", 0.3)], byNumber)).toMatchObject({ code: "W2", share: 0.6 }));
  it("skips overlays and zones that are not in force", () =>
    expect(mainZone([part("QP", "6220", 1), part("W4", "1130", 1, { inForce: false })], byNumber)).toBeNull());
  it("links the building code rather than its approval", () => {
    const documents = ["Zonenplan - Genehmigung", "Baureglement", "Baureglement"].map((title, index) => ({ title, url: `https://x.ch/${index}`, kind: "provision" as const }));
    expect(mainZone([part("W3", "1120", 1, { documents })], byNumber)!.documentUrl).toBe("https://x.ch/2");
  });
});
