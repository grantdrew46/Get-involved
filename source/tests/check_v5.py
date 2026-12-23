"""Checks this round: Events tab, slim header, report and suggest flow, candidates, meeting links, poll work,
message starters, folded Officials list, Learn jump menu, sources, quiz, zip-lookup fix and contrast."""
import asyncio, csv, functools, http.server, json, os, shutil, sys, tempfile, threading, urllib.parse
from playwright.async_api import async_playwright

ROOT, FIX, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
SERVE = os.path.join(tempfile.mkdtemp(), 'app')
shutil.copytree(ROOT, SERVE)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8769), functools.partial(Quiet, directory=SERVE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://localhost:8769/'
FORM = 'https://docs.google.com/forms/d/e/TESTFORM/viewform?usp=pp_url&entry.111=ABOUT&entry.222=DETAILS'
ALT = os.path.join(OUT, 'fix-alt')
shutil.rmtree(ALT, ignore_errors=True)
shutil.copytree(FIX, ALT)
rows = list(csv.reader(open(os.path.join(ALT, 'settings.csv'))))
rows = [[r[0], FORM] if r[0] == 'report form link' else [r[0], 'Jan 5, 2027'] if r[0] == 'data last checked' else r for r in rows]
with open(os.path.join(ALT, 'settings.csv'), 'w', newline='') as f:
    csv.writer(f, quoting=csv.QUOTE_ALL).writerows(rows)
CENSUS = {"result": {"addressMatches": [{"matchedAddress": "1000 LINDSAY ST, CHATTANOOGA, TN, 37402", "coordinates": {"x": -85.3062, "y": 35.0434},
          "addressComponents": {"state": "TN"}, "geographies": {"Counties": [{"BASENAME": "Hamilton"}], "Incorporated Places": [{"BASENAME": "Chattanooga"}],
          "120th Congressional Districts": [{"BASENAME": "3"}], "2026 State Legislative Districts - Upper": [{"BASENAME": "10"}],
          "2026 State Legislative Districts - Lower": [{"BASENAME": "28"}], "County Subdivisions": [{"BASENAME": "4", "NAME": "District 4"}]}}]}}
CITY = {"features": [{"attributes": {"CITYDST": "7", "COUNCIL": "7"}}]}
GIS = {'16': {"features": [{"attributes": {"DISTRICT": 4}}]}, '15': {"features": [{"attributes": {"COUNCIL_DIST": "7"}}]}}
CONTRAST = """el => { const p = s => s.match(/[\\d.]+/g).slice(0, 3).map(Number); const L = c => { const [r, g, b] = p(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  let bg = 'rgba(0, 0, 0, 0)', n = el; while (n && /rgba\\(0, 0, 0, 0\\)|transparent/.test(bg)) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; }
  const a = L(getComputedStyle(el).color), b = L(bg); return Math.round(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)) * 100) / 100; }"""


async def main():
    errors, fails = [], []
    def ok(cond, what):
        if not cond: fails.append(what)
    async with async_playwright() as p:
        exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])

        def watch(pg, tag):
            pg.on('pageerror', lambda e: errors.append(f'{tag} pageerror: {e}'))
            pg.on('console', lambda m: errors.append(f'{tag} console: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text else None)

        async def mocks(pg, fix):
            async def sheet(r):
                tab = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query).get('sheet', ['Groups'])[0].lower()
                path = os.path.join(fix, tab + '.csv')
                await r.fulfill(status=200, content_type='text/csv', body=open(path if os.path.exists(path) else os.path.join(fix, 'groups.csv'), encoding='utf-8').read())
            async def census(r):
                q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
                await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(CENSUS) + ')')
            async def gis(r):
                u = urllib.parse.urlparse(r.request.url)
                q = urllib.parse.parse_qs(u.query)
                await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(GIS[u.path.rstrip('/').split('/')[-2]]) + ')')
            await pg.route('https://docs.google.com/**', sheet)
            await pg.route('https://geocoding.geo.census.gov/**', census)
            await pg.route('https://mapsdev.hamiltontn.gov/**', gis)
            async def city(r):
                q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
                await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(CITY) + ')')
            await pg.route('https://pwgis.chattanooga.gov/**', city)

        async def shot(pg, name, full=False):
            await pg.screenshot(path=os.path.join(OUT, name + '.png'), full_page=full)

        # A. Phone, live sheet data, nothing saved yet.
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, timezone_id='America/New_York', service_workers='block')
        await ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=BASE.rstrip('/'))
        pg = await ctx.new_page(); watch(pg, 'A')
        await pg.add_init_script("window.__hubOpen = u => { window.__opened = u; };")
        await mocks(pg, FIX)
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(1200)
        tabs = await pg.evaluate("[...document.querySelectorAll('.tabs a')].map(a => [a.textContent.trim(), a.scrollWidth <= a.clientWidth + 1, parseFloat(getComputedStyle(a).fontSize), a.getAttribute('href')])")
        print('A tabs:', tabs)
        ok([t[0] for t in tabs] == ['Events', 'Groups', 'Vote', 'Officials', 'Learn'], 'five tabs')
        ok(all(t[1] and t[2] >= 14 for t in tabs), 'tab labels fit at 14px or more')
        band = await pg.evaluate("[document.querySelector('.band').className, Math.round(document.querySelector('.band').getBoundingClientRect().height), !!document.querySelector('.hubname')]")
        print('A events header:', band)
        ok('slim' not in band[0] and band[2], 'full header on Events')
        print('A view switch:', await pg.locator('.seg a').all_inner_texts(), await pg.locator('.seg a[aria-current]').inner_text())
        ok(await pg.locator('.helpbox button[data-act="report"]').count() == 3, 'suggest and report buttons on Events')
        await shot(pg, 'a1-events')
        await pg.locator('.seg a', has_text='Calendar').click(); await pg.wait_for_timeout(300)
        cur = await pg.locator('.tabs a[aria-current]').inner_text()
        href = await pg.locator('.tabs a', has_text='Events').get_attribute('href')
        print('A calendar:', pg.url.split('#')[1], '| tab:', cur, '| Events tab href:', href)
        ok(cur.strip() == 'Events' and href == '#calendar', 'calendar keeps Events highlighted and remembered')
        outs = await pg.locator('.cell.out .n').all()
        ratios = [await o.evaluate(CONTRAST) for o in outs[:3]]
        print('A off-month contrast:', ratios)
        ok(outs and min(ratios) >= 4.5, 'off-month day numbers meet 4.5:1')
        await shot(pg, 'a2-calendar')
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(300)
        band = await pg.evaluate("[document.querySelector('.band').className, Math.round(document.querySelector('.band').getBoundingClientRect().height), getComputedStyle(document.querySelector('.bandin')).display]")
        print('A vote header:', band)
        ok('slim' in band[0] and band[1] < 90 and band[2] == 'none', 'slim header off Events')
        poll = await pg.locator('.pollw').inner_text()
        print('A poll card:', poll.replace('\n', ' | ')[:160], '|', await pg.locator('.pollw a').get_attribute('href'))
        ok('poll' in poll.lower() and 'PollOfficialSignUp' in await pg.locator('.pollw a').get_attribute('href'), 'poll-worker card')
        print('A checked line:', await pg.locator('main .checked').first.inner_text())
        ok('December 23, 2026' in await pg.locator('main .checked').first.inner_text(), 'data last checked on Vote')
        await pg.locator('details summary', has_text='Bring a photo ID').click()
        h = await pg.locator('details[open] .srcl').first.evaluate('e => Math.round(e.getBoundingClientRect().height)')
        print('A rule source link height:', h)
        ok(h >= 44, 'rule source link is a full tap target')
        await pg.fill('#addr', '90210'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(200)
        print('A out-of-area zip:', await pg.locator('.mybox [role=status]').inner_text())
        await pg.fill('#addr', '37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(300)
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(300)
        city = await pg.locator('.layer.lv-city').inner_text()
        print('A Learn city layer after zip:', city.replace('\n', ' | '))
        ok('outside' not in city and 'street address' in city, 'zip lookup no longer says you live outside the city')
        jl = await pg.locator('.jump .jl').all_inner_texts()
        print('A jump menu:', jl)
        ok(len(jl) >= 3, 'jump menu')
        await pg.locator('.jump .jl').nth(2).click(); await pg.wait_for_timeout(900)
        top = await pg.evaluate("Math.round(document.getElementById(document.querySelectorAll('.jump .jl')[2].dataset.id).getBoundingClientRect().top)")
        print('A jump target top:', top)
        ok(0 <= top < 140, 'jump scrolls to the section')
        srcs = await pg.evaluate("[document.querySelectorAll('.lb h3').length, [...document.querySelectorAll('.lb h3')].filter(h => h.textContent === 'Sources').length, document.querySelectorAll('main p.src').length, document.querySelectorAll('.lb .srcl').length]")
        print('A Learn sources (blocks, Sources sections, old lines, links):', srcs)
        ok(srcs[1] == 1 and srcs[2] == 0 and srcs[3] >= 2, 'sources gathered at the bottom')
        await shot(pg, 'a3-learn')
        # Quiz.
        await pg.locator('.lvchips .chip', has_text='Quiz').click(); await pg.wait_for_timeout(200)
        print('A quiz start:', (await pg.locator('.quiz').inner_text()).replace('\n', ' | ')[:200])
        await pg.locator('.qopt', has_text='Voters across the city').click(); await pg.wait_for_timeout(200)
        why = await pg.locator('.qwhy').inner_text()
        print('A quiz answer:', why.replace('\n', ' | ')[:200], '| score:', await pg.locator('.qtop .kick').nth(1).inner_text())
        ok(why.startswith('Right.') and 'Tim Kelly' in why, 'quiz right answer with live name')
        ok(await pg.locator('.qopt[aria-disabled="true"]').count() == 4, 'options lock after answering')
        await shot(pg, 'a4-quiz')
        for _ in range(20):
            if await pg.locator('[data-act="qzagain"]').count(): break
            if await pg.locator('.qwhy').count() == 0: await pg.locator('.qopt').first.click(); await pg.wait_for_timeout(80)
            await pg.locator('[data-act="qznext"]').click(); await pg.wait_for_timeout(80)
        done = await pg.locator('.quiz').inner_text()
        print('A quiz end:', done.replace('\n', ' | ')[:120])
        ok('of 13 right' in done, 'quiz reaches a score')
        await pg.locator('[data-act="qzagain"]').click(); await pg.wait_for_timeout(150)
        print('A quiz again:', await pg.locator('.qtop .kick').first.inner_text())
        # Address lookup, then candidates and folded Officials.
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(200)
        await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(700)
        await pg.locator('.nextel').click(); await pg.wait_for_timeout(300)
        card = await pg.locator('.card').inner_text()
        races = await pg.locator('.card .crace .ttl').all_inner_texts()
        print('A who is running:', races, '| names:', await pg.locator('.card .cand b').all_inner_texts())
        ok(races and races[0].startswith('School Board, District 4') and 'On your ballot' in races[0] and len(races) == 2, 'candidates grouped, your race first')
        ok('Dogcatcher' not in card, 'unknown office skipped')
        await shot(pg, 'a5-election')
        await pg.keyboard.press('Escape')
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(200)
        await pg.locator('.chips .chip', has_text='Everyone').click(); await pg.wait_for_timeout(200)
        folds = await pg.evaluate("[...document.querySelectorAll('details.olv')].map(d => [d.querySelector('summary').textContent.trim(), d.open])")
        print('A folded levels:', folds, '| page height:', await pg.evaluate('document.documentElement.scrollHeight'))
        ok(len(folds) == 5 and not any(f[1] for f in folds), 'Everyone list starts folded')
        await shot(pg, 'a6-officials-folded')
        await pg.locator('details.olv summary', has_text='City of Chattanooga').click(); await pg.wait_for_timeout(150)
        await pg.evaluate('render()') if False else None
        await pg.locator('.chips .chip', has_text='Everyone').click(); await pg.wait_for_timeout(150)
        print('A city still open after refresh:', await pg.locator('details.olv[data-lv="city"]').evaluate('d => d.open'))
        ok(await pg.locator('details.olv[data-lv="city"]').evaluate('d => d.open'), 'open level survives a re-render')
        await pg.fill('#oq', 'Henderson'); await pg.wait_for_timeout(150)
        print('A search result:', await pg.locator('#olist .ocard b').all_inner_texts(), '| folds:', await pg.locator('#olist details.olv').count())
        await pg.locator('.ocard', has_text='Chip Henderson').click(); await pg.wait_for_timeout(200)
        sheet = await pg.locator('.card').inner_text()
        drafts = await pg.locator('.card details.draft summary').all_inner_texts()
        await pg.locator('.card details.draft summary').first.click(); await pg.wait_for_timeout(100)
        body = await pg.locator('#dr-0').input_value()
        await pg.fill('#dr-0', body.replace('[topic]', 'the new bike lanes'))
        await pg.locator('[data-act="mailgo"]').first.click(); await pg.wait_for_timeout(150)
        mail = urllib.parse.unquote(await pg.evaluate('window.__opened || ""'))
        print('A Henderson since:', 'April 2013' in sheet, '| drafts:', drafts, '| mail:', mail[:150].replace('\n', ' / '))
        ok('April 2013' in sheet and len(drafts) == 3 and 'Dear Councilmember Henderson' in body and 'I live in Chattanooga, and' in body, 'message drafts')
        ok(mail.startswith('mailto:cchenderson@chattanooga.gov?subject=A question from a constituent') and 'the new bike lanes' in mail, 'edited draft goes to the mail link')
        await shot(pg, 'a7-official')
        await pg.keyboard.press('Escape')
        await pg.fill('#oq', 'Hagerty'); await pg.wait_for_timeout(150)
        await pg.locator('.ocard', has_text='Bill Hagerty').click(); await pg.wait_for_timeout(200)
        if not await pg.locator('[data-act="mailgo"]').count():
            await pg.locator('.card details.draft summary').first.click(); await pg.wait_for_timeout(100)
            await pg.locator('[data-act="msgcopy"]').first.click(); await pg.wait_for_timeout(200)
            clip = await pg.evaluate('navigator.clipboard.readText()')
            print('A copied starter:', clip.replace('\n', ' / ')[:120])
            ok('Dear Senator Hagerty' in clip and 'I live in Chattanooga, Tennessee' in clip, 'message starter copy for officials without email')
        else:
            print('A Hagerty has an email; mailto starters:', await pg.locator('.card a[href^="mailto:"]').count())
        await pg.locator('.card [data-act="report"]').click(); await pg.wait_for_timeout(200)
        print('A report sheet:', (await pg.locator('.card').inner_text()).replace('\n', ' | ')[:230])
        ok(await pg.locator('[data-act="rsend"]').count() == 1 and await pg.locator('[data-act="rcopy"]').count() == 1, 'report inbox: send and copy')
        await pg.locator('[data-act="rcopy"]').click(); await pg.wait_for_timeout(200)
        print('A empty report toast:', await pg.locator('#toast').inner_text())
        await pg.fill('#rp-text', 'The office phone changed.')
        await pg.evaluate('window.__opened = ""')
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(200)
        mail = urllib.parse.unquote(await pg.evaluate('window.__opened || ""'))
        print('A report email:', mail.replace('\n', ' / ')[:160], '| sheet still open:', await pg.locator('#sheet').is_visible(), '| toast:', await pg.locator('#toast').inner_text())
        ok(mail.startswith('mailto:grantqwerty@gmail.com?subject=Correction: Bill Hagerty') and 'office phone changed' in mail, 'report goes to the inbox')
        await pg.locator('[data-act="rcopy"]').click(); await pg.wait_for_timeout(200)
        clip = await pg.evaluate('navigator.clipboard.readText()')
        print('A copied report:', clip.replace('\n', ' / '))
        ok(clip.startswith('Official: Bill Hagerty, U.S. Senate, Class 2') and 'office phone changed' in clip, 'report copy')
        await shot(pg, 'a8-report')
        await pg.keyboard.press('Escape')
        # Groups and meeting links.
        await pg.goto(BASE + '#groups'); await pg.wait_for_timeout(200)
        yr = await pg.locator('.gcard', has_text='Young Republicans').inner_text()
        print('A YR card:', yr.replace('\n', ' | '))
        ok('Facebook' in yr, 'group without a schedule says what to expect')
        await pg.goto(BASE + '#group-schoolboard'); await pg.wait_for_timeout(200)
        sb = await pg.locator('main').inner_text()
        print('A school board page:', 'Third' in sb or '3rd Thursday' in sb, '| confirm pill:', await pg.locator('main .pill.rep').count(), '| agenda:', await pg.locator('main .series a', has_text='Agenda').get_attribute('href'))
        await pg.goto(BASE + '#group-elections'); await pg.wait_for_timeout(200)
        print('A Election Commission page links:', await pg.locator('main a', has_text='Meeting dates and agendas').get_attribute('href'), '| suggest:', await pg.locator('main .suggest').count())
        await shot(pg, 'a9-group', True)
        await pg.goto(BASE + '#group-council'); await pg.wait_for_timeout(200)
        await pg.locator('.dchip').first.click(); await pg.wait_for_timeout(200)
        links = await pg.locator('.card .btns a', has_text='Agenda').get_attribute('href'), await pg.locator('.card .btns a', has_text='Watch live').get_attribute('href')
        h = await pg.locator('.card .srcl').first.evaluate('e => Math.round(e.getBoundingClientRect().height)')
        print('A council sheet links:', links, '| source link height:', h)
        ok('council-agendas' in links[0] and 'youtube.com' in links[1] and h >= 44, 'agenda and livestream links on meetings')
        await ctx.close()

        # B. Sheet with a report form and a newer "data last checked".
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'B')
        await pg.add_init_script("window.open = u => { window.__opened = u; return {}; };")
        await mocks(pg, ALT)
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(1200)
        print('B checked line:', await pg.locator('main .checked').inner_text())
        ok('January 5, 2027' in await pg.locator('main .checked').inner_text(), 'data last checked from the sheet')
        await pg.fill('#oq', 'Henderson'); await pg.wait_for_timeout(150)
        await pg.locator('.ocard', has_text='Chip Henderson').click(); await pg.wait_for_timeout(200)
        await pg.locator('.card [data-act="report"]').click(); await pg.wait_for_timeout(200)
        await pg.fill('#rp-text', 'Phone is (423) 555-0100 now.'); await pg.fill('#rp-from', 'a reader')
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(200)
        opened = urllib.parse.unquote(await pg.evaluate('window.__opened || ""'))
        print('B form opened:', opened)
        ok('entry.111=Official: Chip Henderson, City Council, District 1' in opened and 'entry.222=Phone is (423) 555-0100 now.' in opened and 'From: a reader' in opened, 'report form link filled in')
        print('B toast:', await pg.locator('#toast').inner_text(), '| sheet closed:', await pg.locator('#sheet').is_hidden())
        org = await pg.goto(BASE + '#start'); await pg.wait_for_timeout(300)
        issues = await pg.locator('.issues').inner_text() if await pg.locator('.issues').count() else ''
        print('B organizer issues:', issues.replace('\n', ' | '))
        ok('Dogcatcher' in issues, 'unknown candidate office reported to organizers')
        await ctx.close()

        # E. A browser that blocks the clipboard: the older copy command, then a box to copy by hand.
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'E')
        await pg.add_init_script("Object.defineProperty(Navigator.prototype, 'clipboard', {get: () => undefined});")
        await mocks(pg, FIX)
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(900)
        await pg.locator('.ev').first.click(); await pg.wait_for_timeout(200)
        await pg.locator('[data-act="copy"]').click(); await pg.wait_for_timeout(200)
        print('E copy without the clipboard API:', await pg.locator('#toast').inner_text())
        ok((await pg.locator('#toast').inner_text()).startswith('Copied'), 'older copy command works')
        await pg.evaluate("document.execCommand = () => false")
        await pg.locator('[data-act="copy"]').click(); await pg.wait_for_timeout(200)
        box = await pg.locator('#cp-text').input_value() if await pg.locator('#cp-text').count() else ''
        print('E copy box:', await pg.locator('#sh-t').inner_text(), '|', box[:60].replace('\n', ' / '))
        ok('Weekly lunch meeting' in box or 'City Council meeting' in box, 'copy-by-hand box when copying is blocked')
        await ctx.close()

        # F. Reading the sheet directly is refused, so the app takes the script route to the same data.
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'F')
        hits = {'direct': 0, 'script': 0}
        async def gviz(r):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
            tqx = q.get('tqx', [''])[0]
            if 'responseHandler' not in tqx:
                hits['direct'] += 1; return await r.abort()
            hits['script'] += 1
            cb = tqx.split('responseHandler:')[1].split(';')[0]
            tab = q.get('sheet', ['Groups'])[0].lower()
            path = os.path.join(FIX, tab + '.csv')
            rows = list(csv.reader(open(path if os.path.exists(path) else os.path.join(FIX, 'groups.csv'), encoding='utf-8')))
            table = {'cols': [{'id': chr(65 + i), 'label': h, 'type': 'string'} for i, h in enumerate(rows[0])], 'rows': [{'c': [{'v': v, 'f': v} if v else None for v in row]} for row in rows[1:]]}
            await r.fulfill(status=200, content_type='application/javascript', body=cb + '(' + json.dumps({'version': '0.6', 'status': 'ok', 'table': table}) + ');')
        await pg.route('https://docs.google.com/**', gviz)
        await pg.goto(BASE + '#start'); await pg.wait_for_timeout(1500)
        st = await pg.locator('.status').inner_text()
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(300)
        await pg.locator('.nextel').click(); await pg.wait_for_timeout(300)
        names = await pg.locator('.card .cand b').all_inner_texts()
        print('F script route:', hits, '|', st, '| candidates from the sheet:', names)
        ok('updated just now' in st and hits['script'] >= 9 and 'Test Candidate A' in names, 'sheet loads by the script route when direct reading is refused')
        await ctx.close()

        # G. Address lookup when a map service doesn't answer.
        NO_MCD = json.loads(json.dumps(CENSUS)); NO_MCD['result']['addressMatches'][0]['geographies'].pop('County Subdivisions')
        async def lookup_case(tag, city=True, county=True, mcd=True):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
            pg = await ctx.new_page(); watch(pg, 'G' + tag)
            await mocks(pg, FIX)
            if not city: await pg.route('https://pwgis.chattanooga.gov/**', lambda r: r.abort())
            if not county: await pg.route('https://mapsdev.hamiltontn.gov/**', lambda r: r.abort())
            if not mcd:
                async def census2(r):
                    q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
                    await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(NO_MCD) + ')')
                await pg.route('https://geocoding.geo.census.gov/**', census2)
            await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(300)
            await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(1000)
            dist = (await pg.locator('.mybox .myd').inner_text()).replace('\n', ' | ') if await pg.locator('.mybox .myd').count() else ''
            msg = await pg.locator('.mybox [role=status]').inner_text() if await pg.locator('.mybox [role=status]').count() else ''
            pick = await pg.locator('#pickf').count()
            comm = await pg.locator('#my-comm').input_value() if pick else ''
            print(f'G{tag}:', dist, '|', msg, '| pick form:', pick, comm)
            await ctx.close()
            return dist, msg, pick, comm
        d, m, pk, c = await lookup_case('1 county map down', county=False)
        ok('Council District 7' in d and 'school board | District 4' in d and m.startswith('Found your districts') and not pk, 'commission district from the address match, council from the city map')
        d, m, pk, c = await lookup_case('2 city map down', city=False)
        ok('Council District 7' in d and m.startswith('Found your districts'), 'council district falls back to the county map')
        d, m, pk, c = await lookup_case('3 both maps down', city=False, county=False)
        ok('District 4' in d and 'Council District' not in d and 'City Council district' in m and pk and c == '4', 'only the council district is left to pick')
        d, m, pk, c = await lookup_case('4 no county subdivisions', county=False, mcd=False)
        ok('county map' in m and pk, 'without the county subdivision or county map, local districts are picked by hand')

        # H. Messages that sign themselves, and report and suggest buttons on every tab.
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'H')
        await pg.add_init_script("window.__hubOpen = u => { window.__opened = u; };")
        await mocks(pg, FIX)
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(300)
        await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(900)
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(200)
        await pg.fill('#oq', 'Dotley'); await pg.wait_for_timeout(150)
        await pg.locator('.ocard', has_text='Raquetta Dotley').click(); await pg.wait_for_timeout(200)
        first = await pg.locator('#dr-0').input_value()
        street = await pg.locator('#me-street').input_value()
        await pg.fill('#me-name', 'Pat Example'); await pg.wait_for_timeout(100)
        named = await pg.locator('#dr-0').input_value()
        await pg.locator('.card details.draft summary').nth(1).click(); await pg.wait_for_timeout(100)
        await pg.fill('#dr-1', 'My own words.'); await pg.fill('#me-name', 'Pat Q. Example'); await pg.wait_for_timeout(100)
        kept, renamed = await pg.locator('#dr-1').input_value(), await pg.locator('#dr-0').input_value()
        print('H draft:', first.replace('\n', ' / ')[:200], '| street box:', street)
        ok('Dear Councilmember Dotley' in first and 'I live in District 7, which you represent, and' in first and '[Your name]' in first and first.rstrip().endswith('1000 Lindsay St, Chattanooga, TN 37402'), 'draft knows your district and address')
        ok('Pat Example' in named and kept == 'My own words.' and 'Pat Q. Example' in renamed, 'name fills in, edited drafts left alone')
        await pg.keyboard.press('Escape')
        pg2 = await ctx.new_page(); watch(pg2, 'H2')
        await mocks(pg2, FIX)
        await pg2.goto(BASE + '#officials'); await pg2.wait_for_timeout(300)
        await pg2.fill('#oq', 'Dotley'); await pg2.wait_for_timeout(150)
        await pg2.locator('.ocard', has_text='Raquetta Dotley').click(); await pg2.wait_for_timeout(200)
        again = await pg2.locator('#dr-0').input_value()
        print('H new tab:', await pg2.locator('#me-name').input_value(), '|', await pg2.locator('#me-street').input_value())
        ok('Pat Q. Example' in again and again.rstrip().endswith('1000 Lindsay St, Chattanooga, TN 37402'), 'name saved, address tidied from the lookup')
        await pg2.close()
        counts = []
        for t in ['upcoming', 'calendar', 'groups', 'start', 'vote', 'officials', 'learn']:
            await pg.goto(BASE + '#' + t); await pg.wait_for_timeout(150)
            counts.append((t, await pg.locator('main .helpbox').count(), await pg.locator('main .helpbox button').count()))
        print('H report boxes:', counts)
        ok(all(n == 1 for _, n, _ in counts) and dict((t, k) for t, _, k in counts)['upcoming'] == 3 and dict((t, k) for t, _, k in counts)['vote'] == 2, 'report and suggest box on every tab')
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(150)
        await pg.locator('.helpbox button', has_text='Report a problem').click(); await pg.wait_for_timeout(200)
        head = (await pg.locator('.card .shead').inner_text()).replace('\n', ' | ')
        frm = await pg.locator('#rp-from').input_value()
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(150)
        t1 = await pg.locator('#toast').inner_text()
        await pg.fill('#rp-text', 'A phone number is out of date.')
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(150)
        m1 = urllib.parse.unquote(await pg.evaluate('window.__opened || ""'))
        await shot(pg, 'h1-report-problem')
        await pg.keyboard.press('Escape')
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(150)
        await pg.locator('.helpbox button', has_text='Suggest a change').click(); await pg.wait_for_timeout(200)
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(150)
        t2 = await pg.locator('#toast').inner_text()
        await pg.fill('#rp-text', 'Add a page on how a bill becomes law.')
        await pg.locator('[data-act="rsend"]').click(); await pg.wait_for_timeout(150)
        m2 = urllib.parse.unquote(await pg.evaluate('window.__opened || ""'))
        print('H problem sheet:', head, '| from:', frm, '| toasts:', t1, '/', t2, '| mails:', m1[:80], '/', m2[:80])
        ok(' '.join(head.replace('|', ' ').split()).startswith('Report a problem Officials tab') and frm == 'Pat Q. Example' and 'wrong' in t1 and m1.startswith('mailto:grantqwerty@gmail.com?subject=Problem: Officials tab') and 'phone number' in m1, 'report a problem from any tab')
        ok('suggestion' in t2 and m2.startswith('mailto:grantqwerty@gmail.com?subject=Suggestion: Learn tab'), 'suggest a change from any tab')
        await pg.keyboard.press('Escape')
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(150)
        await shot(pg, 'h2-help-box', True)
        await ctx.close()

        # C. Small phone: tabs and the folded list.
        ctx = await b.new_context(viewport={'width': 360, 'height': 740}, device_scale_factor=2, timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'C')
        await mocks(pg, FIX)
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(900)
        tabs = await pg.evaluate("[...document.querySelectorAll('.tabs a')].map(a => [a.textContent.trim(), a.scrollWidth <= a.clientWidth + 1, parseFloat(getComputedStyle(a).fontSize)])")
        print('C tabs at 360:', tabs)
        ok(all(t[1] for t in tabs), 'tabs fit at 360px')
        await shot(pg, 'c1-officials-360')
        await ctx.close()

        # D. Desktop, dark.
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme='dark', timezone_id='America/New_York', service_workers='block')
        pg = await ctx.new_page(); watch(pg, 'D')
        await mocks(pg, FIX)
        await pg.goto(BASE + '#calendar'); await pg.wait_for_timeout(900)
        outs = await pg.locator('.cell.out .n').all()
        ratios = [await o.evaluate(CONTRAST) for o in outs[:3]]
        print('D dark off-month contrast:', ratios)
        ok(outs and min(ratios) >= 4.5, 'off-month contrast in dark mode')
        await shot(pg, 'd1-calendar-dark')
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(300)
        await pg.locator('.lvchips .chip', has_text='Quiz').click(); await pg.wait_for_timeout(150)
        await pg.locator('.qopt', has_text='The City Council').click(); await pg.wait_for_timeout(150)
        print('D wrong answer:', (await pg.locator('.qwhy').inner_text())[:60])
        await shot(pg, 'd2-quiz-dark')
        await ctx.close()
        await b.close()
    print('FAILS:', fails or 'none')
    print('ERRORS:', errors or 'none')

asyncio.run(main())
