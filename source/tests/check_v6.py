"""Checks this version: Home, profile, setup, one search, holiday weeks, the Back gesture, vacant seats, Who's who under Learn,
the 5-button event popup, the shorter Vote and Events tabs, hidden organizer tools, the time zone label and the civic passport."""
import asyncio, csv, functools, http.server, json, os, shutil, sys, tempfile, threading, urllib.parse
from playwright.async_api import async_playwright

ROOT, FIX, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
SERVE = os.path.join(tempfile.mkdtemp(), 'app')
shutil.copytree(ROOT, SERVE)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8796), functools.partial(Quiet, directory=SERVE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://localhost:8796/'
CENSUS = {"result": {"addressMatches": [{"matchedAddress": "1000 LINDSAY ST, CHATTANOOGA, TN, 37402", "coordinates": {"x": -85.3062, "y": 35.0434},
          "addressComponents": {"state": "TN"}, "geographies": {"Counties": [{"BASENAME": "Hamilton"}], "Incorporated Places": [{"BASENAME": "Chattanooga"}],
          "120th Congressional Districts": [{"BASENAME": "3"}], "2026 State Legislative Districts - Upper": [{"BASENAME": "10"}],
          "2026 State Legislative Districts - Lower": [{"BASENAME": "28"}], "County Subdivisions": [{"BASENAME": "4", "NAME": "District 4"}]}}]}}
CITY = {"features": [{"attributes": {"CITYDST": "8"}}]}
FAILS, ERRORS = [], []


def ok(cond, label):
    print(('ok   ' if cond else 'FAIL ') + label)
    if not cond: FAILS.append(label)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])

        async def page(when='2026-12-24T21:20:00Z', tz='America/New_York', tag='x', setup_done=True, init=''):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id=tz, service_workers='block', accept_downloads=True)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: ERRORS.append(f'{tag} pageerror: {e}'))
            pg.on('console', lambda m: ERRORS.append(f'{tag} console: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text else None)
            await pg.add_init_script("window.__hubOpen = u => { window.__opened = u; };" + ("try { if (!localStorage.getItem('hub.setup')) localStorage.setItem('hub.setup', '1'); } catch (e) {}" if setup_done else '') + init)
            await pg.clock.install(time=when)
            async def sheet(r):
                tab = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query).get('sheet', ['Groups'])[0].lower()
                path = os.path.join(FIX, tab + '.csv')
                if not os.path.exists(path): await r.fulfill(status=404, body='x'); return
                await r.fulfill(status=200, content_type='text/csv', body=open(path, encoding='utf-8').read())
            async def jsonp(r, data):
                q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
                await r.fulfill(status=200, content_type='application/javascript', body=q['callback'][0] + '(' + json.dumps(data) + ')')
            await pg.route('https://docs.google.com/**', sheet)
            await pg.route('https://geocoding.geo.census.gov/**', lambda r: jsonp(r, CENSUS))
            await pg.route('https://pwgis.chattanooga.gov/**', lambda r: jsonp(r, CITY))
            await pg.route('https://mapsdev.hamiltontn.gov/**', lambda r: r.abort())
            await pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=''))
            return ctx, pg

        async def lookup(pg):
            await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(300)
            await pg.fill('#addr', '1000 Lindsay St, Chattanooga, TN 37402'); await pg.click('#lookf button[type=submit]'); await pg.wait_for_timeout(900)

        # A. Home, the header, holiday weeks and one search.
        ctx, pg = await page(tag='A')
        await pg.goto(BASE + '#home'); await pg.wait_for_timeout(1200)
        tabs = await pg.locator('.tabs a').all_inner_texts()
        hero = (await pg.locator('#hero').inner_text()).replace('\n', ' | ')
        print('A tabs:', tabs, '| hero:', hero[:160])
        ok([t.strip() for t in tabs] == ['Home', 'Events', 'Groups', 'Vote', 'Learn'], 'tabs are Home, Events, Groups, Vote, Learn')
        ok('Good first event' in hero and 'Dec 29' not in hero, 'the top card skips the Dec 29 holiday-week meeting')
        secs = await pg.locator('main .sec h3').all_inner_texts()
        print('A home sections:', secs)
        ok(all(x in secs for x in ['This week', 'Next election', 'Your groups', 'Shortcuts']), 'Home has this week, next election, your groups and shortcuts')
        ok(await pg.locator('.avatar').count() == 1, 'profile button in the header')
        for q, want in [('YR', 'Young Republicans'), ('gop', 'Republican Party'), ('pachyderms', 'Pachyderm'), ('mayor', 'Mayor'), ('council meeting', 'City Council meeting')]:
            await pg.fill('#hq', q); await pg.wait_for_timeout(150)
            res = await pg.locator('#hres').inner_text()
            ok(want in res and await pg.locator('#hbody').is_hidden(), f'search "{q}" finds {want}')
        words = [r for r in await pg.evaluate("[...document.querySelectorAll('#hres h3')].map(h => h.textContent)")]
        await pg.fill('#hq', ''); await pg.wait_for_timeout(150)
        ok(await pg.locator('#hbody').is_visible(), 'clearing the search brings Home back')
        await pg.screenshot(path=OUT + '/a-home.png', full_page=True)
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(300)
        heads = await pg.locator('main h2.sec2').all_inner_texts()
        hol = await pg.locator('main .ev .pill.hol').count()
        reg = await pg.locator('main .ev.reg').count()
        rows = await pg.locator('main button.ev').count()
        tags = await pg.locator('main .ev .pill.first, main .ev .pill.rep').count()
        h = await pg.evaluate('document.documentElement.scrollHeight')
        print('A events:', heads, '| holiday pills:', hol, '| regular rows:', reg, '| dated rows:', rows, '| repeated tags:', tags, '| height:', h)
        ok(heads[:1] == ['Next 2 weeks'] and 'Regular meetings' in heads, 'Events: next 2 weeks, then regular meetings')
        ok(hol >= 2 and tags == 0, 'holiday-week meetings say check first; no repeated tags on rows')
        ok(h < 5600, 'Events is shorter than before')
        await pg.goto(BASE + '#groups'); await pg.wait_for_timeout(300)
        gh = await pg.evaluate("Math.max(...[...document.querySelectorAll('.gcard')].map(c => c.getBoundingClientRect().height))")
        stars = await pg.locator('.gcard .star').count()
        for q in ['GOP', 'YR', 'pachyderms']:
            await pg.fill('#gq', q); await pg.wait_for_timeout(120)
            ok(await pg.locator('.gcard').count() >= 1, f'Groups search "{q}" finds a group')
        print('A tallest group card:', gh, '| stars:', stars)
        ok(gh < 200 and stars == 10, 'compact group cards with a follow star')
        await ctx.close()

        # B. The Back gesture closes popups and stays on the page.
        ctx, pg = await page(tag='B')
        await pg.goto(BASE + '#groups'); await pg.wait_for_timeout(1000)
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(300)
        await pg.locator('main button.ev').first.click(); await pg.wait_for_timeout(200)
        await pg.go_back(); await pg.wait_for_timeout(300)
        ok(await pg.locator('#sheet').is_hidden() and pg.url.endswith('#upcoming'), 'Back closes an event and stays on Events')
        await pg.locator('main button.ev').first.click(); await pg.wait_for_timeout(200)
        await pg.locator('.card [data-act="addcal"]').click(); await pg.wait_for_timeout(200)
        sz = await pg.evaluate("[...document.querySelectorAll('.card .btn')].map(b => Math.round(b.getBoundingClientRect().height))")
        opts = await pg.locator('.card .btns.col .btn').all_inner_texts()
        print('A add to calendar:', opts, sz)
        ok(len(opts) == 4 and min(sz) >= 44, 'Add to calendar: this one, every time, Google, Outlook, all big buttons')
        await pg.go_back(); await pg.wait_for_timeout(300)
        ok(await pg.locator('#sheet').is_hidden() and pg.url.endswith('#upcoming'), 'Back from Add to calendar closes it and stays on Events')
        await pg.locator('main button.ev').first.click(); await pg.wait_for_timeout(200)
        n5 = await pg.locator('.card .acts5 .btn').all_inner_texts()
        await pg.locator('.card [data-act="omore"]').click(); await pg.wait_for_timeout(150)
        more = await pg.locator('.card .omore .btn').all_inner_texts()
        print('A popup buttons:', n5, '| more:', more)
        ok(len(n5) == 5 and any('About this group' in m for m in more) and any('Report a mistake' in m for m in more), 'event popup has 5 buttons, the rest under More')
        await pg.locator('.card .omore a', has_text='About this group').click(); await pg.wait_for_timeout(300)
        at = pg.url
        await pg.go_back(); await pg.wait_for_timeout(300)
        print('A about link:', at, '-> back:', pg.url)
        ok('#group-' in at and pg.url.endswith('#upcoming') and await pg.locator('#sheet').is_hidden(), 'Back from the group page returns to Events with the popup closed')
        await ctx.close()
        ctx, pg = await page(tag='B2')
        await pg.goto(BASE + '#e-20261229-council-weekly'); await pg.wait_for_timeout(1200)
        if await pg.locator('#sheet').is_hidden():
            await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(300)
            k = await pg.locator('main button.ev').first.get_attribute('data-key'); e = await pg.locator('main button.ev').first.get_attribute('data-ev')
            await pg.goto('about:blank'); await pg.goto(BASE + '#e-' + k.replace('-', '') + '-' + e); await pg.wait_for_timeout(1200)
        opened = await pg.locator('#sheet').is_visible()
        await pg.go_back(); await pg.wait_for_timeout(300)
        print('B deep link: opened', opened, '-> back:', pg.url[-12:], await pg.locator('#sheet').is_hidden())
        ok(opened and pg.url.endswith('#upcoming') and await pg.locator('#sheet').is_hidden(), 'a shared event link opens the event, and Back lands on Events instead of leaving')
        await ctx.close()

        # B3. Back swipes aren't blocked on popups, and a popup closes when swiped down.
        ctx, pg = await page(tag='B3')
        await pg.goto(BASE + '#groups'); await pg.wait_for_timeout(1000)
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(300)
        await pg.locator('main button.ev').first.click(); await pg.wait_for_timeout(200)
        ob = await pg.evaluate("[getComputedStyle(document.querySelector('#sheet .card')).overscrollBehaviorX, getComputedStyle(document.querySelector('#sheet .card')).overscrollBehaviorY]")
        print('B3 popup overscroll x/y:', ob)
        ok(ob == ['auto', 'contain'], 'popups no longer hold onto sideways (back) swipes')
        swipe = '''(dy) => { const c = document.querySelector('#sheet .card'), r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 40;
          const mk = yy => new Touch({identifier: 1, target: c, clientX: x, clientY: yy});
          c.dispatchEvent(new TouchEvent('touchstart', {touches: [mk(y)], changedTouches: [mk(y)], bubbles: true}));
          for (let i = 1; i <= 6; i++) c.dispatchEvent(new TouchEvent('touchmove', {touches: [mk(y + dy * i / 6)], changedTouches: [mk(y + dy * i / 6)], bubbles: true}));
          c.dispatchEvent(new TouchEvent('touchend', {touches: [], changedTouches: [mk(y + dy)], bubbles: true})); }'''
        await pg.evaluate(swipe, 60); await pg.wait_for_timeout(400)
        ok(await pg.locator('#sheet').is_visible(), 'a short drag leaves the popup open')
        await pg.evaluate(swipe, 220); await pg.wait_for_timeout(500)
        ok(await pg.locator('#sheet').is_hidden() and pg.url.endswith('#upcoming'), 'swiping a popup down closes it and stays on Events')
        await pg.go_back(); await pg.wait_for_timeout(300)
        ok(pg.url.endswith('#groups'), 'after a swipe-down, Back goes to the page before (no extra step)')
        await ctx.close()

        # C. Who's who under Learn, Vote, organizer tools and the time zone label.
        ctx, pg = await page(tag='C')
        await pg.goto(BASE + '#start'); await pg.wait_for_timeout(1000)
        ok(await pg.locator('.org, .issues').count() == 0, 'no organizer tools on the public Start page')
        await lookup(pg)
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(200)
        await pg.reload(); await pg.wait_for_timeout(1200)
        cards = await pg.locator('main .nextel').count()
        summ = await pg.locator('main details summary', has_text='All elections').count()
        secs = await pg.locator('main .sec h3').all_inner_texts()
        vh = await pg.evaluate('document.documentElement.scrollHeight')
        print('C vote:', cards, 'cards | folded table:', summ, '| sections:', secs[:5], '| height:', vh)
        ok(cards == 2 and summ == 1 and 'Your districts' in secs and 'Your seats up next' in secs and await pg.locator('#addr').count() == 0, 'Vote: next 2 elections, one-line districts, your seats up next, table folded')
        ok(vh < 5200, 'Vote is shorter than before')
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(200)
        await pg.locator('a.newhere.who').click(); await pg.wait_for_timeout(300)
        cur = await pg.locator('.tabs a[aria-current]').inner_text()
        h2 = await pg.locator('main h2').first.inner_text()
        yours = await pg.locator('.ocard .pill.going').count()
        print('C who\'s who:', cur.strip(), '|', h2, '| Yours badges in Yours list:', yours)
        ok(cur.strip() == 'Learn' and 'Who' in h2 and yours == 0 and await pg.locator('main a.back', has_text='Learn').count() == 1, 'Who\u2019s who sits under Learn, with no Yours badge in your own list')
        lay = await pg.locator('.layers').count()
        await pg.goto(BASE + '#learn'); await pg.wait_for_timeout(200)
        ok(await pg.locator('.layers .lp').count() == 0, 'Learn no longer repeats your officials by name')
        await ctx.close()
        ctx, pg = await page(tz='America/Chicago', tag='C2')
        await pg.goto(BASE + '#upcoming'); await pg.wait_for_timeout(1000)
        t = await pg.locator('main button.ev .evt').first.inner_text()
        print('C central-time phone:', t)
        ok(t.strip().endswith('EST') or ' EST' in t or 'ET' in t, 'a phone on Central time sees the Eastern zone after times')
        await ctx.close()

        # D. After the January hand-over: an empty Senate seat shows as Vacant.
        ctx, pg = await page('2027-01-20T15:00:00Z', tag='D')
        await pg.goto(BASE + '#officials'); await pg.wait_for_timeout(1200)
        await pg.fill('#oq', 'senate'); await pg.wait_for_timeout(200)
        txt = await pg.locator('#olist').inner_text()
        print('D senate search:', txt.replace('\n', ' | ')[:300])
        ok('Vacant' in txt and 'Class 1' in txt and 'Hagerty' in txt, 'the empty U.S. Senate seat shows as Vacant')
        await pg.goto(BASE + '#home'); await pg.wait_for_timeout(300)
        ch = await pg.locator('main .chgrow').all_inner_texts()
        print('D what changed:', ch[:4])
        ok(any('Vacant' in c for c in ch) and any('Blackburn' in c for c in ch), 'What changed lists the new governor and the empty seat')
        await ctx.close()

        # E. Profile, passport, did-you-go and forgetting everything.
        ctx, pg = await page(tag='E', init="try { localStorage.setItem('hub.plan', JSON.stringify(['pachyderm-weekly@2026-12-21', 'pachydermweekly@2026-12-21'])); } catch (e) {}")
        await pg.goto(BASE + '#home'); await pg.wait_for_timeout(1200)
        went = await pg.locator('main .went').count()
        print('E did you go rows:', went)
        ok(went == 1, 'Home asks "Did you go?" about a meeting you planned to attend')
        await pg.locator('main [data-act="went"]').click(); await pg.wait_for_timeout(200)
        await pg.locator('.avatar').click(); await pg.wait_for_timeout(300)
        got = await pg.locator('.stampb.got').all_inner_texts()
        secs = await pg.locator('main .sec h3').all_inner_texts()
        print('E profile sections:', secs, '| stamps:', got)
        ok(pg.url.endswith('#me') and all(x in secs for x in ['About you', 'Groups you follow', 'Your plan', 'Civic passport', 'This app']), 'profile has you, groups, plan, passport and the app')
        ok(any('party' in g.lower() for g in got) and await pg.locator('main .went').count() == 0, '"I went" stamps the passport and clears the question')
        await pg.locator('.stampb', has_text='Worked the polls').click(); await pg.wait_for_timeout(150)
        await pg.locator('.card [data-act="stampadd"]').click(); await pg.wait_for_timeout(150)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        ok(await pg.locator('.stampb.got').count() == 2, 'a stamp you add yourself shows up')
        await pg.fill('#me-name', 'Pat Example'); await pg.wait_for_timeout(100)
        await pg.goto(BASE + '#home'); await pg.wait_for_timeout(200)
        hi = await pg.locator('.hubname').inner_text(); ini = await pg.locator('.avatar').inner_text()
        print('E greeting:', hi, '| avatar:', ini)
        ok(hi == 'Hi, Pat' and ini.strip() == 'PE', 'Home greets you by name and the header shows your initials')
        await pg.goto(BASE + '#me'); await pg.wait_for_timeout(200)
        await pg.locator('[data-act="orgtools"]').click(); await pg.wait_for_timeout(150)
        ok(await pg.locator('.org').count() == 1, 'organizer tools appear in the profile when asked for')
        await pg.locator('[data-act="forget"]').click(); await pg.wait_for_timeout(100)
        ok('Tap again' in await pg.locator('[data-act="forget"]').inner_text(), 'forgetting asks for a second tap')
        await pg.locator('[data-act="forget"]').click(); await pg.wait_for_timeout(1500)
        left = await pg.evaluate("['hub.me', 'hub.pass', 'hub.orgtools', 'hub.follow'].filter(k => localStorage.getItem(k))")
        print('E after forgetting:', left, pg.url[-6:])
        ok(left == [] and await pg.locator('.hubname').inner_text() != 'Hi, Pat', 'Forget everything clears the phone')
        await ctx.close()

        # F. First-run setup.
        ctx, pg = await page(tag='F', setup_done=False)
        await pg.goto(BASE); await pg.wait_for_timeout(1500)
        st1 = await pg.locator('#sh-t').inner_text() if await pg.locator('#sh-t').count() else ''
        await pg.fill('#su-addr', '1000 Lindsay St, Chattanooga, TN 37402')
        await pg.locator('.card [data-act="setnext"][data-id="look"]').click(); await pg.wait_for_timeout(900)
        st2 = await pg.locator('#sh-t').inner_text()
        await pg.locator('.card .chip', has_text='Meet people my age').click(); await pg.wait_for_timeout(100)
        await pg.locator('.card [data-act="setnext"]').click(); await pg.wait_for_timeout(200)
        st3 = await pg.locator('#sh-t').inner_text()
        await pg.locator('.card .star').first.click(); await pg.wait_for_timeout(150)
        await pg.locator('.card [data-act="setdone"]').click(); await pg.wait_for_timeout(300)
        follows = await pg.evaluate("JSON.parse(localStorage.getItem('hub.follow') || '[]')")
        mine = await pg.evaluate("JSON.parse(localStorage.getItem('hub.my') || 'null')")
        print('F setup steps:', st1, '/', st2, '/', st3, '| follows:', follows, '| districts saved:', bool(mine))
        ok(st1 == 'Where do you live?' and st2 == 'What are you after?' and st3 == 'Groups that fit', 'setup opens on first visit and walks 3 steps')
        ok(len(follows) == 1 and mine and await pg.locator('#sheet').is_hidden() and await pg.locator('main .mini').count() >= 1, 'setup saves your districts and the group you followed, shown on Home')
        await pg.reload(); await pg.wait_for_timeout(1000)
        ok(await pg.locator('#sheet').is_hidden(), 'setup doesn\u2019t open again')
        await ctx.close()
        await b.close()
    sw = open(os.path.join(ROOT, 'sw.js')).read()
    ok("cache: 'reload'" in sw and "cache: 'no-cache'" in sw, 'offline code skips the browser cache so updates arrive on the first restart')
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')

asyncio.run(main())
