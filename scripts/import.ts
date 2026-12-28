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
  const summary = await importMunicipality(db, bfs, (progress) => console.log(`${term}: ${Math.round(progress * 100)} %`));
  console.log(`${term} (${bfs}) stored in ${Math.round((Date.now() - start) / 1000)} s`, summary);
}
await db.close();
