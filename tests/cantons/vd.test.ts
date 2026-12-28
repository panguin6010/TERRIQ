import { afterEach, expect, it, vi } from "vitest";
import type { Restriction } from "@/cantons/shared/oereb";
import { rules } from "@/cantons/vd/rules";
import { lookupZone, readPlot, readZone } from "@/cantons/vd/zones";
import { withRules } from "@/data/lookup";

// Texts, legends and titles as the service wrote them on 2026-12-28.
const entry = (text: string, legend: string | null, share = 1, documents: Restriction["documents"] = []): Restriction =>
  ({ theme: "ch.Nutzungsplanung", subTheme: "ch.VD.Affectationsprimaires", text, legend, typeCode: "x", area: 1, share, inForce: true, documents });
const own = (type: string, name: string, share?: number) => entry(type, `${type} (${name})`, share);

it.each([
  ["Zone d'habitation de très faible densité 15 LAT", "Zone de villas I", "Zone de villas I", "residential"],
  ["Zone d'habitation de forte densité 15 LAT", "Zone mixte de forte densité", "Zone mixte de forte densité", "mixed"],
  ["Zone centrale 15 LAT", "Zone ville et village", "Zone ville et village", "centre"],
  ["Zone d'activités économiques 15 LAT", "Zone industrielle", "Zone industrielle", "work"],
  ["Zone de verdure 15 LAT", "Zone de verdure", "Zone de verdure", "restricted"],
  ["Zone de desserte 15 LAT", "Domaine public", "Domaine public", "other"],
])("VD reads %s (%s)", (type, name, code, use) => expect(readZone(own(type, name))).toEqual({ code, name: code, use }));

it("VD falls back to the canton's type and skips everything that is not a primary zone", () => {
  expect(readZone(entry("Zone viticole 16 LAT", null))).toEqual({ code: "Zone viticole", name: "Zone viticole", use: "other" });
  expect(readZone({ ...own("Zone centrale 15 LAT", "Village"), subTheme: "ch.VD.Affectationssuperposees" })).toBeNull();
  expect(readPlot([own("Zone d'habitation de faible densité 15 LAT", "Zone de villas", 0.2), entry("Affectation non renseignée", null, 0.8)])).toBeNull();
});

it("VD links the code that counts and adds the figures", () => {
  const doc = (title: string) => ({ title, url: `https://x/${title}`, kind: "provision" as const });
  const general = [
    doc("Règlement communal sur la protection des arbres"),
    doc("Règlement sur les constructions et l'aménagement du territoire"),
    doc("Modification du Règlement du Plan général d'affectation"),
  ];
  const zone = (documents: Restriction["documents"]) =>
    readPlot([entry("Zone d'habitation de faible densité 15 LAT", "Zone d'habitation de faible densité 15 LAT (Zone d'habitation I)", 1, documents)])!;
  expect(withRules(zone(general), rules[5606]!)).toMatchObject({ documentUrl: general[1]!.url, floors: 3, azMax: 0.525 });
  const quarter = doc("Plan de quartier centre ville Règlement");
  expect(zone([...general, quarter]).documentUrl).toBe(quarter.url);
});

afterEach(() => vi.unstubAllGlobals());

it("VD asks again when the service leaves out zones", async () => {
  const answer = (percent: number) => Response.json({ Item: { RealEstate: { RestrictionOnLandownership: [{
    LegendText: [{ Language: 1, Text: "Zone centrale 15 LAT" }], Theme: { Code: "ch.Nutzungsplanung", SubCode: "ch.VD.Affectationsprimaires" },
    Lawstatus: { Code: 0 }, PartInPercent: percent,
  }] } } });
  const fetch = vi.fn().mockResolvedValueOnce(answer(40)).mockResolvedValueOnce(answer(100));
  vi.stubGlobal("fetch", fetch);
  const plot = { egrid: "CH1", number: "1", bfs: 5586, e: 0, n: 0 };
  expect(await lookupZone(plot)).toMatchObject({ code: "Zone centrale", share: 1 });
  expect(fetch).toHaveBeenCalledTimes(2);
  fetch.mockImplementation(async () => answer(40));
  await expect(lookupZone(plot)).rejects.toThrow("whole plot");
});
