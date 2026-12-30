import { readArchives } from "./archives";
import { readRemoteZip } from "./zip";

/** Federal register of buildings, published per municipality. Free to use with a credit. https://www.housing-stat.ch */
const ARCHIVES = "https://public.madd.bfs.admin.ch";
const BUILDINGS = "gebaeude_batiment_edificio.csv";
const ENTRANCES = "eingang_entree_entrata.csv";

export interface Building {
  egid: string; status: number; footprint: number | null; floors: number | null; year: number | null; address: string; e: number; n: number;
}

export const fetchBuildings = (bfs: number): Promise<Building[]> => readArchives(bfs, fetchArchive, ({ egid }) => egid);

async function fetchArchive(bfs: number): Promise<Building[]> {
  const files = await readRemoteZip(`${ARCHIVES}/${bfs}.zip`, [BUILDINGS, ENTRANCES]);
  return toBuildings(files.get(BUILDINGS)!.toString("utf8"), files.get(ENTRANCES)!.toString("utf8"));
}

function* readTable(text: string): Generator<Record<string, string>> {
  const [head = "", ...lines] = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const names = head.split("\t");
  for (const line of lines) {
    if (!line) continue;
    const cells = line.split("\t");
    yield Object.fromEntries(names.map((name, index) => [name, cells[index] ?? ""]));
  }
}

const number = (cell: string | undefined) => (cell ? Number(cell) : null);

export function toBuildings(buildings: string, entrances: string): Building[] {
  const addresses = new Map<string, { entrance: number; address: string }>();
  for (const row of readTable(entrances)) {
    const entrance = Number(row.EDID);
    const known = addresses.get(row.EGID!);
    if (!row.STRNAME || (known && known.entrance <= entrance)) continue;
    // Sheds and annexes are numbered like "17a.1", which is not an address a letter reaches.
    const street = [row.STRNAME, row.DEINR?.split(".")[0]].filter(Boolean).join(" ");
    addresses.set(row.EGID!, { entrance, address: [street, [row.DPLZ4, row.DPLZNAME].filter(Boolean).join(" ")].filter(Boolean).join(", ") });
  }
  return [...readTable(buildings)].flatMap((row) =>
    row.GKODE && row.GKODN
      ? [{
          egid: row.EGID!, status: Number(row.GSTAT), footprint: number(row.GAREA), floors: number(row.GASTW), year: number(row.GBAUJ),
          address: addresses.get(row.EGID!)?.address ?? "", e: Number(row.GKODE), n: Number(row.GKODN),
        }]
      : [],
  );
}
