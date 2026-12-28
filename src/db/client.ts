import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { rootCertificates } from "node:tls";
import pg from "pg";
import { SUPABASE_CA } from "./supabase-ca";

export type Row = Record<string, unknown>;
export interface Queryable {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
}
export interface Database extends Queryable {
  exec(sql: string): Promise<void>;
  transaction<T>(work: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Every database that is not on this machine is reached over TLS with a verified certificate. The driver would
 * connect unencrypted when the address says nothing, and an sslmode in the address would replace these settings.
 */
export function connectionOptions(address: string): pg.PoolConfig {
  const url = new URL(address);
  if (LOCAL_HOSTS.has(url.hostname)) return { connectionString: address };
  for (const name of [...url.searchParams.keys()]) if (name.startsWith("ssl") || name === "uselibpqcompat") url.searchParams.delete(name);
  return { connectionString: url.toString(), ssl: { rejectUnauthorized: true, ca: [...rootCertificates, SUPABASE_CA] } };
}

export function connect(address: string): Database {
  const pool = new pg.Pool({ ...connectionOptions(address), max: 5 });
  return {
    query: async <T>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[],
    exec: async (sql) => void (await pool.query(sql)),
    transaction: async (work) => {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const result = await work({
          query: async <T>(sql: string, params?: unknown[]) => (await client.query(sql, params)).rows as T[],
        });
        await client.query("commit");
        return result;
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

const SCHEMA_LOCK = 7_265_514;

async function hasSchema(db: Queryable, version: string): Promise<boolean> {
  const [found] = await db.query<{ settings: string | null }>("select to_regclass('settings')::text as settings");
  if (!found?.settings) return false;
  const [row] = await db.query<{ value: string }>("select value from settings where key = 'schema'");
  return row?.value === version;
}

/**
 * Applies the schema when it changed. Several servers can start at the same moment, so only one applies it
 * while the others wait. An unchanged schema is left alone, because applying it waits for running imports.
 */
export async function migrate(db: Database): Promise<Database> {
  const schema = await readFile(path.join(process.cwd(), "src/db/schema.sql"), "utf8");
  const version = createHash("sha256").update(schema).digest("hex");
  if (await hasSchema(db, version)) return db;
  await db.transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock($1)", [SCHEMA_LOCK]);
    if (await hasSchema(tx, version)) return;
    await tx.query(schema);
    await tx.query(
      "insert into settings (key, value) values ('schema', $1::jsonb) on conflict (key) do update set value = excluded.value",
      [JSON.stringify(version)],
    );
  });
  return db;
}

async function open(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Run scripts/local-db.sh for a local database.");
  return migrate(connect(url));
}

// Kept on globalThis so that hot reloads and separate route bundles share one connection.
const store = globalThis as typeof globalThis & { terriqDb?: Promise<Database> };

export function getDb(): Promise<Database> {
  store.terriqDb ??= open().catch((error) => {
    store.terriqDb = undefined;
    throw error;
  });
  return store.terriqDb;
}
