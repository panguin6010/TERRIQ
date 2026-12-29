import { readdir, readFile } from "node:fs/promises";
import type { MultiPolygon, Polygon } from "geojson";
import pg from "pg";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import ag from "@/cantons/ag";
import { dataVersion, storeMunicipality, type Extent, type MunicipalityData } from "@/data/import";
import { lookUpZone } from "@/data/lookup";
import { askOwner, ownerLookups, startOwner } from "@/data/owner";
import { OwnerRefused } from "@/lib/owner";
import { PRELOADED } from "@/data/preload";
import { municipalitiesAt } from "@/search/places";
import { claimLoad, isOutdated, municipalityStatus } from "@/data/municipalities";
import { connectLocal, type Database } from "@/db/client";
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
const plot = (number: string, { coordinates }: Polygon) => ({ id: `AG-CH${number}`, egrid: `CH${number}`, number, geometry: { type: "MultiPolygon" as const, coordinates: [coordinates] } });

const filters: Filters = {
  ...NO_CRITERIA, places: [{ kind: "municipality", bfs: BFS, name: "Zofingen", canton: "AG" }], areaMin: 1500, azMin: 0.6, floorsMin: 3, use: "housing",
};
let db: Database;
/** Direct access, for what the app itself never does. */
let sql: pg.Pool;

async function migrations(): Promise<string[]> {
  const names = (await readdir("supabase/migrations")).filter((name) => name.endsWith(".sql")).sort();
  return Promise.all(names.map((name) => readFile(`supabase/migrations/${name}`, "utf8")));
}

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL ?? "postgres://terriq:terriq@127.0.0.1:5432/terriq_test";
  // Everything in this database is thrown away, so never point it at a real one.
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("The test database's name must end in _test.");
  sql = new pg.Pool({ connectionString: url, max: 1 });
  await sql.query("drop schema public cascade; create schema public; drop schema if exists terriq cascade; drop schema if exists extensions cascade");
  // Supabase brings these roles along.
  await sql.query(`do $$ declare r text; begin foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if not exists (select from pg_roles where rolname = r) then execute format('create role %I', r); end if; end loop; end $$`);
  for (const file of (await migrations())) await sql.query(file);
  db = await connectLocal(url);

  const { rows: [house] } = await sql.query<{ geometry: string }>("select extensions.st_asgeojson(extensions.st_transform(extensions.st_setsrid(extensions.st_geomfromgeojson($1::text), 2056), 4326)) geometry", [JSON.stringify(box(110, 10, 12, 10))]);
  const data: MunicipalityData = {
    exactZones: null,
    nationalZones: [
      { id: "1", geometry: box(0, 0, 400, 300), code: "11", name: "Wohnzonen", use: "residential" },
      { id: "2", geometry: box(5000, 5000, 10, 10), code: "11", name: "Wohnzonen", use: "residential" },
    ],
    plots: [plot("1", box(0, 0, 50, 40)), plot("2", box(100, 0, 60, 40)), plot("3", box(0, 100, 400, 6)), plot("4", box(200, 0, 40, 40)), plot("6", box(0, 200, 100, 30)), plot("5", box(600, 600, 60, 60))],
    // The street is 30 m wide, so only the survey tells that nobody builds there.
    covers: [{ fixed: false, geometry: { type: "MultiPolygon", coordinates: [box(-10, 200, 500, 30).coordinates] } }],
    buildings: [
      { egid: "900", status: 1004, footprint: 120, floors: 2, year: 1960, e: E + 115, n: N + 15, address: "Weg 1, 4800 Zofingen" },
      { egid: "901", status: 1004, footprint: 400, floors: 4, year: 2010, e: E + 220, n: N + 20, address: "Weg 2, 4800 Zofingen" },
    ],
    footprints: [{ height: 6, geometry: JSON.parse(house!.geometry) }],
  };
  // Twice, because loading a municipality again must replace it.
  for (let round = 0; round < 2; round++) {
    const extent = await db.call<Extent>("import_start", { bfs: BFS, name: "Zofingen", canton: "AG", boundary });
    expect(extent).toMatchObject({ box: [E - 500, N - 500, E + 1000, N + 1000], hasExactZones: false });
    expect(await storeMunicipality(db, BFS, "AG", data)).toEqual({ plots: 4, empty: 2 });
  }
});
afterAll(async () => {
  await db?.close();
  await sql?.end();
});

