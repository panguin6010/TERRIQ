import { afterEach, expect, it, vi } from "vitest";
import { cantons } from "@/cantons";
import { ownerPage } from "@/cantons/bs/owner";
import { inApp as luzern, luzernPhone, owner as luzernOwner, readAnswer, registerOf } from "@/cantons/lu/owner";
import { CANTON_CODES } from "@/cantons/types";

const plot = { egrid: "CH743550890896", number: "3769", bfs: 1061, e: 2666200.4, n: 1211600.2 };
afterEach(() => vi.unstubAllGlobals());

it.each(CANTON_CODES)("%s has an official page for owners", (code) => {
  const { url, dailyLimit } = cantons[code].owner;
  expect(new URL(url(plot)).protocol).toBe("https:");
  expect(dailyLimit === null || dailyLimit > 0).toBe(true);
});

it("finds the page of one plot in Basel-Stadt", () => {
  expect(ownerPage({ number: "0868", district: "BSS500000000" })).toBe("https://api.geo.bs.ch/eigentum/5/868");
  expect(ownerPage({ number: "0192", district: "BSRRF0000000" })).toBe("https://api.geo.bs.ch/eigentum/RF/192");
  expect(ownerPage({ number: "1", district: "BL0200002829" })).toBeNull();
  expect(ownerPage(null)).toBeNull();
});

it("writes a Swiss mobile number the way Luzern expects it", () => {
  for (const phone of ["079 123 45 67", "+41 79 123 45 67", "0041791234567", "+41 (0)79 123 45 67"]) expect(luzernPhone(phone)).toBe("+41791234567");
  for (const phone of ["041 123 45 67", "+972501234567", ""]) expect(() => luzernPhone(phone)).toThrow();
});

// Made-up owners in the form of the canton's answer.
const answer = {
  errorDto: null, verbleibendeAbfragen: 9,
  infos: [{ identity: "Einfache Gesellschaft", address: null }, { identity: "Muster Anna", address: "Seeweg 1, 6000 Luzern" }, { identity: "Muster Beat", address: "Seeweg 1, 6000 Luzern" }],
};

it("reads Luzern's answer and passes its refusal on", () => {
  expect(readAnswer(answer)).toEqual({ left: 9, owners: [{ name: "Muster Anna", address: "Seeweg 1\n6000 Luzern" }, { name: "Muster Beat", address: "Seeweg 1\n6000 Luzern" }] });
  expect(() => readAnswer({ errorDto: { errorMessage: "PIN ungültig" }, infos: null, verbleibendeAbfragen: null })).toThrow(expect.objectContaining({ reason: "canton", detail: "PIN ungültig" }));
});

it("asks Luzern once, for the land register district of the plot", async () => {
  expect(registerOf("LU04GBPER112")).toBe("112");
  const fetcher = vi.fn(async (url: string | URL, _options?: RequestInit) =>
    Response.json(String(url).includes("geo.admin.ch") ? { results: [{ properties: { number: "3769", egris_egrid: plot.egrid, identnd: "LU04GBPER112" } }] } : answer));
  vi.stubGlobal("fetch", fetcher);
  expect(await luzernOwner.findUrl!(plot)).toBe("https://gravis.lu.ch/Eigentuemerabfrage/query;grundbuch=112;grundstueckNummer=3769");
  fetcher.mockClear();
  expect((await luzern.ask(plot, "079 123 45 67", "12345678")).left).toBe(9);
  const asked = fetcher.mock.calls.filter(([url]) => String(url).includes("gravis"));
  expect(asked).toHaveLength(1);
  expect(JSON.parse(String(asked[0]![1]!.body))).toMatchObject({ grundbuch: "112", grundstueckNummer: "3769", mobileNummer: "+41791234567", pin: "12345678" });
});
