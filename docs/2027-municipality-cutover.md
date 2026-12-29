# 2027 municipality cutover (draft; no production import or deployment)

The official Swiss register changes at 00:00 CET on 1 January 2027. The December bundle remains intact; the dated overlay covers every mutation (4004–4011). Source: [BFS official register](https://www.agvchapp.bfs.admin.ch/de/). See the individual mutation URLs in the code manifest.

## Coverage gate

All eight successor areas are initially pending. In particular, [the official survey inventory](https://data.geo.admin.ch/ch.swisstopo-vd.amtliche-vermessung/meta.txt) on December 29 lists neither BE/718 nor VS/6078, while their predecessor archives still exist. A current successor archive or boundary is not proof of coverage; existing successors may be cached from before the merger. LU and VD use the existing unbuilt-area fallback, not national parcel archives. Do not advertise a fully covered search based on a partial import or the number of results.

After the cutover, current names appear in the register, outgoing IDs do not count in canton totals, and the old locality names/IDs remain findable separately. The app does not silently broaden a former locality search to the full successor. Both affected successor and retired records are excluded from new search results while coverage is pending; the UI explains the merger. No destructive DB migration, deletion or reassignment is part of this draft. Saved plot details are outside this change; they retain prior data.

## Required source-by-source checks before releasing the gate

- Confirm the BFS effective register and swisstopo boundary for each successor, comparing its geometry against the union of all predecessor territories (including territory of existing successor IDs). Validate gaps, overlaps and CRS; test points on both sides of every historic boundary.
- Verify current cadastral archive coverage and plot identifiers against every old territory. For LU/VD confirm the documented unbuilt-area fallback is clipped by the full merged boundary. If only old survey files exist, do not assume the Moutier one-to-one override works for multiple archives. A future staged importer must prove complete coverage, reconcile duplicate EGRIDs and retain provenance; do not silently mix old and new snapshots.
- Check the BFS building archive for every predecessor territory and ensure EGIDs and coordinates cover the union, not just the retained ID. Check footprint and zoning coverage independently; where plans retain former municipal rules, do not copy one predecessor's rules over the others.
- Exercise a staging import and searches across all incoming territories, including Visp, Weggis, Lucens and Gimel (retained IDs). Compare counts and spatial coverage, with the limitations of the broad-area dataset disclosed. For saved former IDs, either implement scoped historical geometry search or continue to show the explicit unavailable message. Never broaden implicitly.
- Before enabling one successor's verified state, change the import/cache version for that ID (or implement version-aware filtering), verify the staged cache replacement and document proof for boundary, parcels/fallback, buildings and zones. An existing pre-cutover cache must not become searchable on flag change. A separate reviewed release should load the verified area and only then expose it. Until then leave the gate closed.
- Check regression tests and the actual search UI in English and German, direct saved filters, autocomplete, canton totals, and unaffected municipalities.

This draft intentionally does not mark any source or post-cutover import as verified.
