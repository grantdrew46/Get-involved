# Source for the Get Involved app

The app in the folder above this one is built from these files. You only need them to change the app's code or built-in content, or to add another state.

| Folder | What's in it |
| --- | --- |
| `data/realdata.py` | Built-in groups, meetings, offices, officials, elections, voting rules and links |
| `data/gov_tn.py` | The Learn tab and its quiz for Tennessee, Hamilton County and Chattanooga |
| `build/` | The app's code (`p1-head.html` holds the base styles; the `.js` files are joined into `app.js`) |
| `scripts/build_pwa.py` | Builds `index.html`, `app.js` and `styles.css` into the folder above, plus two one-file copies in `dist/`: `get-involved-chattanooga-app-full-test.html` (the whole app, live sheet and address lookup included, to test in any browser without a server) and a preview for the Claude page |
| `scripts/make_sheet.py` | Builds the spreadsheet copy of the data: `python3 scripts/make_sheet.py ../sheet/get-involved-schedule-and-civic-info.xlsx dist/csv` |

## Tests

`tests/check_v5.py` opens the app in a headless browser, with the Google Sheet, address lookup, city map and county map mocked (including rounds where a map service doesn't answer), and checks this version's features: the Events tab, reports, candidates, meeting links, the folded Officials list, the Learn menu and quiz, and contrast. It needs Playwright (`pip install playwright`, then `playwright install chromium`). From this folder:

```
python3 scripts/make_sheet.py ../sheet/get-involved-schedule-and-civic-info.xlsx tests/fixtures
python3 tests/check_v5.py .. tests/fixtures tests/out
```

It ends with `FAILS: none` and `ERRORS: none` when everything works, and saves screenshots in `tests/out`. `tests/check_single_file.py dist/get-involved-chattanooga-app-full-test.html tests/fixtures tests/out` opens the one-file copy straight from disk the same way. `tests/check_subpath.py ..` serves the app from a `/get-involved/` folder, the way GitHub Pages serves it, and checks the offline copy, manifest, icons and offline start.

## Online copy

The app is served by GitHub Pages from the `get-involved` repository: the app files sit at the top of the repository and this `source` folder holds what builds them. `scripts/stage_site.sh <clone folder>` copies a fresh build and this source into a clone of the repository; commit and push, and Pages updates the site within a few minutes. Change `VERSION` in `sw.js` with each app change so installed copies update. Set `site` in `config.js` to the app's web address so previews and downloaded copies link to it.

## Rebuild

You need Python 3. From this folder:

```
python3 scripts/build_pwa.py
```

Then upload the new files and change `VERSION` in `sw.js`, as the main README says.

## Add another state

1. Copy `data/gov_tn.py` to a new file, such as `data/gov_ga.py`, and rewrite each level for that state. Text in braces, like `{who:governor}` or `{next:state-house}`, is filled in from live data; the top of the file lists them.
2. In `data/realdata.py`, set `LOCALE` to the new state, county and city (their codes and names, the election office, an example address and the source credit line). The app reads every place name from there: the district lookup, the ballot matching, the officials' areas and the messages people see.
3. Add that state's offices to `OFFICES` (each needs a label, a level, the seat it's elected by and a term, plus `hon`, how to address the officeholder in a letter), its officials to `OFFICIALS`, its elections to `ELECTIONS` and its poll-worker page to `POLLWORK`, then import the new file and put it in `CIVIC['gov']`. The quiz is `QUIZ` in the same file.
4. Point the district lookup at the new county's map service in `config.js` (`lookup.gis` and its layer numbers), and replace the zip codes in `ZIPS`.
5. Rebuild. A future version could hold several states and let people pick one; the Learn tab already reads everything from this data, so no code change is needed for one state at a time.
