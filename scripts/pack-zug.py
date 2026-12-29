# Packs the zoning plan of canton Zug into src/cantons/zg/<bfs>-plan.json, for src/cantons/zg/zones.ts.
# A person downloads services.geo.zg.ch/datarepo/Nutzungsplanung/data.zip (the server refuses automated requests). Then:
#        pip install pyshp shapely
#        python3 -I scripts/pack-zug.py <folder of the zip>/shapefile src/cantons/zg
# The shapefile is used because the GeoPackage holds arcs, which are straight pieces here. Terms: credit "GIS Kanton Zug".
# Run it from the root of the repository, because it also reads data/zones/ZG.json.gz.
import collections, gzip, itertools, json, sys
import shapefile
from shapely import STRtree, unary_union
from shapely.geometry import Polygon, shape
from shapely.validation import make_valid

base = f"{sys.argv[1]}/nutzungsplanung_1700.grundnutzung_zonenflaeche"
reader = shapefile.Reader(shp=open(base + ".shp", "rb"), shx=open(base + ".shx", "rb"), dbf=open(base + ".dbf", "rb"), encoding="utf-8")
fields = [field[0] for field in reader.fields if field[0] != "DeletionFlag"]
bfs_, type_, name_, code_, status_, note_ = (fields.index(f) for f in ("gemeinde_b", "nutzungspl", "nutzungs00", "nutzungs01", "rechtsstat", "bemerkung"))

def polygons(geometry):
    if geometry.geom_type == "Polygon": return [geometry]
    return [p for part in getattr(geometry, "geoms", []) for p in polygons(part)]

def federal():  # The building zones of 2022, packed by scripts/pack-zones.py.
    for _, _, rings in json.load(gzip.open("data/zones/ZG.json.gz")):
        points = [list(zip(itertools.accumulate(ring[0::2]), itertools.accumulate(ring[1::2]))) for ring in rings]
        yield make_valid(Polygon([(x / 10, y / 10) for x, y in points[0]], [[(x / 10, y / 10) for x, y in hole] for hole in points[1:]]))

towns = collections.defaultdict(dict)
building, outside = [], []
for item in reader.iterShapeRecords():
    r = item.record
    kind, note = str(r[type_]), r[note_] or ""
    # Types from 1 are building zones. From 2 on: farmland, protected land, roads and forest.
    if r[status_] != "inKraft": continue
    full = make_valid(shape(item.shape.__geo_interface__))
    if not kind.startswith("1"):
        outside.append((r, kind, full))
        continue
    building.append(full)
    # The plan of Cham is still the one before the revision that came into force on 2026-10-27.
    if int(r[bfs_]) == 1702: continue
    # Areas under appeal (Walchwil), and one that is only a building zone until it is rezoned (Neuheim).
    if note.startswith(("Beschwerde", "Vorbehalt")): continue
    small = make_valid(full.simplify(0.05))
    assert abs(small.area - full.area) < 1 + full.length * 0.03, (r[code_], small.area, full.area)
    code = {"BsV Langrüt": "BsV Langrüti"}.get(r[code_], r[code_])  # The shapefile cuts codes off after 12 bytes.
    zone = towns[int(r[bfs_])].setdefault((code, r[name_], kind), [])
    for p in polygons(small):
        if p.area < 1: continue
        zone.append([[[round(x, 1), round(y, 1)] for x, y in ring.coords] for ring in [p.exterior, *p.interiors]])
# Land that was a building zone in 2022 and no longer is. Without it, the app would go by the federal type there.
former = unary_union(list(federal())).difference(unary_union(building)).buffer(-1).buffer(1)
pieces = polygons(former)
tree = STRtree(pieces)
for r, kind, full in outside:
    if int(r[bfs_]) == 1702: continue
    parts = [p.simplify(0.05) for i in tree.query(full) for p in polygons(pieces[i].intersection(full)) if p.area >= 50]
    if parts:
        towns[int(r[bfs_])].setdefault((r[code_], r[name_], kind), []).extend(
            [[[round(x, 1), round(y, 1)] for x, y in ring.coords] for ring in [p.exterior, *p.interiors]] for p in parts)
for bfs, zones in sorted(towns.items()):
    rows = [{"code": c, "name": n, "type": t, "polygons": p} for (c, n, t), p in sorted(zones.items())]
    text = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
    open(f"{sys.argv[2]}/{bfs}-plan.json", "w", encoding="utf-8").write(text + "\n")
    print(bfs, len(rows), sum(len(z["polygons"]) for z in rows), len(text) // 1024, "KB")
