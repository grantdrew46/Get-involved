"""Checks the Learn maps: one per layer, party bars, arrows, tapping a box, checks that jump between boxes,
the member list with Back from an official, opening a layer's map from the big picture, and redrawing on resize."""
import asyncio, functools, http.server, os, shutil, sys, tempfile, threading, urllib.parse
from playwright.async_api import async_playwright

ROOT, FIX, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
SERVE = os.path.join(tempfile.mkdtemp(), 'app')
shutil.copytree(ROOT, SERVE)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8799), functools.partial(Quiet, directory=SERVE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://localhost:8799/'
FAILS, ERRORS = [], []


def ok(cond, label):
    print(('ok   ' if cond else 'FAIL ') + label)
    if not cond: FAILS.append(label)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: ERRORS.append(f'pageerror: {e}'))
        pg.on('console', lambda m: ERRORS.append(f'console: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.add_init_script("try { localStorage.setItem('hub.setup', '1'); } catch (e) {}")
        await pg.clock.install(time='2026-12-24T21:20:00Z')

        async def sheet(r):
            tab = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query).get('sheet', ['Groups'])[0].lower()
            path = os.path.join(FIX, tab + '.csv')
            if not os.path.exists(path): await r.fulfill(status=404, body='x'); return
            await r.fulfill(status=200, content_type='text/csv', body=open(path, encoding='utf-8').read())
        await pg.route('https://docs.google.com/**', sheet)
        await pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=''))
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(1200)

        want = {'overview': (5, 4), 'city': (5, 4), 'county': (8, 6), 'state': (7, 8), 'federal': (5, 5)}
        for lv, (nn, ne) in want.items():
            await pg.locator(f'.lvchips [data-id="{lv}"]').click(); await pg.wait_for_timeout(300)
            n = await pg.locator('.gmap .gnode').count()
            w = await pg.evaluate("document.querySelectorAll('.gwires path.w').length")
            l = await pg.evaluate("document.querySelectorAll('.glabels .wl').length")
            ov = await pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
            print(f'A {lv}: boxes {n}, arrows {w}, labels {l}, overflow {ov}')
            ok(n == nn and w == ne and l == ne and not ov, f'{lv} map: {nn} boxes and {ne} labeled arrows, no sideways scrolling')
            await pg.locator('.gmapsec').screenshot(path=f'{OUT}/{lv}.png')

        await pg.locator('.lvchips [data-id="state"]').click(); await pg.wait_for_timeout(300)
        ga = await pg.locator('.gnode[data-n="ga"]').inner_text()
        red = await pg.evaluate("getComputedStyle(document.querySelector('.gnode .pseg.sR')).backgroundColor")
        print('B GA box:', ga.replace('\n', ' | '), '| red:', red)
        ok('27 R \u00b7 6 D' in ga and '69 R \u00b7 30 D' in ga and red == 'rgb(200, 16, 46)', 'the General Assembly box shows both chambers\u2019 party splits in color')
        offi = await pg.locator('.gnode[data-n="officers"]').inner_text(); agt = await pg.locator('.gnode[data-n="ag"]').inner_text()
        crts = await pg.locator('.gnode[data-n="courts"]').inner_text()
        print('B officers / AG / courts:', offi.replace('\n', ' | '), '/', agt.replace('\n', ' | '), '/', crts.replace('\n', ' | '))
        ok('3 R' in offi and '1 R' in agt and 'Supreme Court' in crts and '5 nonpartisan' in crts, 'state officers and the Attorney General show their party; justices are labeled as the Supreme Court')
        await pg.locator('.gnode[data-n="gov"]').click(); await pg.wait_for_timeout(300)
        dashed = await pg.evaluate("document.querySelectorAll('.gwires path.c').length")
        dim = await pg.locator('.gnode.dim').count()
        panel = await pg.locator('.mpanel').inner_text()
        print('B governor: dashed', dashed, '| dimmed', dim, '|', panel[:90].replace('\n', ' / '))
        ok(dashed >= 3 and dim >= 1 and 'Checks on it' in panel and 'What it checks' in panel, 'tapping the Governor shows its checks as dashed arrows and a summary')
        await pg.locator('.mpanel .chk', has_text='overrides veto').click(); await pg.wait_for_timeout(500)
        ok((await pg.locator('.mpanel h4').inner_text()) == 'General Assembly' and await pg.locator('.gnode[data-n="ga"].on').count() == 1, 'tapping a check jumps to the other box')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        rows = await pg.locator('#sheet .mrow').count()
        bars = await pg.locator('#sheet .mbig .pbar').count()
        print('C GA sheet: members', rows, '| bars', bars)
        ok(rows >= 5 and bars == 2, 'Who\u2019s in it lists members under both chamber bars')
        await pg.locator('#sheet .mrow').first.click(); await pg.wait_for_timeout(300)
        back = pg.locator('#sheet [data-act="gnode"]', has_text='Back to General Assembly')
        ok(await back.count() == 1, 'an official opened from the list has a way back')
        await back.click(); await pg.wait_for_timeout(300)
        ok((await pg.locator('#sh-t').inner_text()) == 'General Assembly', 'Back returns to the General Assembly details')
        await pg.locator('#sheet .chk', has_text='Governor').first.click(); await pg.wait_for_timeout(300)
        ok((await pg.locator('#sh-t').inner_text()) == 'Governor' and await pg.locator('#sheet [data-act="gnode"]', has_text='Back to General Assembly').count() == 1, 'details can jump to another box and back')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)

        await pg.locator('.lvchips [data-id="county"]').click(); await pg.wait_for_timeout(300)
        import re
        def total(t): return sum(int(x) for x in re.findall(r'(\d+) [RD]\b', t))
        comm = await pg.locator('.gnode[data-n="comm"]').inner_text(); sch = await pg.locator('.gnode[data-n="school"]').inner_text()
        print('D county:', comm.replace('\n', ' | '), '/', sch.replace('\n', ' | '))
        ok(total(comm) == 11 and total(sch) == 11, 'county commission and school board each add up to 11 seats')
        crt = await pg.locator('.gnode[data-n="courts"]').inner_text()
        print('D county courts:', crt.replace('\n', ' | '))
        ok('11 R' in crt and '4 nonpartisan' in crt, 'local courts show 11 Republicans and 4 nonpartisan Sessions judges')
        await pg.locator('.gnode[data-n="courts"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        smith = await pg.locator('#sheet .mrow', has_text='Tori Smith').inner_text()
        steel = await pg.locator('#sheet .mrow', has_text='Barry Steelman').inner_text()
        print('D next lines:', smith.replace('\n', ' | '), '/', steel.replace('\n', ' | '))
        ok('(general)' in smith and '(primary)' not in smith and '(primary)' in steel, 'a nonpartisan Sessions judge\u2019s next election is its general; a partisan judge starts with a primary')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.lvchips [data-id="city"]').click(); await pg.wait_for_timeout(300)
        cc = await pg.locator('.gnode[data-n="council"]').inner_text()
        ok('9 nonpartisan' in cc, 'the City Council shows as 9 nonpartisan seats')
        await pg.locator('.lvchips [data-id="federal"]').click(); await pg.wait_for_timeout(300)
        pres = await pg.locator('.gnode[data-n="pres"]').inner_text()
        ok('1 R' in pres, 'the President box shows the president\u2019s party')
        await pg.locator('.gnode[data-n="pres"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        prow = await pg.locator('#sheet .mrow').first.inner_text()
        print('E president row:', prow.replace('\n', ' | '))
        ok('Nov 7, 2028 (general)' in prow, 'the President\u2019s next election reads as the 2028 general, not a primary')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="state"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.mpanel [data-act="lv"]').click(); await pg.wait_for_timeout(400)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        title = await pg.locator('.gmapsec .mtitle').inner_text()
        print('E opened from the big picture:', cur, '|', title)
        ok('State' in cur and 'Voters elect few officials' in title, 'the big picture opens a layer\u2019s own map')
        await pg.set_viewport_size({'width': 820, 'height': 900}); await pg.wait_for_timeout(500)
        w = await pg.evaluate("document.querySelectorAll('.gwires path.w').length")
        span = await pg.evaluate("Math.round(document.querySelector('.gwires').getBoundingClientRect().width)")
        ok(w == 8 and span > 600, 'arrows are redrawn when the screen size changes')
        await b.close()
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')

asyncio.run(main())
