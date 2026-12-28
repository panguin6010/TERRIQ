/**
 * The database answers calls, not SQL: every operation is a function `terriq_<name>` in supabase/migrations that takes
 * and returns one JSON value. On the server they run through Supabase's web API with the secret key. For
 * development and tests they run on a local Postgres with the same migrations.
 */
export interface Database {
  call<T = void>(name: string, args?: Record<string, unknown>): Promise<T>;
  close(): Promise<void>;
}

const TIMEOUT = 58_000;

export function connectSupabase(url: string, secretKey: string): Database {
  return {
    async call<T>(name: string, args: Record<string, unknown> = {}) {
      const response = await fetch(new URL(`/rest/v1/rpc/terriq_${name}`, url), {
        method: "POST",
        headers: { apikey: secretKey, "content-type": "application/json" },
        body: JSON.stringify({ args }),
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT),
      });
      const text = await response.text();
      // The answer carries no secrets, but the request may hold owner data, so only the answer is reported.
      if (!response.ok) throw new Error(`Database call ${name} failed with HTTP ${response.status}: ${text.slice(0, 500)}`);
      return (text ? JSON.parse(text) : null) as T;
    },
    close: async () => {},
  };
}

export async function connectLocal(address: string): Promise<Database> {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({ connectionString: address, max: 5 });
  return {
    async call<T>(name: string, args: Record<string, unknown> = {}) {
      if (!/^[a-z_]+$/.test(name)) throw new Error(`Not a database function: ${name}`);
      const { rows } = await pool.query<{ answer: unknown }>(`select public.terriq_${name}($1::jsonb) as answer`, [JSON.stringify(args)]);
      return (rows[0]?.answer === "" ? null : rows[0]?.answer ?? null) as T;
    },
    close: () => pool.end(),
  };
}

async function open(): Promise<Database> {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY, DATABASE_URL } = process.env;
  if (SUPABASE_URL && SUPABASE_SECRET_KEY) return connectSupabase(SUPABASE_URL, SUPABASE_SECRET_KEY);
  if (DATABASE_URL) return connectLocal(DATABASE_URL);
  throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set. For a local database, run scripts/local-db.sh and set DATABASE_URL.");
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
