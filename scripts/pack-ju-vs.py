# Packs the zoning plans of Jura and Valais into src/cantons/<ju|vs>/<bfs>-plan.json, for the zones.ts beside them.
# A person downloads the files, because the cantonal servers refuse automated requests:
#   JU https://geo.jura.ch/geodonnees/donnees/SDT_2_01_Plan_d_affectation_communal.zip  (donnees.gpkg)
#   VS https://sitonline.vs.ch/Opendata/PAZ_fgdb.zip  (PAZ.gdb)
# Then:  pip install pyogrio geopandas shapely
#        python3 -I scripts/pack-ju-vs.py ju <donnees.gpkg> src/cantons/ju
#        python3 -I scripts/pack-ju-vs.py vs <PAZ.gdb> src/cantons/vs
# Run it from the root of the repository, because it also reads data/. For the terms, see PLAN-LICENCE.md in both folders.
import collections, gzip, itertools, json, math, re, sys, unicodedata
import pyogrio
from shapely import STRtree, unary_union
from shapely.geometry import Polygon
from shapely.validation import make_valid

canton, source, target = sys.argv[1:4]

def polygons(geometry):
    if geometry.geom_type == "Polygon": return [geometry]
    return [p for part in getattr(geometry, "geoms", []) for p in polygons(part)]

def federal():  # The building zones of 2022, packed by scripts/pack-zones.py.
    for _, _, rings in json.load(gzip.open(f"data/zones/{canton.upper()}.json.gz")):
        points = [list(zip(itertools.accumulate(ring[0::2]), itertools.accumulate(ring[1::2]))) for ring in rings]
        yield make_valid(Polygon([(x / 10, y / 10) for x, y in points[0]], [[(x / 10, y / 10) for x, y in hole] for hole in points[1:]]))

def text(value):
    return " ".join(value.split()) if isinstance(value, str) and value.strip() else None

def figure(value):  # 0 means "not set" in the plan of Jura.
    return None if value is None or math.isnan(value) or value <= 0 else round(value, 2)

def read(layer): return pyogrio.read_dataframe(source, layer=layer)

building, outside, contested, reserved = [], [], [], []  # The first two hold (bfs, attributes, geometry).
if canton == "ju":
    documents = {}
    for r in read("sit.sit_dispositions_juridiques").sort_values("datesanction").itertuples():
        if r.lien_reglement: documents[r.lien_reglement.strip()] = (r.titreofficiel or "", str(r.datesanction)[:10], r.url)
    for r in read("sdt.sdt_02_01_zones").itertuples():
        if r.statut_juridique != "En vigueur": continue
        title, date, url = documents.get((r.lien_reglement or "").strip(), ("", None, None))
        inside = r.genre not in ("Zone agricole", "Zone de transport", "Zone d'extraction de matériaux", "Zone de décharge")
        attributes = {"code": text(r.type) or r.genre, "name": r.genre, "locality": text(r.localite)}
        if inside:
            attributes |= {"min": figure(r.iu_ibus_min), "max": figure(r.iu_ibus_max), "height": figure(r.haut_total),
                           "special": None if title.startswith("Règlement communal") else True,
                           # The later of the two: a single area can have been changed long after the building code.
                           "date": max(date, str(r.date_approbation)[:10]) if date else None, "url": url}
        (building if inside else outside).append((int(r.no_ofs_commune), attributes, make_valid(r.geometry)))
    contested = [r.geometry for r in read("sdt.sdt_02_01_procedure_modification_en_cours").itertuples() if "recours" in (r.remarque or "")]
    reserved = [(r.geometry, str(r.date_abrogation)[:10]) for r in read("sdt.sdt_02_01_infos_indicatives_zr").itertuples()]
else:
    plain = lambda name: re.sub(r"\W+", " ", re.sub(r"\(.*?\)", "", unicodedata.normalize("NFD", name).encode("ascii", "ignore").decode())).replace("Saint ", "St ").strip().lower()
    towns = {plain(name): bfs for bfs, name in json.load(open("data/municipalities.json"))["VS"]}
    for r in read("AFFECTATIONS_PRIMAIRES").itertuples():
        inside = int(r.CODE_TYPE_CH) < 18  # 18: roads and railways between the building zones. From 21 on: no building zones.
        name = text(r.TYPE_COMM) or text(r.TYPE_VS_FR)
        remark = "voire remarque" in (text(r.ABREV_COMM) or "")  # The plan holds a remark about the area, which is not in the file.
        (building if inside else outside).append((towns[plain(r.COMMUNE)], {"name": name, "type": str(int(r.CODE_TYPE_VS)), "remark": remark or None}, make_valid(r.geometry)))
    contested = list(read("ZONES_CONTESTEES").geometry)
    reserved = [(r.geometry, str(r.VALABLE_JUSQUA)[:10]) for r in read("ZONES_RESERVEES").itertuples()]

result = collections.defaultdict(dict)
def add(bfs, attributes, geometry, least):
    key = json.dumps({k: v for k, v in attributes.items() if v is not None}, ensure_ascii=False)
    for part in polygons(geometry):
        for p in polygons(make_valid(part.simplify(0.05))):
            if p.area >= least:
                result[bfs].setdefault(key, []).append([[[round(x, 1), round(y, 1)] for x, y in ring.coords] for ring in [p.exterior, *p.interiors]])

contested = unary_union([make_valid(g) for g in contested])
# Land where the municipality or the canton has stopped building until the plan is revised. The latest date wins.
by_date = collections.defaultdict(list)
for geometry, until in reserved: by_date[until].append(make_valid(geometry))
blocks = sorted(((until, unary_union(parts)) for until, parts in by_date.items()), reverse=True)
for bfs, attributes, full in building:
    rest = full.difference(contested) if full.intersects(contested) else full
    for until, area in blocks:
        if not rest.intersects(area): continue
        part = rest.intersection(area)
        if part.area < 1: continue
        add(bfs, {**attributes, "reserved": until}, part, 1)
        rest = rest.difference(area)
    add(bfs, attributes, rest, 1)

# Land that was a building zone in 2022 and no longer is. Without it, the app would go by the federal type there.
former = unary_union(list(federal())).difference(unary_union([g for _, _, g in building])).buffer(-1).buffer(1)
pieces = polygons(former)
tree = STRtree(pieces)
for bfs, attributes, full in outside:
    for i in tree.query(full):
        for p in polygons(pieces[i].intersection(full)):
            if p.area >= 50: add(bfs, {**attributes, "former": True}, p, 50)

total = 0
for bfs, zones in sorted(result.items()):
    rows = [{**json.loads(key), "polygons": parts} for key, parts in sorted(zones.items())]
    packed = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
    open(f"{target}/{bfs}-plan.json", "w", encoding="utf-8").write(packed + "\n")
    total += len(packed)
    print(bfs, len(rows), sum(len(z["polygons"]) for z in rows), len(packed) // 1024, "KB")
print(len(result), "municipalities,", total // 1024, "KB")
