import { getDb } from "../src/db/client";
import { importMunicipality } from "../src/data/import";
import { searchMunicipalities } from "../src/data/geoadmin";

// Usage: npm run import -- Zofingen 198   (names or BFS numbers)
const db = await getDb();
for (const term of process.argv.slice(2)) {
  const bfs = /^\d+$/.test(term) ? Number(term) : (await searchMunicipalities(term))[0]?.bfs;
  if (!bfs) {
    console.error(`No municipality found for "${term}"`);
    process.exitCode = 1;
    continue;
  }
  const start = Date.now();
  await importMunicipality(db, bfs, (progress) => console.log(`${term}: ${Math.round(progress * 100)} %`));
  const [row] = await db.query("select count(*)::int plots, count(*) filter (where buildings = 0 and footprint < 25)::int empty from plots where bfs = $1", [bfs]);
  console.log(`${term} (${bfs}) stored in ${Math.round((Date.now() - start) / 1000)} s`, row);
}
await db.close();