describe("migrations", () => {
  it("have a version number each, because Supabase stops at the first double one", async () => {
    const versions = (await readdir("supabase/migrations")).map((name) => name.split("_")[0]);
    expect(versions).toEqual([...new Set(versions)]);
  });

  it("open the functions to the secret key only, and the tables to nobody", async () => {
    const { rows } = await sql.query<{ role: string; functions: number; tables: number }>(`
      select role, (select count(*)::int from pg_proc where pronamespace = 'public'::regnamespace and proname like 'terriq%' and has_function_privilege(role, oid, 'execute')) functions,
        (select count(*)::int from pg_class where relnamespace = 'terriq'::regnamespace and relkind in ('r', 'v') and has_table_privilege(role, oid, 'select')) tables
      from unnest(array['anon', 'authenticated', 'service_role']) role`);
    expect(rows).toEqual([
      { role: "anon", functions: 0, tables: 0 }, { role: "authenticated", functions: 0, tables: 0 }, { role: "service_role", functions: expect.any(Number), tables: 0 },
    ]);
    expect(rows[2]!.functions).toBeGreaterThan(15);
  });
  it("refuse a database that holds other tables", async () => {
    const client = await sql.connect();
    try {
      await client.query("begin; create table public.other_app (id int)");
      await expect(client.query((await migrations())[0]!)).rejects.toThrow("already holds other tables (other_app)");
    } finally {
      await client.query("rollback");
      client.release();
    }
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
  it("looks only at the largest plots when there are too many", async () => {
    const answer = await db.call<{ capped: boolean; plots: { number: string }[]; zones: unknown[] }>("search", { bfs: [BFS], cantons: [], everywhere: false, minWidth: 0, limit: 1 });
    expect(answer).toMatchObject({ capped: true, plots: [{ number: "6" }] });
    expect(answer.zones).toHaveLength(1);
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
      expect((await getPlot(db, "AG-CH1"))?.plot.zone).toMatchObject({ certainty: "exact", share: 0.98, options: [{ code: "W4", floors: 4, azMax: 0.8 }] });
      expect((await searchPlots(db, filters)).results.find(({ number }) => number === "1")?.verdict).toBe("match");
      await db.call("confirm_zone", { id: "AG-CH1", code: "W2" });
      expect((await searchPlots(db, filters)).results.map(({ number }) => number)).toEqual(["2"]);
    } finally {
      delete ag.lookupZone;
      await db.call("confirm_zone", { id: "AG-CH1", code: null });
      await sql.query("delete from terriq.looked_up_zones");
    }
  });
  it("says so when the canton has no such service", async () => expect(await lookUpZone(db, "AG-CH1")).toBe(false));
});

describe("owner lookups", () => {
  afterEach(async () => {
    vi.unstubAllGlobals();
    await sql.query("delete from terriq.owner_lookups");
    delete ag.owner.inApp;
  });
  const limit = ag.owner.dailyLimit!;
  const useUp = (count: number) => sql.query("insert into terriq.owner_lookups select (now() at time zone 'Europe/Zurich')::date, 'AG', 'x' || i from generate_series(1, $1) i", [count]);

  it("counts a plot once a day and stops at the canton's limit", async () => {
    expect(await ownerLookups(db, "AG-CH1")).toEqual({ used: 0, started: false });
    expect(await startOwner(db, "AG-CH1")).toMatchObject({ used: 1, started: true, url: expect.stringContaining("ag.ch") });
    expect(await startOwner(db, "AG-CH1")).toMatchObject({ used: 1 });
    await useUp(limit - 1);
    await expect(startOwner(db, "AG-CH2")).rejects.toMatchObject({ reason: "limit" });
    expect(await startOwner(db, "AG-CH1")).toMatchObject({ used: limit });
    expect(await ownerLookups(db, "ZH-1")).toEqual({ used: 0, started: false });
  });
  it("gives only one of two simultaneous clicks the last lookup, and starts again the next day", async () => {
    await useUp(limit - 1);
    const answers = await Promise.allSettled([startOwner(db, "AG-CH1"), startOwner(db, "AG-CH2")]);
    expect(answers.map(({ status }) => status).sort()).toEqual(["fulfilled", "rejected"]);
    await sql.query("update terriq.owner_lookups set day = day - 1");
    expect(await startOwner(db, "AG-CH2")).toMatchObject({ used: 1 });
  });
  it("says that the count is unknown when it cannot be read", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await ownerLookups({ call: () => Promise.reject(new Error("down")) } as unknown as Database, "AG-CH1")).toEqual({ used: null, started: false });
    log.mockRestore();
  });
  it("saves the owner that the canton names in the app, and gives a refused lookup back", async () => {
    const ask = vi.fn(async () => ({ owners: [{ name: "Beispiel AG", address: "Weg 1\n4800 Zofingen" }], left: 4 }));
    ag.owner.inApp = { termsUrl: "", sendCode: async () => {}, ask };
    ask.mockRejectedValueOnce(new OwnerRefused("canton", "PIN falsch"));
    await expect(askOwner(db, "AG-CH1", "0791234567", "1")).rejects.toMatchObject({ detail: "PIN falsch" });
    expect(await ownerLookups(db, "AG-CH1")).toEqual({ used: 0, started: false });
    expect(await askOwner(db, "AG-CH1", "0791234567", "2")).toMatchObject({ used: 6, entry: { status: "owner_found", ownerName: "Beispiel AG", ownerAddress: "Weg 1\n4800 Zofingen" } });
    await removeShortlistEntry(db, "AG-CH1");
  });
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

it("fills in the plot number of an unbuilt area", async () => {
  await db.call("name_plot", { id: "AG-CH1", egrid: "CH1", number: "77" });
  expect((await getPlot(db, "AG-CH1"))?.plot).toMatchObject({ number: "77", egrid: "CH1", isArea: false });
});

it("does not wait for another load while preparing", async () => {
  const other = await sql.connect();
  try {
    await other.query("begin; lock table terriq.next_plots in share update exclusive mode");
    expect(await Promise.race([db.call("import_analyze").then(() => "done"), new Promise((resolve) => setTimeout(resolve, 2000, "waiting"))])).toBe("done");
  } finally {
    await other.query("rollback");
    other.release();
  }
});

it("makes room by dropping what nobody searched, but never a municipality with work in it", async () => {
  const load = async (bfs: number, maxPlots: number) => {
    await db.call("import_start", { bfs, name: "Test", canton: "AG", boundary });
    await sql.query("insert into terriq.next_plots (id, bfs, canton, number, geom, center, area, buildable_area, usable_width) select $1 || p.id, $1::int, canton, number, geom, center, area, buildable_area, usable_width from terriq.plots p where p.bfs = $2", [bfs, BFS]);
    await db.call("import_finish", { bfs, maxPlots });
  };
  await saveShortlistEntry(db, "AG-CH1", {});
  await load(11, 100);
  await load(12, 100);
  await db.call("used", { bfs: [11] });
  await load(13, 12);
  const left = await Promise.all([BFS, 11, 12, 13].map((bfs) => municipalityStatus(db, bfs)));
  expect(left.map(({ searchable }) => searchable)).toEqual([true, true, false, true]);
  await removeShortlistEntry(db, "AG-CH1");
});

it("loads again what is old, or read by an earlier version of the code", () => {
  const now = Date.parse("2027-01-10");
  const row = (loaded_at: string, data_version: string) => ({ canton: "ZH", loaded_at, data_version });
  expect(isOutdated(row("2027-01-01", "2-a"), now, "2-b")).toBe(true);
  expect(isOutdated(row("2027-01-01", "2-b"), now, "2-b")).toBe(false);
  expect(isOutdated(row("2026-09-01", "2-b"), now, "2-b")).toBe(true);
  expect(dataVersion("ZH", { ZH: "abc" })).toMatch(/-abc$/);
  expect(dataVersion("UR", { UR: "abc" })).not.toContain("abc");
});

it("chooses what to load without being asked: outdated first, then missing, and nothing beside another load", async () => {
  const next = (towns: number[], versions = {}, maxPlots = 1000, missingFirst = false) => db.call<number | null>("next_load", { towns, versions, maxPlots, missingFirst });
  await sql.query("delete from terriq.municipalities");
  expect(await next([21, 22])).toBe(21);
  await sql.query("insert into terriq.municipalities (bfs, name, canton, status, loaded_at, data_version, started_at) values (21, 'A', 'AG', 'ready', now(), '1', now())");
  expect(await next([21, 22], { AG: "1" })).toBe(22);
  expect(await next([21, 22], { AG: "2" })).toBe(21);
  expect(await next([21, 22], { AG: "2" }, 1000, true)).toBe(22);
  expect(await next([21], { AG: "2" }, 1000, true)).toBe(21);
  expect(await next([22], { AG: "1" }, 0)).toBeNull();
  await sql.query("insert into terriq.municipalities (bfs, name, canton, status, started_at) values (22, 'B', 'AG', 'error', now())");
  expect(await next([21, 22], { AG: "1" })).toBeNull();
  await sql.query("update terriq.municipalities set status = 'loading' where bfs = 22");
  expect(await next([21, 23], { AG: "2" })).toBeNull();
  await sql.query("delete from terriq.municipalities");
});

it("knows every town that is loaded ahead", () => {
  expect(PRELOADED.filter((bfs) => !bfs)).toEqual([]);
  expect(new Set(PRELOADED).size).toBe(PRELOADED.length);
  const cantons = new Set(municipalitiesAt().filter(({ bfs }) => PRELOADED.includes(bfs)).map(({ canton }) => canton));
  expect(cantons.size).toBe(26);
});

it("lets only one load of a municipality run at a time", async () => {
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "none", searchable: false });
  expect(await claimLoad(db, 1, "Test", "AG")).not.toBeNull();
  expect(await claimLoad(db, 1, "Test", "AG")).toBeNull();
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "loading", searchable: false });
  await sql.query("update terriq.municipalities set started_at = now() - interval '7 minutes' where bfs = 1");
  expect(await municipalityStatus(db, 1)).toMatchObject({ status: "error" });
  expect(await claimLoad(db, 1, "Test", "AG")).not.toBeNull();
});
