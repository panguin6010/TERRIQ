import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

export type Row = Record<string, unknown>;
export interface Queryable {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
}
export interface Database extends Queryable {
  exec(sql: string): Promise<void>;
  transaction<T>(work: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export function connect(connectionString: string): Database {
  const pool = new pg.Pool({ connectionString, max: 5 });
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

export async function migrate(db: Database): Promise<Database> {
  await db.exec(await readFile(path.join(process.cwd(), "src/db/schema.sql"), "utf8"));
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
