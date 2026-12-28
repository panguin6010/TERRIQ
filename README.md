# TERRIQ

Finds building land in Switzerland from a sentence such as "Bauland in Zofingen, mind. 1500 m², AZ mind. 0.6, mind. W3", shows the plots on a 3D map, and helps to write to the owner.

## Run it

```sh
npm install
scripts/local-db.sh          # local Postgres with PostGIS, on Debian or Ubuntu
cp .env.example .env.local   # then put the printed DATABASE_URL in it
npm run dev
```

The first search in a municipality loads it from the official services, which takes up to a minute. `npm run import -- Zofingen Uster` does that ahead of time.

`npm test`, `npm run typecheck` and `npm run lint` check the code. The tests use the database `terriq_test` and empty it each time.

## Settings

| Variable | Needed | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres 15 or newer with PostGIS. Tables are created on the first request. |
| `APP_PASSWORD`, `SESSION_SECRET` | in production | The shared password, and a long random text that signs the login cookie. |
| `ANTHROPIC_API_KEY` | no | Lets Claude read unusual requests. Without it, a built-in reader handles German and English. |

## How it works

1. `src/search/parse.ts` turns the sentence into filters. The person can change each of them.
2. `src/data` reads plots, zones and buildings of a municipality from swisstopo, ARE, BFS and the canton, and stores them.
3. `src/search/match.ts` decides whether a plot fits, and whether it is empty or underused. Read its constants first when results look wrong.
4. `src/cantons/<code>` holds everything that differs between cantons. See [docs/adding-a-canton.md](docs/adding-a-canton.md).

## What the results mean

- **Fits**: the exact zone is known and meets the request. **Check zone**: the exact zone or one of its figures is not known, and the app says which zones are possible.
- **Empty**: no building in the register, and less than 25 m² of outlines on the map. This can be shared land of the houses next to it.
- **Underused**: less than half of the allowed floor area exists, or of the ground that may be covered where the zone limits coverage instead. Floor area is the footprint times the storeys in the building register, or an estimate from the building's height.
- Owners are not in the data. Cantons publish them for one plot at a time and limit the number of lookups, so a person looks them up and pastes the result.

Plot sizes, zones and figures come from official sources without guarantee. Only the canton's extract (ÖREB) and the municipality's building code are binding.
