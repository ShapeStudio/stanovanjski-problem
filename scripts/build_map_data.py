#!/usr/bin/env python3
"""Build src/data/municipalities.json for the affordability map.

Inputs (open data of the Surveying and Mapping Authority of Slovenia, https://ipi.eprostor.gov.si/jgp/data):
  * one or more unpacked "Kupoprodajni posli za območje Slovenije po letih" archives (ETN_SLO_<year>_KPP_*.csv)
  * municipality boundaries from "Prostorske enote", simplified to GeoJSON, e.g.
      npx mapshaper RPE_SLO_PROSTORSKE_ENOTE_OBCINE_poligon.shp encoding=utf8 \
        -simplify 2.5% keep-shapes -clean -o obcine.geojson precision=1

Usage: build_map_data.py obcine.geojson out.json etn_dir [etn_dir ...]

Method: a sale counts when it is a free-market sale (deal type 1, original contract) of exactly one
finished apartment sold whole (share 1/1) and nothing else in the same deal. Price per m² is the contract
price divided by the usable area. Sales outside 20–200 m² or 300–15,000 EUR/m² are dropped as errors or
non-comparable. A municipality gets a median only with at least MIN_SALES sales.
"""
import csv
import glob
import json
import statistics
import sys
from collections import defaultdict

MIN_SALES = 5
WIDTH = 1000.0


def num(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return 0.0


def load_sales(etn_dir):
    deals = {}
    (posli,) = glob.glob(f"{etn_dir}/*KPP_POSLI_*.csv")
    (deli,) = glob.glob(f"{etn_dir}/*KPP_DELISTAVB_*.csv")
    with open(posli, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["VRSTA_KUPOPRODAJNEGA_POSLA"] == "1" and r["VRSTA_AKTA"] == "1":
                deals[r["ID_POSLA"]] = num(r["POGODBENA_CENA_ODSKODNINA"])
    parts = defaultdict(list)
    with open(deli, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["ID_POSLA"] in deals:
                parts[r["ID_POSLA"]].append(r)
    for deal_id, rows in parts.items():
        if len(rows) != 1:
            continue
        r = rows[0]
        if r["VRSTA_DELA_STAVBE"] != "2" or r["PRODANI_DELEZ_DELA_STAVBE"] != "1/1":
            continue
        if r["STAVBA_JE_DOKONCANA"] != "1":
            continue
        area = num(r["UPORABNA_POVRSINA"]) or num(r["POVRSINA_DELA_STAVBE"])
        price = deals[deal_id]
        if not (20 <= area <= 200) or price <= 0:
            continue
        per_m2 = price / area
        if 300 <= per_m2 <= 15000:
            yield r["OBCINA"].strip().upper(), per_m2


def rings(geometry):
    if geometry["type"] == "Polygon":
        return geometry["coordinates"]
    return [ring for poly in geometry["coordinates"] for ring in poly]


def main():
    geojson_path, out_path, *etn_dirs = sys.argv[1:]
    by_muni = defaultdict(list)
    years = []
    for d in etn_dirs:
        (posli,) = glob.glob(f"{d}/*KPP_POSLI_*.csv")
        years.append(posli.split("ETN_SLO_")[1][:4])
        for muni, per_m2 in load_sales(d):
            by_muni[muni].append(per_m2)

    features = json.load(open(geojson_path, encoding="utf-8"))["features"]
    xs = [x for f in features for ring in rings(f["geometry"]) for x, _ in ring]
    ys = [y for f in features for ring in rings(f["geometry"]) for _, y in ring]
    min_x, max_x, min_y, max_y = min(xs), max(xs), min(ys), max(ys)
    scale = WIDTH / (max_x - min_x)
    height = (max_y - min_y) * scale

    items = []
    unmatched = set(by_muni)
    for f in sorted(features, key=lambda f: f["properties"]["NAZIV"]):
        name = f["properties"]["NAZIV"]
        key = name.upper()
        unmatched.discard(key)
        d = ""
        for ring in rings(f["geometry"]):
            pts = [(round((x - min_x) * scale, 1), round((max_y - y) * scale, 1)) for x, y in ring]
            d += "M" + "L".join(f"{x:g},{y:g}" for x, y in pts) + "Z"
        sales = by_muni.get(key, [])
        cx = sum(x for ring in rings(f["geometry"])[:1] for x, _ in ring) / len(rings(f["geometry"])[0])
        cy = sum(y for ring in rings(f["geometry"])[:1] for _, y in ring) / len(rings(f["geometry"])[0])
        items.append(
            {
                "id": f["properties"]["SIFRA"],
                "name": name,
                "price": round(statistics.median(sales)) if len(sales) >= MIN_SALES else None,
                "sales": len(sales),
                "cx": round((cx - min_x) * scale, 1),
                "cy": round((max_y - cy) * scale, 1),
                "d": d,
            }
        )
    out = {
        "years": sorted(years),
        "minSales": MIN_SALES,
        "width": WIDTH,
        "height": round(height, 1),
        "items": items,
    }
    json.dump(out, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    priced = [i for i in items if i["price"]]
    print(f"{len(items)} municipalities, {len(priced)} with a median, {sum(i['sales'] for i in items)} sales")
    if unmatched:
        print("unmatched ETN names:", sorted(unmatched))


if __name__ == "__main__":
    main()
