# Map data

`src/data/municipalities.json` (prices and outlines for `/kje-si-lahko-privoscim-stanovanje`) is built by
`build_map_data.py` from open data of the Surveying and Mapping Authority (GURS), https://ipi.eprostor.gov.si/jgp/data.

## Refresh prices

1. Get the download link for each year (current and previous). The API answers with JSON `{ "url": ... }`:

   ```bash
   curl -s -H 'Accept: application/json' -H 'Referer: https://ipi.eprostor.gov.si/jgp/data' -A 'Mozilla/5.0' \
     "https://ipi.eprostor.gov.si/jgp-service-api/display-views/groups/127/composite-products/321/file?filterParam=DRZAVA&filterValue=1&filterYear=2026"
   ```

2. Download that `url` to a scratch folder outside the repo, one folder per year, and unzip it
   (`ETN_SLO_<year>_KPP_KPP_POSLI_*.csv`, `..._DELISTAVB_*.csv`).
3. Rebuild:

   ```bash
   python3 scripts/build_map_data.py scripts/data/obcine.geojson src/data/municipalities.json <dir 2025> <dir 2026>
   ```

The script prints how many municipalities got a median and lists transaction-register municipality names
that match no boundary (should be none).

## Boundaries

`scripts/data/obcine.geojson` is the GURS municipality layer (group 119, product 12, "Prostorske enote",
file `..._obcine_...zip`), simplified with:

```bash
npx mapshaper RPE_SLO_PROSTORSKE_ENOTE_OBCINE_poligon.shp encoding=utf8 -simplify 2.5% keep-shapes -clean -o obcine.geojson precision=1
```

It only needs rebuilding when municipalities change.
