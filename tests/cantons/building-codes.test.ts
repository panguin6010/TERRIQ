import { describe, expect, it } from "vitest";
import municipalities from "../../data/municipalities.json";
import { cantons } from "@/cantons";
import { municipality, zones } from "@/cantons/shared/figures";

const covered = ["BE", "BL", "BS", "GE", "GR", "JU", "NE", "SH", "SO", "TG", "VS", "ZG"] as const;

it("reads zones with and without an abbreviation and figures", () => {
  expect(zones({ residential: "W3 = Wohnzone 3 (GFZ 1.05): h16", centre: "\n  Dorfkernzone: f3 az.55\n  K = Kernzone\n" })).toEqual([
    { code: "W3", name: "Wohnzone 3 (GFZ 1.05)", use: "residential", floors: null, azMin: null, azMax: null, heightMax: 16 },
    { code: "Dorfkernzone", name: "Dorfkernzone", use: "centre", floors: 3, azMin: null, azMax: 0.55 },
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
  ]);
  expect(() => zones({ mixed: "WA3 = Wohn- und Arbeitszone: x3" })).toThrow('Cannot read "x3"');
  expect(municipality(1, "A", "T", "https://a.ch", "2020-01-01", {}).source.checkedOn).toMatch(/^\d{4}-\d\d-\d\d$/);
});

describe.each(covered)("%s building codes", (canton) => {
  const all = Object.entries(cantons[canton].rules);
  const names = new Map((municipalities as unknown as Record<string, [number, string][]>)[canton]);

  it("lists each zone once per use, with believable figures", () => {
    expect(all.length).toBeGreaterThan(0);
    for (const [bfs, rules] of all) {
      expect(rules.bfs).toBe(Number(bfs));
      expect(names.get(rules.bfs)).toBe(rules.name);
      expect(rules.source.url).toMatch(/^https:\/\//);
      expect(rules.source.inForceSince).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(new Set(rules.zones.map(({ code, use }) => `${code} ${use}`)).size, rules.name).toBe(rules.zones.length);
      for (const zone of rules.zones) {
        const label = `${rules.name} ${zone.code}`;
        const within = (value: number | null | undefined, low: number, high: number) =>
          expect(value == null || (value >= low && value <= high), label).toBe(true);
        within(zone.floors, 1, 11);
        within(zone.azMax, 0.05, 2.5);
        within(zone.azMin, 0.2, zone.azMax ?? 1.5);
        within(zone.azHousingMax, 0.2, zone.azMax ?? 0);
        within(zone.uezMax, 0.1, 0.8);
        within(zone.bmzMax, 0.4, 10);
        within(zone.heightMax, 6.5, 50);
      }
    }
  });
});

it("keeps figures as the codes state them", () => {
  const zone = (canton: (typeof covered)[number], bfs: number, code: string) => cantons[canton].rules[bfs]!.zones.find((found) => found.code === code);
  expect(zone("ZG", 1711, "W3")).toMatchObject({ floors: 3, azMax: 0.65 });
  expect(zone("ZG", 1702, "WA3")).toMatchObject({ floors: 3, azMax: 0.9, azHousingMax: 0.7 });
  expect(zone("GR", 3921, "W4")).toMatchObject({ azMax: null, uezMax: 0.3, heightMax: 17.2 });
  expect(zone("GR", 3955, "W2a")).toMatchObject({ azMax: 0.53, heightMax: 12 });
  expect(zone("GR", 3790, "W3")).toMatchObject({ azMax: null, bmzMax: 0.75 });
  expect(zone("BL", 2769, "W3")).toMatchObject({ floors: 3, azMax: null, uezMax: 0.25 });
  expect(zone("SO", 2473, "K2")).toMatchObject({ floors: 3, azMax: 0.5, azHousingMax: 0.4 });
  expect(zone("SO", 2546, "W, BK 3 Hang")).toMatchObject({ floors: 4, azMax: 0.7 });
  expect(zone("BE", 351, "WG, BK 4")).toMatchObject({ use: "mixed", floors: 4, azMax: null });
  expect(zone("TG", 4401, "W3")).toMatchObject({ floors: null, azMax: null, heightMax: 16 });
  expect(zone("JU", 6711, "HCa")).toMatchObject({ azMin: 0.65, azMax: null });
  expect(zone("JU", 6710, "HA")).toMatchObject({ azMin: 0.25, azMax: 0.4, heightMax: 10.5 });
  expect(zone("JU", 6729, "HB")).toMatchObject({ name: "Zone d'habitation B (IBUS min. 0.67)", azMin: null, azMax: null });
  expect(zone("VS", 6266, "T")).toMatchObject({ floors: 11, azMax: 1.1 });
  expect(zone("VS", 6136, "R3")).toMatchObject({ floors: 4, azMax: 0.6, heightMax: 14 });
  expect(zone("VS", 6265, "R30")).toMatchObject({ azMax: 0.4, heightMax: 9 });
  expect(zone("VS", 6204, "K (Steg)")).toMatchObject({ floors: 5, azMax: 1.5 });
  expect(zone("JU", 6743, "HB")).toMatchObject({ azMin: 0.4, azMax: 0.6, heightMax: 13.5 });
  expect(zone("VS", 6246, "R4")).toMatchObject({ floors: 4, azMax: 0.6, heightMax: 15 });
  expect(zone("JU", 6724, "MAa")).toMatchObject({ azMin: null, azMax: null, heightMax: 16 });
  expect(zone("NE", 6511, "ZMD")).toMatchObject({ floors: 3, azMax: null, bmzMax: 2 });
  expect(zone("GE", 6645, "5")).toMatchObject({ use: "residential", azMax: 0.25 });
});
