import type { MultiPolygon, Polygon } from "geojson";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import ag from "@/cantons/ag";
import { registerMunicipality, storeMunicipality, type MunicipalityData } from "@/data/import";
import { lookUpZone } from "@/data/lookup";
import { claimLoad, municipalityStatus } from "@/data/municipalities";
import { connect, connectionOptions, migrate, type Database } from "@/db/client";
import { getSender, listShortlist, removeShortlistEntry, saveSender, saveShortlistEntry } from "@/db/shortlist";
import { getOutlines, getPlot, searchPlots } from "@/search/search";
import { NO_CRITERIA, type Filters } from "@/search/types";

// A made-up piece of Zofingen: a housing zone of 400 x 300 m with four plots.
const [E, N] = [2638000, 1237000];
const BFS = 4289;
const box = (x: number, y: number, width: number, height: number): Polygon => ({
  type: "Polygon", coordinates: [[[E + x, N + y], [E + x + width, N + y], [E + x + width, N + y + height], [E + x, N + y + height], [E + x, N + y]]],
});
const boundary: MultiPolygon = { type: "MultiPolygon", coordinates: [box(-500, -500, 1500, 1500).coordinates] };
const plot = (number: string, geometry: Polygon) => ({ id: number, geometry, properties: { ak: "AG", number, egris_egrid: `CH${number}` } });

const filters: Filters = {
  ...NO_CRITERIA, places: [{ kind: "municipality", bfs: BFS, name: "Zofingen", canton: "AG" }], areaMin: 1500, azMin: 0.6, floorsMin: 3, use: "housing",
};
let db: Database;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL ?? "postgres://terriq:terriq@127.0.0.1:5432/terriq_test";
  // Everything in this database is thrown away, so never point it at a real one.
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("The test database's name must end in _test.");
  db = connect(url);
  await db.exec("drop schema public cascade; create schema public");
  // Several servers meet the empty database at once, as on the first visits to a new installation.
  const servers = Array.from({ length: 4 }, () => connect(url));
  await Promise.all(servers.map(migrate));
  await Promise.all(servers.map((server) => server.close()));
  const [house] = await db.query<{ geometry: string }>("select st_asgeojson(st_transform(st_setsrid(st_geomfromgeojson($1), 2056), 4326)) geometry", [JSON.stringify(box(110, 10, 12, 10))]);
  const data = {
    bfs: BFS, name: "Zofingen", canton: "AG", boundary, exactZones: null,
    nationalZones: [{ id: 1, geometry: box(0, 0, 400, 300), properties: { bfs_no: BFS, ch_code_hn: "11", ch_bez_d: "Wohnzonen" } }],
    plots: [plot("1", box(0, 0, 50, 40)), plot("2", box(100, 0, 60, 40)), plot("3", box(0, 100, 400, 6)), plot("4", box(200, 0, 40, 40)), plot("5", box(600, 600, 60, 60))],
    buildings: [
      { id: 9, geometry: null, properties: { egid: "900", egrid: "CH2", gstat: 1004, garea: 120, gastw: 2, gbauj: 1960, gkode: E + 115, gkodn: N + 15, strname_deinr: "Weg 1", plz_plz6: "4800/00", dplzname: "Zofingen" } },
      { id: 10, geometry: null, properties: { egid: "901", egrid: "CH4", gstat: 1004, garea: 400, gastw: 4, gbauj: 2010, gkode: E + 220, gkodn: N + 20, strname_deinr: "Weg 2", plz_plz6: "4800/00", dplzname: "Zofingen" } },
    ],
    footprints: [{ height: 6, geometry: JSON.parse(house!.geometry) }],
  } as unknown as MunicipalityData;
  await registerMunicipality(db, data);
  await storeMunicipality(db, data);
});
afterAll(() => db?.close());

describe("connection", () => {
  it("verifies the certificate of a remote database, whatever the address says", () => {
    const options = connectionOptions("postgres://a:b@aws-0-eu-central-2.pooler.supabase.com:6543/postgres?sslmode=no-verify&application_name=x");
    expect(options.connectionString).toBe("postgres://a:b@aws-0-eu-central-2.pooler.supabase.com:6543/postgres?application_name=x");
    expect(options.ssl).toMatchObject({ rejectUnauthorized: true });
    expect(connectionOptions("postgres://a:b@127.0.0.1:5432/x").ssl).toBeUndefined();
  });
});

