import { describe, expect, it } from "vitest";
import { judgeDevelopment, judgeParts, judgeZone, looksLikeStreet, type ZonePart } from "@/search/match";
import { NO_CRITERIA, type ZoneOption } from "@/search/types";

const option = (change: Partial<ZoneOption>): ZoneOption => ({
  code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: 0.6, azHousingMax: null, bmzMax: null, uezMax: null, heightMax: null, ...change,
});
const zone = (...options: ZoneOption[]) => options;
const part = (area: number, ...options: ZoneOption[]): ZonePart => ({ area, options });
const wish = { ...NO_CRITERIA, azMin: 0.6, floorsMin: 3 };

describe("judgeZone", () => {
  it("accepts a zone that reaches the wish exactly", () => expect(judgeZone(zone(option({})), wish)?.verdict).toBe("match"));
  it("rejects a zone below it", () => expect(judgeZone(zone(option({ azMax: 0.45 })), wish)).toBeNull());
  it("keeps only the zones that can fit, and says that the zone is open", () => {
    const judged = judgeZone(zone(option({ code: "W2", floors: 2, azMax: 0.45 }), option({}), option({ code: "W4", floors: 4, azMax: 0.8 })), wish);
    expect(judged?.verdict).toBe("possible");
    expect(judged?.options.map(({ code }) => code)).toEqual(["W3", "W4"]);
  });
  it("never treats another kind of ratio as an AZ", () => {
    const judged = judgeZone(zone(option({ azMax: null, bmzMax: 3.2, uezMax: 0.7 })), wish);
    expect(judged).toMatchObject({ verdict: "possible", unverified: ["az"] });
  });
  it("leaves out land for schools and parks", () => expect(judgeZone(zone(option({ use: "public" })), NO_CRITERIA)).toBeNull());
});

describe("judgeDevelopment", () => {
  const plot = { buildings: 1, footprint: 150, floorArea: 200 };
  it("calls a plot underused below half of what is allowed", () => {
    expect(judgeDevelopment(plot, [part(1000, option({}))], NO_CRITERIA)).toEqual({ development: "underused", allowedFloorArea: 600, allowedFootprint: null });
    expect(judgeDevelopment({ ...plot, floorArea: 320 }, [part(1000, option({}))], NO_CRITERIA).development).toBe("built");
  });
  it("uses the lowest limit when the zone is open", () =>
    expect(judgeDevelopment(plot, [part(1000, option({}), option({ azMax: 0.3 }))], NO_CRITERIA).allowedFloorArea).toBe(300));
  it("ignores sheds", () => expect(judgeDevelopment({ ...plot, buildings: 0, footprint: 12 }, [part(1000, option({}))], NO_CRITERIA).development).toBe("empty"));
  it("compares covered ground with a coverage limit", () => {
    const coverage = [part(1000, option({ azMax: null, uezMax: 0.4 }))];
    expect(judgeDevelopment(plot, coverage, wish)).toEqual({ development: "underused", allowedFloorArea: null, allowedFootprint: 400 });
    expect(judgeDevelopment({ ...plot, footprint: 210 }, coverage, wish).development).toBe("built");
    expect(judgeDevelopment({ ...plot, footprint: 0 }, coverage, wish).development).toBe("unknown");
  });
  it("admits when the reserve is unknown", () => expect(judgeDevelopment(plot, [part(1000, option({ azMax: null }))], NO_CRITERIA).development).toBe("unknown"));
});

describe("judgeParts", () => {
  const size = { ...wish, areaMin: 1500 };
  const w2 = option({ code: "W2", floors: 2, azMax: 0.4 });
  it("counts only the zones that fit", () => {
    expect(judgeParts([part(3000, option({})), part(2000, w2)], 5000, size)).toMatchObject({ verdict: "match", area: 3000 });
    expect(judgeParts([part(1400, option({})), part(6000, w2)], 7400, size)).toBeNull();
    expect(judgeParts([part(900, option({})), part(700, option({ code: "W4", floors: 4, azMax: 0.8 }))], 1600, size)).toMatchObject({ verdict: "match", area: 1600 });
  });
  it("needs the size without railways and water", () => expect(judgeParts([part(1600, option({}))], 1100, size)).toBeNull());
  it("is only possible when the size needs a zone that is open", () =>
    expect(judgeParts([part(1000, option({})), part(900, option({ azMax: null }))], 1900, size)).toMatchObject({ verdict: "possible", unverified: ["az"], area: 1900 }));
});

it("adds up what each zone allows, and leaves out the yard of enclosed blocks", () => {
  const parts = [part(1000, option({})), part(500, option({ azMax: 0.8 }))];
  const yard = { buildings: 1, footprint: 35, floorArea: 70 };
  expect(judgeDevelopment(yard, parts, NO_CRITERIA)).toMatchObject({ development: "underused", allowedFloorArea: 1000 });
  expect(judgeDevelopment({ ...yard, enclosedFootprint: 600, enclosedFloorArea: 3000 }, parts, NO_CRITERIA).development).toBe("built");
  expect(judgeDevelopment({ buildings: 0, footprint: 0, floorArea: 0, enclosedFootprint: 90, enclosedFloorArea: 150 }, parts, NO_CRITERIA).development).toBe("empty");
});

it("tells streets from plots", () => {
  expect(looksLikeStreet(8, 2000)).toBe(true);
  expect(looksLikeStreet(18, 6000)).toBe(true);
  expect(looksLikeStreet(40, 2000)).toBe(false);
});
