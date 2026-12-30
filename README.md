# TERRIQ

Finds building land in Switzerland from a sentence such as "Bauland in Zofingen, mind. 1500 m², AZ mind. 0.6, mind. W3", shows the plots on a 3D map, and helps to write to the owner.

Search up to 20 places together by pasting a numbered list or separating names with commas. Include the canton for towns that share a name, such as "Buchs (AG)".

## Run it

```sh
npm install
scripts/local-db.sh          # local Postgres with PostGIS and the migrations, on Debian or Ubuntu
cp .env.example .env.local   # then put the printed DATABASE_URL in it
npm run dev
```

The first search in a municipality loads it from the official services, which takes up to a minute. `npm run import -- Zofingen Uster` does that ahead of time. On Vercel, `/api/preload` runs every four minutes. It loads the towns listed in `src/data/preload.ts`, and reloads what is outdated.

`npm test`, `npm run typecheck` and `npm run lint` check the code. The tests use the database `terriq_test` and empty it each time.

## Settings

| Variable | Needed | Purpose |
| --- | --- | --- |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | in production | The Supabase project and its secret key (`sb_secret_...`). Server only. |
| `DATABASE_URL` | for development | A local Postgres with PostGIS, used when the Supabase settings are empty. |
| `APP_PASSWORD`, `SESSION_SECRET` | in production | The shared password, and a long random text that signs the login cookie. |
| `CRON_SECRET` | no | A long random text. With it, only Vercel's schedule can start `/api/preload`. |
| `ANTHROPIC_API_KEY` | no | Lets Claude read unusual requests. Without it, a built-in reader handles German and English. |

## How it works

1. `src/search/parse.ts` turns the sentence into filters. The person can change each of them.
2. `src/data` reads plots, zones and buildings of a municipality from the official downloads (swisstopo, ARE, BFS) and the canton, and stores them.
3. `src/search/match.ts` decides whether a plot fits, and whether it is empty or underused. Read its constants first when results look wrong.
4. `src/cantons/<code>` holds everything that differs between cantons. See [docs/adding-a-canton.md](docs/adding-a-canton.md).

## Database

All storage is in `supabase/migrations`. Supabase applies new files there when they reach `main`, so never change a file that is already merged; add another one, with a version number that no other file has. The tables are in the schema `terriq`, which the web API does not show. The server calls the functions `public.terriq_*`, and only the secret key may run them. Keep it that way for new functions: the last block of the first migration shows how.

## Sources

| Data | Source | Notes |
| --- | --- | --- |
| Plots | Amtliche Vermessung Schweiz, one archive per municipality | JU, LU, NE, NW, OW and VD do not take part. Moutier (JU since 2026) is still filed under Bern. Until there is a file for a merged municipality, those of its former parts are put together, for buildings as well. Such a canton can add its own `fetchPlots`. |
| Unbuilt areas | ARE unbuilt building zones 2022, in `data/unbuilt` | Stand in for the plots of those six cantons. The plot number is looked up when a person opens an area. |
| Buildings | Federal register of buildings (BFS), one archive per municipality | |
| Broad zones | ARE building zones 2022, in `data/zones` | Packed by `scripts/pack-zones.py`. |
| List of municipalities | BFS, in `data/municipalities.json` | As of 1 January 2027. Changes every 1 January. `src/search/mergers.ts` holds the former municipalities. |
| Outlines, map, 3D | swisstopo | |

## What the results mean

- **Fits**: the exact zone is known and meets the request. **Check zone**: the exact zone or one of its figures is not known, and the app says which zones are possible.
- **Empty**: no building in the register, and less than 25 m² of outlines on the map. This can be shared land of the houses next to it.
- **Underused**: less than half of the allowed floor area exists, or of the ground that may be covered where the zone limits coverage instead. Floor area is the footprint times the storeys in the building register, or an estimate from the building's height.
- Owners are not in the data. Cantons publish them for one plot at a time and limit the number of lookups. A person clicks "Find owner", which counts against the canton's daily limit in `terriq.owner_lookups`. The canton's page opens beside the app, and the person copies the result over. A lookup from inside the app is built for Luzern and stays off until the canton agrees.

Plot sizes, zones and figures come from official sources without guarantee. Only the canton's extract (ÖREB) and the municipality's building code are binding.
