import { promisify } from "node:util";
import { inflateRaw } from "node:zlib";
import { fetchRetry, UpstreamError } from "./http";

const inflate = promisify(inflateRaw);
/** Enough for the table of contents of every archive seen so far (about 550 files). */
const TAIL = 256 * 1024;

async function fetchRange(url: string, range: string): Promise<{ bytes: Buffer; start: number }> {
  const response = await fetchRetry(url, 60_000, 3, { range: `bytes=${range}` });
  const bytes = Buffer.from(await response.arrayBuffer());
  if (response.status !== 206) return { bytes, start: 0 };
  return { bytes, start: Number(/bytes (\d+)-/.exec(response.headers.get("content-range") ?? "")?.[1] ?? 0) };
}

/** Reads single files out of a remote zip archive without downloading the rest of it. */
export async function readRemoteZip(url: string, names: string[]): Promise<Map<string, Buffer>> {
  const { host } = new URL(url);
  const broken = (detail: string) => new UpstreamError(host, null, `${detail} in ${url}`);
  const tail = await fetchRange(url, `-${TAIL}`);
  const end = tail.bytes.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (end < 0) throw broken("no table of contents");
  const count = tail.bytes.readUInt16LE(end + 10);
  let at = tail.bytes.readUInt32LE(end + 16) - tail.start;
  if (at < 0) throw broken("table of contents too large");

  const wanted = new Map<string, { offset: number; packed: number; method: number }>();
  for (let index = 0; index < count; index++) {
    const nameLength = tail.bytes.readUInt16LE(at + 28);
    const name = tail.bytes.toString("latin1", at + 46, at + 46 + nameLength);
    if (names.includes(name))
      wanted.set(name, { method: tail.bytes.readUInt16LE(at + 10), packed: tail.bytes.readUInt32LE(at + 20), offset: tail.bytes.readUInt32LE(at + 42) });
    at += 46 + nameLength + tail.bytes.readUInt16LE(at + 30) + tail.bytes.readUInt16LE(at + 32);
  }

  const files = await Promise.all(names.map(async (name): Promise<[string, Buffer]> => {
    const entry = wanted.get(name);
    if (!entry) throw broken(`${name} is missing`);
    // The local header repeats the name and may carry extra fields of another length.
    const { bytes, start } = await fetchRange(url, `${entry.offset}-${entry.offset + 30 + name.length + 1024 + entry.packed}`);
    const header = entry.offset - start;
    const from = header + 30 + bytes.readUInt16LE(header + 26) + bytes.readUInt16LE(header + 28);
    const packed = bytes.subarray(from, from + entry.packed);
    if (packed.length !== entry.packed) throw broken(`${name} is cut off`);
    return [name, entry.method === 0 ? packed : await inflate(packed)];
  }));
  return new Map(files);
}
