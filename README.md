# State of the Great Salt Lake

A public page on how low the Great Salt Lake is and what it would take to refill it: live lake level, a map of today's water, river inflows, upstream water use, the gap, the options and the policy response.

- Page: `public/index.html`, a single static file that reads the JSON in `public/data/`.
- Live at https://greatsaltlake.jzselby.com/ once that hostname is attached to the Worker.
- Embed instructions for other sites: `public/embed/` (served at `/embed/`).

## How data flows

| File in `public/data/` | What it is | Written by | How often |
|---|---|---|---|
| `gauges.json` | USGS lake levels and river flows | `python lake.py` | Daily (`.github/workflows/update.yml`) |
| `water.json`, `satellite.json`, `lake.jpg` | Traced open-water outline, open-water estimate, satellite image | `python lake_satellite.py latest` | 1st of Feb, May, Aug, Nov (`.github/workflows/outline.yml`) |
| `geometry.json` | 4,200-foot shoreline and river lines from UGRC | `python lake_geometry.py` | By hand; the shapes do not change |
| `facts.json` | Policy figures, labels and sources | Edited by hand | When the Strike Team report or state plans change |

Each job commits its output, and Cloudflare deploys on every push to `main` (`npx wrangler deploy`).

`lake_satellite.py` picks the newest Sentinel-2 pass with every tile under 5% cloud. It writes nothing, and the job fails, if part of the lake is missing from the image or the water area moves more than 20% from the last run. Check the image and rerun with a date and `--force` if the change is real. It needs `pip install rasterio numpy pillow scipy shapely`.

A broken `facts.json` does not take the page down: the gauges, map and charts still load, with a notice where the background sections would be.

## Timers

This Worker is a static site with no script and no timers of its own. The update jobs are started by the scheduler in `jzselby/utah-reservoirs` (`src/worker.js` there), which already does this for the other jzselby.com sites; its GitHub token must include this repository with "Actions: read and write". Each workflow also has its own `schedule` line as a fallback, but GitHub can start those hours late.

## Embedding

Other sites embed the page with two lines:

```html
<div data-great-salt-lake="map"></div>
<script async src="https://greatsaltlake.jzselby.com/embed.js"></script>
```

The attribute lists sections to show, comma-separated: `numbers`, `map`, `level`, `rivers`, `use`, `gap`, `options`, `timeline`, `stakes`. Empty shows the whole page. `data-theme="light"` or `"dark"` pins the colours; otherwise the embed follows the reader's device. The frame reports its own height to `embed.js`, so it never scrolls or leaves a gap. Every embed ends with a credit line linking to the full page.

The same options work as a plain frame: `/?embed=map,level&theme=light`.

## Run locally

```
python -m http.server -d public    # then open http://localhost:8000
python lake.py                     # refresh the gauges
```

## Sources

USGS National Water Information System (levels and flows), Copernicus Sentinel-2 via Element 84 Earth Search (imagery), Utah Geospatial Resource Center (shoreline and rivers), the Great Salt Lake Strike Team and the Great Salt Lake Commissioner's Office (policy figures). Full list in the page's "Sources and methods".

## Known caveats

- The open-water area is this project's own estimate from the satellite image, shown with a range. It has not been checked against the USGS area table.
- "Pre-1875 levels are estimates" and the salinity percentages (converted from grams per liter) have not been checked against a primary source.
- River lines are simplified to about 200 metres.
