"""Opens the one-file test copy straight from disk (file://), the way someone would after downloading it."""
import asyncio, json, os, sys, urllib.parse
from playwright.async_api import async_playwright

FILE, FIX, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
URL = 'file://' + os.path.abspath(FILE)
CENSUS = {"result": {"addressMatches": [{"matchedAddress": "1000 LINDSAY ST, CHATTANOOGA, TN, 37402", "coordinates": {"x": -85.3062, "y": 35.0434},
          "addressComponents": {"state": "TN"}, "geographies": {"Counties": [{"BASENAME": "Hamilton"}], "Incorporated Places": [{"BASENAME": "Chattanooga"}],
          "120th Congressional Districts": [{"BASENAME": "3"}], "2026 State Legislative Districts - Upper": [{"BASENAME": "10"}],
          "2026 State Legislative Districts - Lower": [{"BASENAME": "28"}], "County Subdivisions": [{"BASENAME": "4", "NAME": "District 4"}]}}]}}
CITY = {"features": [{"attributes": {"CITYDST": "7", "COUNCIL": "7"}}]}
GIS = {'16': {"features": [{"attributes": {"DISTRICT": 4}}]}, '15': {"features": [{"attributes": {"COUNCIL_DIST": "7"}}]}}


async def main():
    errors, fails = [], []
    ok = lambda c, what: None if c else fails.append(what)
    async with async_playwright() as p:
        exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])

        def watch(pg, tag):
            pg.on('pageerror', lambda e: errors.append(f'{tag} pageerror: {e}'))
            pg.on('console', lambda m: errors.append(f'{tag} console: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text and 'CORS' not in m.text else None)

        # A. Online: the sheet, address lookup and county map answer (mocked here).
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, timezone_id='America/New_York', accept_downloads=True,
                                  user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
        pg = await ctx.new_page(); watch(pg, 'A')
        async def sheet(r):
            tab = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query).get('sheet', ['Groups'])[0].lower()
            path = os.path.join(FIX, tab + '.csv')
            await r.fulfill(status=200, content_type='text/csv', headers={'Access-Control-Allow-Origin': '*'}, body=open(path if os.path.exists(path) else os.path.join(FIX, 'groups.csv'), encoding='utf-8').read())
        async def census(r):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
            await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(CENSUS) + ')')
        async def gis(r):
            u = urllib.parse.urlparse(r.request.url); q = urllib.parse.parse_qs(u.query)
            await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(GIS[u.path.rstrip('/').split('/')[-2]]) + ')')
        await pg.route('https://docs.google.com/**', sheet)
        await pg.route('https://geocoding.geo.census.gov/**', census)
        await pg.route('https://mapsdev.hamiltontn.gov/**', gis)
        async def city(r):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
            await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(CITY) + ')')
        await pg.route('https://pwgis.chattanooga.gov/**', city)
        await pg.goto(URL + '#upcoming'); await pg.wait_for_timeout(1500)
        print('A opened from disk:', pg.url[:60], '| groups line:', (await pg.locator('.stats').first.inner_text() if await pg.locator('.stats').count() else (await pg.locator('main').inner_text())[:80]))
        print('A install button:', await pg.locator('[data-act="install"]').count(), '| worker:', await pg.evaluate("'serviceWorker' in navigator ? !!navigator.serviceWorker.controller : 'n/a'"),
              '| font:', await pg.evaluate("document.fonts.check('700 16px Archivo')"))
        ok(await pg.locator('[data-act="install"]').count() == 0, 'no install button on a downloaded file')
        await pg.goto(URL + '#home'); await pg.wait_for_timeout(400)
        status = await pg.locator('.status').inner_text()
        print('A sheet status:', status)
        ok('updated just now' in status, 'live sheet loads from a downloaded file')
        await pg.goto(URL + '#vote'); await pg.wait_for_timeout(300)
        await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(900)
        dist = await pg.locator('.myd').inner_text()
        print('A districts:', dist.replace('\n', ' | '))
        ok('District 7' in dist and 'District 4' in dist, 'address lookup from a downloaded file')
        await pg.goto(URL + '#upcoming'); await pg.wait_for_timeout(300)
        await pg.locator('.ev').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-act="addcal"]').click(); await pg.wait_for_timeout(200)
        async with pg.expect_download() as dl:
            await pg.locator('[data-act="remind"]').click()
        d = await dl.value
        path = os.path.join(OUT, d.suggested_filename); await d.save_as(path)
        ics = open(path).read()
        print('A reminder file:', d.suggested_filename, '| alarms:', ics.count('BEGIN:VALARM'))
        ok(ics.count('BEGIN:VALARM') == 2, 'reminder file with two alerts')
        await pg.screenshot(path=os.path.join(OUT, 'a-file-event.png'))
        await ctx.close()

        # B. Offline or blocked: the real sheet can't be reached from this test machine, so the built-in copy shows.
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York')
        pg = await ctx.new_page(); watch(pg, 'B')
        await pg.route('https://docs.google.com/**', lambda r: r.abort())
        await pg.goto(URL + '#officials'); await pg.wait_for_timeout(1500)
        print('B officials shown:', await pg.locator('.ocard').count(), '| folds:', await pg.locator('details.olv').count())
        ok(await pg.locator('details.olv').count() == 5, 'built-in data shows when the sheet is unreachable')
        await pg.goto(URL + '#me'); await pg.evaluate("localStorage.setItem('hub.orgtools', 'true'); location.hash = '#home'; location.hash = '#me';"); await pg.wait_for_timeout(300)
        org = await pg.locator('.org').inner_text()
        print('B organizer note:', org.replace('\n', ' | ')[:260])
        ok('opened as a file' in org, 'clear message when a downloaded copy cannot read the sheet')
        await pg.goto(URL + '#vote'); await pg.wait_for_timeout(300)
        await pg.route('https://geocoding.geo.census.gov/**', lambda r: r.abort())
        await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(1500)
        msg = await pg.locator('.mybox [role=status]').inner_text()
        print('B lookup blocked:', msg)
        ok('Downloaded copies' in msg, 'clear message when the lookup is blocked')
        await ctx.close()
        await b.close()
    print('FAILS:', fails or 'none')
    print('ERRORS:', errors or 'none')

asyncio.run(main())
