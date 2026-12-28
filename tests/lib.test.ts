import { describe, expect, it } from "vitest";
import { toExactZone, zurichUse, type ZurichZoneProperties } from "@/cantons/zh/zones";
import { fromEcef, toEcef } from "@/components/map/geodesy";
import { withRules } from "@/data/lookup";
import { pickLanguage } from "@/i18n/language";
import { draftLetter, swissNumber } from "@/lib/letter";
import { combineOwners, readOwners } from "@/lib/owner";
import { accessConfig, createSession, isPassword, isValidSession } from "@/lib/session";

describe("owners", () => {
  it("reads a person", () =>
    expect(readOwners("Muster, Anna, Seestrasse 1, 8000 Zürich, Schweiz, Miteigentum zu 1/2")).toEqual([{ name: "Anna Muster", address: "Seestrasse 1\n8000 Zürich" }]));
  it("reads a company", () => expect(readOwners("Beispiel Immobilien AG, Postfach, 4800 Zofingen")).toEqual([{ name: "Beispiel Immobilien AG", address: "Postfach\n4800 Zofingen" }]));
  it("joins several owners", () =>
    expect(combineOwners(readOwners("Muster, Anna, Seeweg 1, 8000 Zürich\nMuster, Beat, Seeweg 1, 8000 Zürich"))).toEqual({ name: "Anna Muster\nBeat Muster", address: "Seeweg 1\n8000 Zürich" }));
  it("reads details that stand on several lines", () => {
    expect(readOwners("Eigentümer:\nMuster Anna\nSeestrasse 1\n8000 Zürich")).toEqual([{ name: "Muster Anna", address: "Seestrasse 1\n8000 Zürich" }]);
    expect(readOwners("Name: Beispiel AG\nAdresse: Weg 2, 4800 Zofingen\n\nMuster Beat\nPostfach\n3000 Bern")).toEqual([
      { name: "Beispiel AG", address: "Weg 2\n4800 Zofingen" }, { name: "Muster Beat", address: "Postfach\n3000 Bern" }]);
  });
  it("ignores other text", () => expect(readOwners("Grundstück 1234, Zofingen")).toEqual([]));
});

describe("login", () => {
  const access = { password: "right", secret: "secret" };
  it("accepts its own cookie until it expires", async () => {
    const cookie = await createSession(access, 0);
    expect(await isValidSession(cookie, access, 1000)).toBe(true);
    expect(await isValidSession(cookie, access, 61 * 86_400_000)).toBe(false);
    expect(await isValidSession(cookie, { ...access, password: "new" }, 1000)).toBe(false);
    expect(await isValidSession(`9${cookie}`, access, 1000)).toBe(false);
    expect(await isValidSession(undefined, access)).toBe(false);
  });
  it("checks the password", async () => {
    expect(await isPassword("right", access)).toBe(true);
    expect(await isPassword("wrong", access)).toBe(false);
  });
  it("stays closed in production without a password", () => {
    expect(accessConfig({ NODE_ENV: "production" }).mode).toBe("misconfigured");
    expect(accessConfig({ NODE_ENV: "development" }).mode).toBe("open");
  });
});

describe("Zurich zones", () => {
  const properties: ZurichZoneProperties = {
    objid: "1", rechtsstatus: "inKraft", typ_bfsnr: 198, typ_gde_abkuerzung: "W3/50", typ_gde_bezeichnung: "Wohnzone", typ_zh_code: "C1103",
    ausnuetzungsziffer_max: 50, baumassenziffer_max: 0, vollgeschosse_max: 3,
  };
  it("turns percent into a ratio and zero into unknown", () =>
    expect(toExactZone(properties, { type: "Point", coordinates: [0, 0] })).toMatchObject({ azMax: 0.5, bmzMax: null, floors: 3, use: "residential", inForce: true }));
  it("knows core zones", () => expect(zurichUse("C1307")).toBe("centre"));
});

it("fills figures from the building code without overwriting the extract", () => {
  const source = { title: "", url: "", inForceSince: "", checkedOn: "" };
  const rule = { code: "W3", name: "Wohnzone 3", use: "residential" as const, floors: 3, azMin: null, azMax: 0.6 };
  const zone = { code: "", name: "wohnzone  3", use: "other" as const, floors: null, azMin: null, azMax: 0.65, share: 1, documentUrl: null };
  expect(withRules(zone, { bfs: 1, name: "", zones: [rule], source })).toMatchObject({ code: "W3", use: "residential", floors: 3, azMax: 0.65 });
  expect(withRules(zone, null)).toBe(zone);
});

it("writes a letter in Swiss style", () => {
  expect(swissNumber(1234567)).toBe("1’234’567");
  const letter = draftLetter({ number: "12", municipality: "Zofingen", area: 1500, address: "Weg 1, 4800 Zofingen", sender: { name: "A", address: "", contact: "" } });
  expect(letter).toContain("Nr. 12 (Weg 1) in Zofingen mit rund 1’500 m²");
});

it("picks the language", () => {
  expect(pickLanguage("en", "de-CH")).toBe("en");
  expect(pickLanguage(undefined, "fr-CH,en;q=0.8,de;q=0.7")).toBe("en");
  expect(pickLanguage(undefined, null)).toBe("de");
});

it("converts coordinates there and back", () => {
  const [lon, lat, height] = fromEcef(...toEcef(0.139, 0.825, 512));
  expect(lon).toBeCloseTo(0.139, 9);
  expect(lat).toBeCloseTo(0.825, 9);
  expect(height).toBeCloseTo(512, 3);
});
