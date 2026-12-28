export class UpstreamError extends Error {
  constructor(readonly host: string, readonly status: number | null, detail: string) {
    super(`${host}: ${detail}`);
    this.name = "UpstreamError";
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetches with a timeout. Retries only failures that can pass: network errors, 429 and 5xx. */
export async function fetchRetry(url: string | URL, timeoutMs = 25_000, attempts = 3, headers: Record<string, string> = {}): Promise<Response> {
  const host = new URL(url).host;
  for (let attempt = 1; ; attempt++) {
    let failure: UpstreamError;
    try {
      const response = await fetch(url, { headers: { "user-agent": "building-land-search/1.0", ...headers }, signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok) return response;
      failure = new UpstreamError(host, response.status, `HTTP ${response.status}`);
      if (response.status !== 429 && response.status < 500) throw failure;
    } catch (error) {
      if (error instanceof UpstreamError) throw error;
      failure = new UpstreamError(host, null, error instanceof Error ? error.message : String(error));
    }
    if (attempt >= attempts) throw failure;
    await wait(400 * 2 ** attempt);
  }
}

export async function fetchJson<T>(url: string | URL, timeoutMs?: number): Promise<T> {
  return (await (await fetchRetry(url, timeoutMs)).json()) as T;
}

/** Runs `work` over `items` with a fixed number in flight, to stay within the services' fair use. */
export async function mapLimit<T, R>(items: T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}
