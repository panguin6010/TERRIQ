# Adding data for a canton

Every canton already works with national data: real plots and buildings, and the broad zone type such as "Wohnzonen". What is missing is the municipality's own zone (W3) and its figures (AZ 0.6). This guide adds them.

## Files

Work only in these places, so that several cantons can be done at the same time:

- `src/cantons/<code>/` for everything about the canton
- `tests/cantons/<code>.test.ts` for its tests
- `src/cantons/shared/` for code that several cantons use, such as a reader for the federal ÖREB format. Say in your pull request that you changed it.

Leave `src/cantons/index.ts` and `src/cantons/types.ts`, `src/data`, `src/db`, `src/search` and the interface as they are. If the canton does not fit into the types, say so in the pull request instead of working around it.

## Choose the way that the canton allows

**1. The whole zoning plan can be read by machine.** Add `fetchExactZones`. It gets the municipality's number and bounding box, and returns every building zone as a polygon in EPSG:2056. It runs once when the municipality is loaded. Example: `src/cantons/zh/zones.ts`.

**2. The canton only answers for one plot at a time.** Add `lookupZone`. It gets the plot's EGRID, number and centre, and returns the main zone with its share of the plot. It runs when a person asks for it, and the answer is stored. Never call it in a loop over a municipality.

**3. Neither works.** Leave both out. The app then says "check zone" and links to the official extract.

If a service refuses requests from our servers, do not work around that. Note it in a comment in the canton's `index.ts`.

**Plots.** JU, LU, NE, NW, OW and VD are missing in the national download of plots. If such a canton publishes its plots as open data, add `fetchPlots`. It returns every plot of the municipality with an `id` such as `VD-<EGRID>`.

## Figures from building codes

Zoning plans often name the zone without its figures. Those are in the municipal building code. Add one file per municipality, `<bfs>-<name>.ts`, and list it under `rules`. Example: `src/cantons/ag/4289-zofingen.ts`.

- List **all** building zones that have figures. When the exact zone is unknown, the app offers all zones with the same `use` as candidates, so a missing zone leads to wrong answers.
- Copy figures from the document itself, with its address, the date it came into force and the date you checked. Never fill a gap with a typical value.

For `lookupZone`, missing figures are filled from `rules` when the code or the name agrees. For `fetchExactZones`, put the figures into the zones yourself.

## Rules for the values

- `null` means "not known". Do not use 0, and do not use it for "no limit".
- `azMax` and `uezMax` are ratios: 40 % is 0.4. `bmzMax` is m³ per m².
- `heightMax` is the highest total height in metres. Use it when a plan limits height instead of storeys, and leave `floors` empty then.
- If the zone has no abbreviation, use its name for `code` as well. The app then shows it once.
- Ausnützungsziffer (`azMax`), Baumassenziffer (`bmzMax`) and Überbauungsziffer (`uezMax`) measure different things. Never convert one into another. Under the newer harmonised rules (IVHB), some cantons use a Geschossflächenziffer, which counts more area than an AZ. Leave `azMax` empty for it and mention it in `name`.
- `use` decides what a search finds. `residential`, `mixed`, `centre` and `work` count as building land. `public`, `restricted` and `other` never appear in results.
- Return only zones that are in force.
- If the terms of use ask for a credit, put it in `attribution`. The app shows it with the results and on each plot.

## Owner lookup

`owner` in the canton's `index.ts` describes how a person finds the owner of one plot. `dailyLimit` and `check` need an official source in a comment. Without one, use `null` and `"unknown"`. Open the page as close to the plot as its address allows.

Add `inApp` only if the canton's form has no captcha and the canton allows such requests, in its terms or in an answer to us. Silence is not enough. No canton does so far; `src/cantons/lu/owner.ts` holds one that is ready but off. The app then passes on the person's own number and code, one request per click. Never store them, never answer a captcha, never look up a list.

## Check it

1. Write a test with a few real answers of the service, shortened, in `tests/cantons/<code>.test.ts`. Tests must not call the service.
2. Load one or two municipalities: `npm run import -- <name>`.
3. Search there with `npm run dev`, open three plots, and compare zone and figures with the canton's own map or extract. Write in the pull request which plots you compared.
4. Run `npm run typecheck`, `npm run lint` and `npm test`.
