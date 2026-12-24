"""Checks the Learn maps: one structure map per layer, party bars, arrows with labels that don't overlap, tapping a box,
checks that jump between boxes, the member list with Back from an official, the big picture's pieces that open a
layer's map, judges counted by who appointed them, judge details without message drafts, and redrawing on resize."""
import asyncio, functools, http.server, os, re, shutil, sys, tempfile, threading, urllib.parse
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
OVERLAP = """() => { const r = [...document.querySelectorAll('.glabels .wl > span')].map(e => e.getBoundingClientRect()); let n = 0;
  for (let i = 0; i < r.length; i++) for (let j = 0; j < i; j++) { const a = r[i], b = r[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) n++; } return n; }"""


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

        want = {'overview': (5, 4), 'city': (6, 5), 'county': (10, 8), 'state': (7, 8), 'federal': (7, 7)}
        for lv, (nn, ne) in want.items():
            await pg.locator(f'.lvchips [data-id="{lv}"]').click(); await pg.wait_for_timeout(350)
            n = await pg.locator('.gmap .gnode').count()
            w = await pg.evaluate("document.querySelectorAll('.gwires path.w').length")
            l = await pg.evaluate("document.querySelectorAll('.glabels .wl').length")
            ov = await pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
            hit = await pg.evaluate(OVERLAP)
            print(f'A {lv}: boxes {n}, arrows {w}, labels {l}, overlapping labels {hit}, overflow {ov}')
            ok(n == nn and w == ne and l == ne and not ov and hit == 0, f'{lv} map: {nn} boxes and {ne} labeled arrows, labels clear of each other, no sideways scrolling')
            await pg.locator('.gmapsec').screenshot(path=f'{OUT}/{lv}.png')

        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        chips = await pg.locator('.gmap .gchip').count()
        ga_chip = await pg.locator('.gchip', has_text='General Assembly').inner_text()
        print('B big picture: chips', chips, '| GA chip:', ga_chip.replace('\n', ' | '))
        ok(chips == 15 and '27 R \u00b7 6 D' in ga_chip and '69 R \u00b7 30 D' in ga_chip, 'the big picture shows each layer\u2019s pieces with their party bars')
        await pg.locator('.gchip', has_text='General Assembly').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        ph = await pg.locator('.mpanel h4').inner_text()
        ok('State' in cur and ph == 'General Assembly', 'tapping a piece opens its layer\u2019s map with that piece picked')

        await pg.locator('.lvchips [data-id="state"]').click(); await pg.wait_for_timeout(300)
        ga = await pg.locator('.gnode[data-n="ga"]').inner_text()
        gov = await pg.locator('.gnode[data-n="gov"]').inner_text()
        offi = await pg.locator('.gnode[data-n="officers"]').inner_text(); agt = await pg.locator('.gnode[data-n="ag"]').inner_text()
        crts = await pg.locator('.gnode[data-n="courts"]').inner_text()
        red = await pg.evaluate("getComputedStyle(document.querySelector('.gnode .pseg.sR')).backgroundColor")
        print('C state boxes:', gov.replace('\n', ' | '), '/', offi.replace('\n', ' | '), '/', crts.replace('\n', ' | '))
        ok('Two terms in a row max' in gov and 'Senate picks Lt. Gov.' in ga and 'Comptroller: 2 yrs' in offi and '8-year terms' in crts, 'the state boxes carry the same lines as the guide\u2019s chart')
        ok('27 R \u00b7 6 D' in ga and '69 R \u00b7 30 D' in ga and red == 'rgb(200, 16, 46)', 'the General Assembly box shows both chambers\u2019 party splits in color')
        ok('3 R' in offi and '1 R' in agt and 'Named by' in crts and '5 R' in crts, 'state officers and the Attorney General show their party; justices are counted by the governor who named them')
        await pg.locator('.gnode[data-n="gov"]').click(); await pg.wait_for_timeout(300)
        dashed = await pg.evaluate("document.querySelectorAll('.gwires path.c').length")
        dim = await pg.locator('.gnode.dim').count()
        panel = await pg.locator('.mpanel').inner_text()
        ok(dashed >= 3 and dim >= 1 and 'Checks on it' in panel and 'What it checks' in panel, 'tapping the Governor shows its checks as dashed arrows and a summary')
        await pg.locator('.mpanel .chk', has_text='overrides veto').click(); await pg.wait_for_timeout(500)
        ok((await pg.locator('.mpanel h4').inner_text()) == 'General Assembly' and await pg.locator('.gnode[data-n="ga"].on').count() == 1, 'tapping a check jumps to the other box')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        rows = await pg.locator('#sheet .mrow').count()
        bars = await pg.locator('#sheet .mbig .pbar').count()
        lines = await pg.locator('#sheet .mlines').inner_text()
        print('D GA sheet: members', rows, '| bars', bars, '| lines', lines.replace('\n', ' / '))
        ok(rows >= 5 and bars == 2 and 'Senate picks Lt. Gov.' in lines, 'Who\u2019s in it lists members under both chamber bars, with the box\u2019s lines on top')
        await pg.locator('#sheet .mrow').first.click(); await pg.wait_for_timeout(300)
        back = pg.locator('#sheet [data-act="gnode"]', has_text='Back to General Assembly')
        ok(await back.count() == 1, 'an official opened from the list has a way back')
        await back.click(); await pg.wait_for_timeout(300)
        ok((await pg.locator('#sh-t').inner_text()) == 'General Assembly', 'Back returns to the General Assembly details')
        await pg.locator('#sheet .chk', has_text='Governor').first.click(); await pg.wait_for_timeout(300)
        ok((await pg.locator('#sh-t').inner_text()) == 'Governor' and await pg.locator('#sheet [data-act="gnode"]', has_text='Back to General Assembly').count() == 1, 'details can jump to another box and back')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)

        await pg.locator('.lvchips [data-id="county"]').click(); await pg.wait_for_timeout(300)
        def total(t): return sum(int(x) for x in re.findall(r'(\d+) [RD]\b', t))
        comm = await pg.locator('.gnode[data-n="comm"]').inner_text(); sch = await pg.locator('.gnode[data-n="school"]').inner_text()
        ok(total(comm) == 11 and total(sch) == 11, 'county commission and school board each add up to 11 seats')
        crt = await pg.locator('.gnode[data-n="courts"]').inner_text()
        ec = await pg.locator('.gnode[data-n="ecomm"]').inner_text(); cm = await pg.locator('.gnode[data-n="clerk"]').inner_text()
        labels = await pg.evaluate("[...document.querySelectorAll('.glabels .wl')].map(e => e.textContent)")
        print('E county:', crt.replace('\n', ' | '), '/', ec.replace('\n', ' | '), '/', labels)
        ok('11 R' in crt and '4 nonpartisan' in crt and 'Voters elect' in crt, 'local courts show 11 Republicans and 4 nonpartisan Sessions judges, elected by voters')
        ok('State picks' in ec and 'Clerk and Master' in cm and 'chancellors appoint' in labels and 'confirms' in labels, 'the county map shows the Election Commission, the clerk and master, and the commission confirming the mayor\u2019s picks')
        await pg.locator('.gnode[data-n="courts"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        smith = await pg.locator('#sheet .mrow', has_text='Tori Smith').inner_text()
        steel = await pg.locator('#sheet .mrow', has_text='Barry Steelman').inner_text()
        ok('(general)' in smith and '(primary)' not in smith and '(primary)' in steel, 'a nonpartisan Sessions judge\u2019s next election is its general; a partisan judge starts with a primary')
        await pg.locator('#sheet .mrow', has_text='Barry Steelman').click(); await pg.wait_for_timeout(300)
        jt = await pg.locator('#sheet').inner_text()
        ok('Write to them' not in jt and 'discuss cases' in jt, 'a judge\u2019s details offer no message drafts')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)

        await pg.locator('.lvchips [data-id="city"]').click(); await pg.wait_for_timeout(300)
        cc = await pg.locator('.gnode[data-n="council"]').inner_text(); ct = await pg.locator('.gnode[data-n="court"]').inner_text()
        team = await pg.locator('.gnode[data-n="team"]').inner_text()
        ok('9 nonpartisan' in cc and '1 nonpartisan' in ct and 'Council confirms them' in team, 'the city map shows the council, the City Court judge and the mayor\u2019s appointees')

        await pg.locator('.lvchips [data-id="federal"]').click(); await pg.wait_for_timeout(300)
        pres = await pg.locator('.gnode[data-n="pres"]').inner_text(); fc = await pg.locator('.gnode[data-n="courts"]').inner_text()
        print('F federal:', pres.replace('\n', ' | '), '/', fc.replace('\n', ' | '))
        ok('2 R' in pres and 'Named by' in fc and '6 R \u00b7 3 D' in fc, 'the federal map shows the president and vice president, and the justices by the party of the president who named them')
        await pg.locator('.gnode[data-n="courts"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        heads = await pg.evaluate("[...document.querySelectorAll('#sheet .pgh')].map(e => e.textContent.trim())")
        print('F justice groups:', heads)
        ok(any('Named by a Republican president' in h and '(6)' in h for h in heads) and any('Named by a Democratic president' in h and '(3)' in h for h in heads), 'the justices are grouped by the party of the president who named them')
        await pg.locator('#sheet .mrow', has_text='Elena Kagan').click(); await pg.wait_for_timeout(300)
        kt = await pg.locator('#sheet').inner_text()
        ok('A Democratic president' in kt and 'For life' in kt and 'Write to them' not in kt, 'a justice\u2019s details show who appointed them and the life term')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.gnode[data-n="pres"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        prow = await pg.locator('#sheet .mrow').first.inner_text()
        vrow = await pg.locator('#sheet .mrow', has_text='JD Vance').inner_text()
        ok('Nov 7, 2028 (general)' in prow and 'Nov 7, 2028 (general)' in vrow, 'the president and vice president both show the 2028 general as their next election')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)

        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="state"] .gtitle').click(); await pg.wait_for_timeout(300)
        await pg.locator('.mpanel [data-act="lv"]').click(); await pg.wait_for_timeout(400)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        title = await pg.locator('.gmapsec .mtitle').inner_text()
        ok('State' in cur and 'Voters elect few officials' in title, 'a layer\u2019s name on the big picture opens its full map')
        await pg.set_viewport_size({'width': 820, 'height': 900}); await pg.wait_for_timeout(500)
        w = await pg.evaluate("document.querySelectorAll('.gwires path.w').length")
        span = await pg.evaluate("Math.round(document.querySelector('.gwires').getBoundingClientRect().width)")
        ok(w == 8 and span > 600 and await pg.evaluate(OVERLAP) == 0, 'arrows are redrawn when the screen size changes')
        await b.close()
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')

asyncio.run(main())
