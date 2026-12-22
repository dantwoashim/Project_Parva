# Parva

[Open the calendar](https://prabinghimire1.com.np/) · [Convert a date](https://prabinghimire1.com.np/convert) · [Browse festivals](https://prabinghimire1.com.np/festivals) · [API docs](https://prabinghimire1.com.np/docs)

Parva is a Nepali calendar you can use in English or Nepali. It shows Bikram Sambat (BS) and Gregorian (AD) dates side by side. Pick a day to see its tithi, check for holidays or share a link to that date.

For Saraswati Puja in 2083 BS, the Ministry of Home Affairs lists a holiday for schools. If you're planning a visit to a government office, that entry alone won't tell you whether it's open.

That's why Parva shows who each holiday covers and links back to the notice behind it. You can [filter the holiday list](https://prabinghimire1.com.np/holidays/2083) and add reviewed closures to your own calendar.

## Where the dates come from

**Date conversion** uses a community month table covering 2000–2095 BS. All 72 months from 2078 through 2083 match the [reference data](docs/DATA.md). Dates from 2084 onward are provisional.

**Public holidays** come from [annual Ministry of Home Affairs notices](data/source_archive/moha) for 2078–2083 BS. We've checked the 2083 entries and the 2082 Dashain and Tihar dates against the original pages. Coverage is still partial in every year.

**Festival dates** can come from a notice or an astronomical calculation. You can [compare the two](https://prabinghimire1.com.np/audit) to see where they differ. A calculation alone can't tell you when an office will close.

### Is it a working day?

Parva follows the public office schedule by default. Saturdays are weekly holidays. Sundays also count from [6 April 2026](https://daorasuwa.moha.gov.np/post/sa-lka-sa-ra-vajana-ka-b-tha-2), as well as during the [2022 trial](https://kathmandupost.com/national/2022/06/06/government-rolls-back-sunday-holiday-rule). The calendar marks regular weekends separately from the named holidays you can download.

Try [Sunday, 27 December 2026](https://prabinghimire1.com.np/v1/working-day?ad=2026-12-27). The API returns `working: false`. On an ordinary weekday, you'll often see `working: null`. That means **unknown**. A missing entry in a partial list isn't enough to say an office will be open.

Parva is an independent project. For payroll or a time-sensitive visit, check the latest local notice and your workplace's own schedule. If you use a fixed weekend, pass `weekend=sat`, `weekend=sat-sun` or `weekend=fri-sat` to the working-day endpoint.

### What works offline?

After your first online visit, you can browse the calendar, look up holiday records and convert dates offline. You'll still need a connection for festival calculations, panchanga, CSV checks and source documents. The offline cache excludes uploads and API responses.

## Using Parva in a project

You can [try a conversion in your browser](https://prabinghimire1.com.np/v1/convert?ad=2026-04-14) without installing anything. The API returns the result in `data`, along with its `source` and the package `version`.

### Run the site locally

Start in the repository root with Python 3.11+ and Node.js 22.12+. Use a fresh virtual environment because the older `parva-python` SDK also imports as `parva`.

```sh
python -m venv .venv
source .venv/bin/activate
```

In Windows PowerShell, replace the second line with `.\.venv\Scripts\Activate.ps1`. Once the environment is active, install the dependencies and build the site.

```sh
python -m pip install -e '.[dev]'
cd web
npm ci
npm run build
cd ..
uvicorn parva.api:app --host 127.0.0.1 --port 8000
```

Open [the calendar](http://127.0.0.1:8000) or [the local API docs](http://127.0.0.1:8000/docs). While editing the frontend, run `npm run dev` in `web/` in a second terminal. Vite forwards `/v1` requests to port 8000.

The base Python package has no runtime dependencies. Install `.[astro]` for astronomy, `.[api]` for HTTP or `.[mcp]` for the stdio adapter. The Python wheel ships separately from the web build. Set `PARVA_WEB_DIST` if you keep that build elsewhere.

### Use the command line

Both commands below give you the same Tuesday, the first day of 2083 BS.

```sh
parva convert 2026-04-14
parva convert 2083-01-01 --bs
```

You can also list national holidays or check a spreadsheet of BS dates.

```sh
parva holidays 2083 --scope national
parva check dates.csv --column date --bs
```

The [browser CSV checker](https://prabinghimire1.com.np/review) and command line both accept UTF-8 files with a header row, up to 1 MiB and 10,000 rows. Dates default to Gregorian. For BS dates use `--bs` on the command line or `?bs=true` in the API.

To include several groups, separate the scopes with commas. Parva includes national holidays automatically. Use `all` to browse every group. For working-day checks, choose the groups that apply to you.

## Checking or correcting a date

If a date looks wrong, start with the [data notes](docs/DATA.md) and the original notice. Include the BS year, PDF page and affected group when reporting a correction. Those details help distinguish a date error from a holiday that only applies in one place or community.

The [Python package](src/parva) and [React frontend](web/src) read the same [calendar data](src/parva/data). Corrections go into the JSON records with a source reference. The [legacy importer](tools/import_legacy.py) can extract candidates into a new directory with `--output-dir`. Check the original page before accepting a transcription.

<details>
<summary>Run the tests and verify the archived notices</summary>

Run these checks from the repository root with the development environment active.

```sh
python -m ruff check src tests tools
python -m ruff format --check src tests tools
python -m mypy
python -m pytest
python tools/verify_data.py --archive-root data/source_archive/moha
python -m build
cd web
npm ci
npm test
npm run build
npm audit --audit-level=high
```

The data checks verify the six archived PDFs against their recorded hashes, check holiday dates and sources, and compare the month table with the 72-month reference. The frontend tests convert every supported date in both directions.

</details>

## Earlier versions and research

The [research archive](research/README.md) keeps the original studies and forecasts. The [legacy branch](https://github.com/dantwoashim/Project_Parva/tree/legacy) preserves the old platform as it was. Fixes for existing API clients go to [public-api](https://github.com/dantwoashim/Project_Parva/tree/public-api). If you're moving an integration, see the [migration guide](docs/MIGRATION.md).

The [festival audit](docs/festival-audit.csv) compares 96 historical entries. Of the 17 we could check against reviewed notices, two needed corrections. Another 40 dates disagree with the available records or calculations. They remain open for review.

[AGPL-3.0-or-later](LICENSE) · [Calendar checks](https://github.com/dantwoashim/Project_Parva/actions/workflows/parva-calendar.yml)