describe("schema", () => {
  it("closes every table to other database roles", async () => {
    await db.transaction(async (tx) => {
      const tables = await tx.query<{ name: string }>("select relname as name from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity and relowner = current_user::regrole");
      expect(tables.map(({ name }) => name).filter((name) => name !== "spatial_ref_sys")).toEqual([]);
    });
  });
  it("does not wait for a running import once it is applied", async () => {
    await db.transaction(async (tx) => {
      await tx.query("lock table zones in row exclusive mode");
      const started = migrate(db).then(() => "ready");
      expect(await Promise.race([started, new Promise((resolve) => setTimeout(resolve, 2000, "waiting"))])).toBe("ready");
    });
  });
});

describe("search", () => {
  it("finds the empty and the underused plot, and leaves out the street, the full plot and the farmland", async () => {
    const answer = await searchPlots(db, filters);
    expect(answer.results.map(({ number, development, verdict }) => [number, development, verdict])).toEqual([["1", "empty", "possible"], ["2", "underused", "possible"]]);
    expect(answer.leftOut).toEqual({ built: 1, unknown: 0 });
    expect(answer.results[1]).toMatchObject({ area: 2400, floorArea: 240, floorAreaSource: "register", address: "Weg 1, 4800 Zofingen" });
    expect(answer.results[0]!.zone.options.map(({ code }) => code)).toEqual(["W3", "W4"]);
    expect((await getOutlines(db, ["AG-CH1"])).features).toHaveLength(1);
  });
  it("filters by development and size", async () => {
    expect((await searchPlots(db, { ...filters, development: "underused" })).results.map(({ number }) => number)).toEqual(["2"]);
    expect((await searchPlots(db, { ...filters, areaMin: 2100 })).results.map(({ number }) => number)).toEqual(["2"]);
  });
  it("covers a whole canton", async () => {
    expect((await searchPlots(db, { ...filters, places: [{ kind: "canton", canton: "AG" }] })).total).toBe(2);
    expect((await searchPlots(db, { ...filters, places: [{ kind: "canton", canton: "ZH" }] })).covered).toEqual([]);
  });
});

describe("exact zone of one plot", () => {
  it("keeps the canton's answer, and a person's confirmation wins over it", async () => {
    const lookup = vi.fn(async () => ({ code: "W4", name: "Wohnzone 4", use: "residential" as const, floors: null, azMin: null, azMax: null, share: 0.98, documentUrl: "https://example.org/a.pdf" }));
    ag.lookupZone = lookup;
    try {
      expect(await lookUpZone(db, "AG-CH1")).toBe(true);
      expect(lookup).toHaveBeenCalledWith(expect.objectContaining({ egrid: "CH1", number: "1", bfs: BFS }));
      expect((await getPlot(db, "AG-CH1"))?.zone).toMatchObject({ certainty: "exact", share: 0.98, options: [{ code: "W4", floors: 4, azMax: 0.8 }] });
      expect((await searchPlots(db, filters)).results.find(({ number }) => number === "1")?.verdict).toBe("match");
      await db.query("insert into confirmed_zones (plot_id, code) values ('AG-CH1', 'W2')");
      expect((await searchPlots(db, filters)).results.map(({ number }) => number)).toEqual(["2"]);
    } finally {
      delete ag.lookupZone;
      await db.query("delete from confirmed_zones; ");
      await db.query("delete from looked_up_zones");
    }
  });
  it("says so when the canton has no such service", async () => expect(await lookUpZone(db, "AG-CH1")).toBe(false));
});

it("keeps the shortlist", async () => {
  expect(await saveShortlistEntry(db, "AG-none", {})).toBeNull();
  expect(await saveShortlistEntry(db, "AG-CH1", {})).toMatchObject({ status: "saved", municipality: "Zofingen", area: 2000 });
  expect(await saveShortlistEntry(db, "AG-CH1", { ownerName: "Anna Muster" })).toMatchObject({ status: "owner_found" });
  expect(await saveShortlistEntry(db, "AG-CH1", { status: "contacted", letter: "Guten Tag" })).toMatchObject({ status: "contacted", ownerName: "Anna Muster", letter: "Guten Tag" });
  expect(await saveShortlistEntry(db, "AG-CH1", { letter: null })).toMatchObject({ letter: null });
  await removeShortlistEntry(db, "AG-CH1");
  expect(await listShortlist(db)).toEqual([]);
  await saveSender(db, { name: "A", address: "B", contact: "C" });
  expect(await getSender(db)).toEqual({ name: "A", address: "B", contact: "C" });
});

it("lets only one load of a municipality run at a time", async () => {
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "none", searchable: false });
  expect(await claimLoad(db, 1, "Test", "AG")).not.toBeNull();
  expect(await claimLoad(db, 1, "Test", "AG")).toBeNull();
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "loading", searchable: false });
  await db.query("update municipalities set started_at = now() - interval '7 minutes' where bfs = 1");
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "error" });
  expect(await claimLoad(db, 1, "Test", "AG")).not.toBeNull();
});
