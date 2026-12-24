"""Checks the Learn maps, now drawn like the guide's chart: one large map per layer in a frame that zooms, drags and opens
full screen. Covers boxes and labeled arrows (no label over another label, a box or a line; no line through a box; no
crossing lines), party bars, tapping a box (its arrows light up, related boxes get tags), the federal map's three
branch frames, the big picture's pieces, the member lists, zoom buttons, mouse drag, touch pinch and pan, full screen
with Back, and redrawing on resize."""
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
# Geometry of the map on screen. Everything scales together, so on-screen overlaps are the drawing's overlaps.
GEOM = r"""() => {
  const view = document.querySelector('.gview'), box = view.querySelector('.gmap'), R = e => e.getBoundingClientRect();
  const C = R(box), V = R(view), s = C.width / box.offsetWidth;
  const ov = (a, b, m) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
  const boxes = [...box.querySelectorAll('.ggrid > .gnode')].map(e => ({id: e.dataset.n, r: R(e)}));
  const labs = [...box.querySelectorAll('.glabels .wl > span')].map(R);
  const paths = [...box.querySelectorAll('.gwires path.w, .gwires path.c')];
  const edges = paths.map(p => {
    const pts = []; let x = 0, y = 0;
    for (const m of p.getAttribute('d').matchAll(/([MVH])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g)) {
      if (m[1] === 'M') { x = +m[2]; y = +m[3]; } else if (m[1] === 'V') y = +m[2]; else x = +m[2];
      pts.push([C.left + x * s, C.top + y * s]);
    }
    const segs = []; for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
    segs.kind = p.classList.contains('c') ? 'c' : 'w'; segs.ends = [p.dataset.a, p.dataset.b].map(e => (e || '').split('.')[0]);
    return segs;
  });
  const segHits = (sg, r, m) => { const [[x1, y1], [x2, y2]] = sg, lo = Math.min, hi = Math.max;
    if (Math.abs(y1 - y2) < 0.5) return y1 > r.top + m && y1 < r.bottom - m && hi(x1, x2) > r.left + m && lo(x1, x2) < r.right - m;
    return x1 > r.left + m && x1 < r.right - m && hi(y1, y2) > r.top + m && lo(y1, y2) < r.bottom - m; };
  let labLab = 0, labBox = 0, labLine = 0, lineBox = 0, labOut = 0, cross = 0, frameBad = 0;
  for (let i = 0; i < labs.length; i++) for (let j = 0; j < i; j++) if (ov(labs[i], labs[j], 1)) labLab++;
  for (const l of labs) { for (const b of boxes) if (ov(l, b.r, 1)) labBox++; if (l.left < C.left - 1 || l.right > C.right + 1 || l.top < C.top - 1 || l.bottom > C.bottom + 1) labOut++; }
  for (const segs of edges) for (const sg of segs) { for (const l of labs) if (segHits(sg, l, 1)) labLine++; for (const b of boxes) if (!segs.ends.includes(b.id) && segHits(sg, b.r, 3)) lineBox++; }
  /* Lines of the same kind never cross; a dashed check line may pass over a solid one. */
  for (let i = 0; i < edges.length; i++) for (let j = 0; j < i; j++) if (edges[i].kind === edges[j].kind) for (const a of edges[i]) for (const b of edges[j]) {
    const h = Math.abs(a[0][1] - a[1][1]) < .5 ? a : Math.abs(b[0][1] - b[1][1]) < .5 ? b : null, v = h === a ? b : a;
    if (!h || Math.abs(v[0][1] - v[1][1]) < .5) continue;
    const X = v[0][0], Y = h[0][1];
    if (X > Math.min(h[0][0], h[1][0]) + 1 && X < Math.max(h[0][0], h[1][0]) - 1 && Y > Math.min(v[0][1], v[1][1]) + 1 && Y < Math.max(v[0][1], v[1][1]) - 1) cross++;
  }
  for (const fr of box.querySelectorAll('.gframe')) { const F = R(fr), mine = fr.dataset.g;
    for (const b of boxes) { const inF = b.r.left >= F.left && b.r.right <= F.right && b.r.top >= F.top && b.r.bottom <= F.bottom, olap = ov(b.r, F, 1);
      const member = (fr.dataset.parts || '').split(' ').includes(b.id);
      if (member ? !inF : olap) frameBad++; } }
  const fits = C.width <= V.width + 1 && C.height <= V.height + 1;
  return {boxes: boxes.length, arrows: edges.length, checks: edges.filter(e => e.kind === 'c').length, labels: labs.length, labLab, labBox, labLine, lineBox, labOut, cross, frameBad, fits, s: +s.toFixed(3)};
}"""
TAGS = """() => { const t = [...document.querySelectorAll('.gmap .rtag')], r = t.map(e => e.getBoundingClientRect()); let hit = 0, out = 0;
  for (let i = 0; i < r.length; i++) for (let j = 0; j < i; j++) { const a = r[i], b = r[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) hit++; }
  t.forEach((e, i) => { const box = e.closest('.gnode, .gtitle, .gflab').getBoundingClientRect(), a = r[i]; if (a.left < box.left - 1 || a.right > box.right + 1 || a.top < box.top - 1 || a.bottom > box.bottom + 1) out++; });
  return {n: t.length, hit, out}; }"""
XF = "(() => { const m = /translate\\(([-\\d.]+)px, ?([-\\d.]+)px\\) scale\\(([\\d.]+)\\)/.exec(document.querySelector('.gview .gmap').style.transform); return m ? [+m[1], +m[2], +m[3]] : null; })()"
PINCH = """(k) => { const view = document.querySelector('.gview'), r = view.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const mk = (id, x, y) => new Touch({identifier: id, target: view, clientX: x, clientY: y});
  const fire = (type, ts, ch) => view.dispatchEvent(new TouchEvent(type, {touches: ts, targetTouches: ts, changedTouches: ch || ts, bubbles: true, cancelable: true}));
  fire('touchstart', [mk(1, cx - 30, cy), mk(2, cx + 30, cy)]);
  for (const f of [0.5, 1]) fire('touchmove', [mk(1, cx - 30 - 30 * (k - 1) * f, cy), mk(2, cx + 30 + 30 * (k - 1) * f, cy)]);
  fire('touchend', [], [mk(1, cx - 30 * k, cy), mk(2, cx + 30 * k, cy)]); }"""
SWIPE = """([dx, dy]) => { const view = document.querySelector('.gview'), r = view.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const mk = (x, y) => new Touch({identifier: 7, target: view, clientX: x, clientY: y});
  const fire = (type, ts, ch) => view.dispatchEvent(new TouchEvent(type, {touches: ts, targetTouches: ts, changedTouches: ch || ts, bubbles: true, cancelable: true}));
  fire('touchstart', [mk(cx, cy)]); for (const f of [0.25, 0.5, 1]) fire('touchmove', [mk(cx + dx * f, cy + dy * f)]); fire('touchend', [], [mk(cx + dx, cy + dy)]); }"""


def ok(cond, label):
    print(('ok   ' if cond else 'FAIL ') + label)
    if not cond: FAILS.append(label)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', service_workers='block', has_touch=True)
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

        want = {'overview': (5, 6, 2), 'city': (6, 9, 2), 'county': (10, 12, 4), 'state': (7, 13, 5), 'federal': (10, 15, 5)}
        for lv, (nn, ne, nc) in want.items():
            await pg.locator(f'.lvchips [data-id="{lv}"]').click(); await pg.wait_for_timeout(350)
            g = await pg.evaluate(GEOM)
            ov = await pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
            print(f'A {lv}:', g, '| sideways scroll', ov)
            ok(g['boxes'] == nn and g['arrows'] == ne and g['checks'] == nc and g['labels'] == ne and not ov, f'{lv} map: {nn} boxes and {ne} labeled lines, {nc} of them checks, no sideways scrolling')
            ok(g['labLab'] == 0 and g['labBox'] == 0 and g['labLine'] == 0 and g['labOut'] == 0, f'{lv} map: every label sits clear of other labels, boxes and lines, inside the drawing')
            ok(g['lineBox'] == 0 and g['cross'] == 0 and g['frameBad'] == 0, f'{lv} map: no line runs through a box, no two lines of a kind cross, and frames hold only their own boxes')
            ok(g['fits'] and await pg.locator('.gbtn[data-z="out"]').is_disabled() and await pg.locator('.gbtn[data-z="fit"]').is_disabled(), f'{lv} map starts with the whole drawing in the frame')
            y0 = await pg.evaluate("document.querySelector('.gbar').getBoundingClientRect().top + scrollY"); y1 = await pg.evaluate("document.querySelector('.gview').getBoundingClientRect().bottom + scrollY")
            await pg.screenshot(path=f'{OUT}/{lv}.png', clip={'x': 0, 'y': y0 - 4, 'width': 390, 'height': y1 - y0 + 8}, full_page=True)

        red = await pg.evaluate("getComputedStyle(document.querySelector('.gnode .pseg.sR')).backgroundColor")
        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        chips = await pg.locator('.gmap .gchip').count()
        ga_chip = await pg.locator('.gchip', has_text='General Assembly').inner_text()
        cong = await pg.locator('.gcomp[data-id="leg"]').inner_text()
        kicks = await pg.evaluate("[...document.querySelectorAll('.gnode[data-n=\"federal\"] .gkick')].map(e => e.textContent)")
        print('B big picture: chips', chips, '| GA chip:', ga_chip.replace('\n', ' | '), '| Congress:', cong.replace('\n', ' | '), '| kickers', kicks)
        ok(chips == 14 and '27 R \u00b7 6 D' in ga_chip and '69 R \u00b7 30 D' in ga_chip, 'the big picture shows each layer\u2019s pieces with their party bars')
        ok(kicks == ['Executive', 'Legislative', 'Judicial'] and await pg.locator('.gcomp[data-id="leg"] .gsubc').count() == 2, 'each layer\u2019s pieces are labeled by branch, and Congress is one piece holding the Senate and the House')
        ok('Senate' in cong and 'Tennessee\u2019s 2' in cong and 'Tennessee\u2019s 9' in cong and '8 R \u00b7 1 D' in cong and 'Your district' in cong, 'the House shows Tennessee\u2019s nine members (8 R, 1 D) as well as your district')
        await pg.locator('.gchip', has_text='General Assembly').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        ph = await pg.locator('.mpanel h4').inner_text()
        ok('State' in cur and ph == 'General Assembly', 'tapping a piece opens its layer\u2019s map with that piece picked')

        await pg.locator('.lvchips [data-id="state"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="ga"]').click(); await pg.wait_for_timeout(300)
        ga = await pg.locator('.gnode[data-n="ga"]').inner_text()
        gov = await pg.locator('.gnode[data-n="gov"]').inner_text()
        offi = await pg.locator('.gnode[data-n="officers"]').inner_text(); agt = await pg.locator('.gnode[data-n="ag"]').inner_text()
        crts = await pg.locator('.gnode[data-n="courts"]').inner_text()
        print('C state boxes:', gov.replace('\n', ' | '), '/', offi.replace('\n', ' | '), '/', crts.replace('\n', ' | '))
        ok('Two terms in a row max' in gov and 'Senate picks Lt. Gov.' in ga and 'Comptroller: 2 yrs' in offi and '8-year terms' in crts, 'the state boxes carry the same lines as the guide\u2019s chart')
        ok('27 R \u00b7 6 D' in ga and '69 R \u00b7 30 D' in ga and red == 'rgb(200, 16, 46)', 'the General Assembly box shows both chambers\u2019 party splits in color')
        ok('3 R' in offi and '1 R' in agt and 'Named by' in crts and '5 R' in crts, 'state officers and the Attorney General show their party; justices are counted by the governor who named them')
        st_edges = await pg.evaluate("[...document.querySelectorAll('.glabels .wl:not(.c)')].map(e => e.textContent)")
        st_checks = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.c')].map(e => e.textContent)")
        ok(st_edges == ['elect', 'keep or remove (retention vote)', 'elect by district', 'appoints', 'appoints', 'confirms', 'elects', 'Supreme Court appoints'], 'the state map has the guide\u2019s eight arrows, labeled the same way')
        ok(st_checks == ['can veto, calls special sessions', 'overrides veto, can impeach', 'can strike down laws', 'can rule against', 'proposes amendments'], 'the state map adds dashed lines for the checks: veto and override, courts over laws and the governor, amendments to voters')
        await pg.locator('.gnode[data-n="gov"]').click(); await pg.wait_for_timeout(300)
        dim = await pg.locator('.gnode.dim').count()
        panel = await pg.locator('.mpanel').inner_text()
        ga_in = await pg.locator('.gnode[data-n="ga"] .rtag.in').inner_text(); ga_out = await pg.locator('.gnode[data-n="ga"] .rtag.out').inner_text()
        cab = await pg.locator('.gnode[data-n="cabinet"] .rtag.out').inner_text(); vin = await pg.locator('.gnode[data-n="voters"] .rtag.in').inner_text()
        lit = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)")
        tg = await pg.evaluate(TAGS)
        print('C2 governor:', ga_in, '/', ga_out, '/', cab, '/', vin, '| lit arrows', lit, '|', tg)
        ok(dim >= 1 and 'Checks on it' in panel and 'What it checks' in panel and 'overrides veto' in ga_in and 'Governor: can veto' in ga_out and cab == 'Governor: appoints' and vin == 'elect', 'tapping the Governor tags each related box with its check, and lists them below')
        ok(sorted(lit) == ['appoints', 'appoints', 'can rule against', 'can veto, calls special sessions', 'elect', 'overrides veto, can impeach'] and await pg.locator('.gwires path.w.on').count() == 3 and await pg.locator('.gwires path.c.on').count() == 3, 'tapping the Governor lights up its own lines: three who-chooses arrows and three checks')
        ok(tg['n'] >= 5 and tg['hit'] == 0 and tg['out'] == 0, 'check tags never overlap and stay inside their own boxes')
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
        frames = await pg.evaluate("[...document.querySelectorAll('.gframe')].map(f => [f.dataset.g, f.querySelector('.gflab b').textContent])")
        print('F frames:', frames)
        ok(frames == [['leg', 'Legislative branch'], ['exec', 'Executive branch'], ['jud', 'Judicial branch']], 'the federal map frames its three branches')
        inside = await pg.evaluate("""() => { const R = e => e.getBoundingClientRect(), res = {};
          for (const f of document.querySelectorAll('.gframe')) { const F = R(f); res[f.dataset.g] = [...document.querySelectorAll('.ggrid > .gnode')].filter(b => { const r = R(b); return r.left >= F.left && r.right <= F.right && r.top >= F.top && r.bottom <= F.bottom; }).map(b => b.dataset.n); }
          return res; }""")
        print('F parts in frames:', inside)
        ok(inside == {'leg': ['senate', 'house', 'speaker'], 'exec': ['pres', 'vp', 'cabinet'], 'jud': ['scotus', 'appeals', 'district']}, 'each branch frame holds its own three parts')
        flabs = await pg.evaluate("[...document.querySelectorAll('.glabels .wl')].map(e => e.textContent)")
        ok('nominates judges' in flabs and 'confirms judges' in flabs and 'presides, breaks ties' in flabs and 'elect (Electoral College)' in flabs, 'arrows show the president nominating judges, the Senate confirming them, and the vice president presiding over the Senate')
        pres = await pg.locator('.gnode[data-n="pres"]').inner_text(); vp = await pg.locator('.gnode[data-n="vp"]').inner_text(); fc = await pg.locator('.gnode[data-n="scotus"]').inner_text()
        print('F federal:', pres.replace('\n', ' | '), '/', vp.replace('\n', ' | '), '/', fc.replace('\n', ' | '))
        ok('1 R' in pres and '1 R' in vp and 'Named by' in fc and '6 R \u00b7 3 D' in fc, 'the federal map shows the president, the vice president, and the justices by the party of the president who named them')
        await pg.locator('.gframe[data-g="leg"] .gflab').click(); await pg.wait_for_timeout(300)
        ex = await pg.locator('.gframe[data-g="exec"] .gflab .rtags').inner_text(); jd = await pg.locator('.gframe[data-g="jud"] .gflab .rtags').inner_text()
        lp = await pg.locator('.mpanel').inner_text()
        print('F legislative tapped:', ex.replace('\n', ' / '), '|', jd.replace('\n', ' / '))
        ok(await pg.locator('.gframe[data-g="leg"].on').count() == 1 and 'can veto' in ex and 'Congress: override, impeach, fund' in ex and 'can strike down' in jd and 'Congress: confirm, impeach, set size' in jd and 'What\u2019s in it' in lp, 'tapping a branch\u2019s name tags the other two branches with their checks and lists its parts')
        await pg.locator('.gnode[data-n="pres"]').click(); await pg.wait_for_timeout(300)
        hs = await pg.locator('.gnode[data-n="house"] .rtags').inner_text(); sc = await pg.locator('.gnode[data-n="scotus"] .rtags').inner_text(); tg = await pg.evaluate(TAGS)
        lit = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)")
        print('F president tapped:', hs.replace('\n', ' / '), '|', sc.replace('\n', ' / '), '|', tg, '| lit', lit)
        ok('can impeach' in hs and 'President: can veto' in hs and 'can rule against' in sc and 'President: nominates' in sc and tg['hit'] == 0 and tg['out'] == 0, 'tapping the President tags the House and the Supreme Court with the checks both ways, with no overlap')
        ok(sorted(lit) == ['appoints', 'can rule against', 'can veto bills', 'elect (Electoral College)', 'nominates judges'], 'the President\u2019s own lines light up, the veto and the courts\u2019 check included')
        ok((await pg.locator('.mpanel .kick').inner_text()) == 'Executive branch', 'a part\u2019s summary says which branch it belongs to')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        prow = await pg.locator('#sheet .mrow').first.inner_text()
        ok('Nov 7, 2028 (general)' in prow and 'Donald' in prow, 'the president shows the 2028 general as the next election')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.gnode[data-n="vp"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        vrow = await pg.locator('#sheet .mrow', has_text='JD Vance').inner_text()
        ok('Nov 7, 2028 (general)' in vrow, 'the vice president shows the 2028 general as the next election')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.gnode[data-n="scotus"]').click(); await pg.wait_for_timeout(250)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        kick = await pg.locator('#sheet .kick').first.inner_text()
        heads = await pg.evaluate("[...document.querySelectorAll('#sheet .pgh')].map(e => e.textContent.trim())")
        print('F justice groups:', heads, '| kicker', kick)
        ok(any('Named by a Republican president' in h and '(6)' in h for h in heads) and any('Named by a Democratic president' in h and '(3)' in h for h in heads), 'the justices are grouped by the party of the president who named them')
        ok(kick == 'Federal government \u00b7 Judicial branch' and await pg.locator('#sheet .chk', has_text='Judicial branch').count() == 1, 'a part\u2019s details name its branch, with a button to open the branch')
        await pg.locator('#sheet .mrow', has_text='Elena Kagan').click(); await pg.wait_for_timeout(300)
        kt = await pg.locator('#sheet').inner_text()
        ok('A Democratic president' in kt and 'For life' in kt and 'Write to them' not in kt, 'a justice\u2019s details show who appointed them and the life term')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('#sheet .chk', has_text='Judicial branch').click(); await pg.wait_for_timeout(300)
        bt = await pg.locator('#sheet').inner_text()
        ok('What\u2019s in it' in bt and 'Courts of appeals' in bt and 'Back to Supreme Court' in bt, 'the branch\u2019s details list its parts and lead back to where you came from')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.mpanel [data-act="mclear"]').click(); await pg.wait_for_timeout(250)

        # Zoom, drag, pinch
        x0 = await pg.evaluate(XF)
        await pg.locator('.gbtn[data-z="in"]').click(); await pg.wait_for_timeout(150)
        x1 = await pg.evaluate(XF)
        ta = await pg.evaluate("document.querySelector('.gview').style.touchAction")
        print('G zoom:', x0, '->', x1, '| touch-action', ta)
        ok(abs(x1[2] / x0[2] - 1.5) < 0.01 and ta == 'none' and not await pg.locator('.gbtn[data-z="out"]').is_disabled() and not await pg.locator('.gbtn[data-z="fit"]').is_disabled(), '+ zooms in by half again, and the map can then be dragged')
        vb = await pg.locator('.gview').bounding_box()
        await pg.mouse.move(vb['x'] + vb['width'] / 2, vb['y'] + vb['height'] / 2); await pg.mouse.down()
        for i in range(1, 6): await pg.mouse.move(vb['x'] + vb['width'] / 2 - 20 * i, vb['y'] + vb['height'] / 2 - 12 * i)
        await pg.mouse.up(); await pg.wait_for_timeout(150)
        x2 = await pg.evaluate(XF)
        picked = await pg.locator('.gnode.on, .gframe.on').count()
        print('G mouse drag:', x1, '->', x2, '| picked after drag', picked)
        ok(x2[0] < x1[0] - 50 and x2[1] < x1[1] - 30 and picked == 0, 'dragging with a mouse moves the map, and doesn\u2019t count as a tap on a box')
        await pg.evaluate(SWIPE, [90, 70]); await pg.wait_for_timeout(150)
        x3 = await pg.evaluate(XF)
        print('G finger drag:', x2, '->', x3)
        ok(x3[0] > x2[0] + 40 and x3[1] > x2[1] + 30, 'dragging with one finger moves the zoomed-in map')
        await pg.locator('.gbtn[data-z="fit"]').click(); await pg.wait_for_timeout(150)
        x4 = await pg.evaluate(XF)
        print('G fit:', x0, '->', x4, '| touch-action', await pg.evaluate("document.querySelector('.gview').style.touchAction"))
        ok(abs(x4[2] - x0[2]) < 0.001 and abs(x4[0] - x0[0]) < 1 and await pg.evaluate("document.querySelector('.gview').style.touchAction") == 'pan-y', 'Fit shows the whole map again, and a finger scrolls the page')
        await pg.evaluate(PINCH, 2.5); await pg.wait_for_timeout(150)
        x5 = await pg.evaluate(XF)
        print('G pinch:', x4, '->', x5)
        ok(2.3 < x5[2] / x4[2] < 2.7, 'pinching with two fingers zooms in')
        await pg.locator('.gnode[data-n="scotus"]').click(); await pg.wait_for_timeout(300)
        x6 = await pg.evaluate(XF)
        ok(await pg.locator('.gnode[data-n="scotus"].on').count() == 1 and abs(x6[2] - x5[2]) < 0.001 and abs(x6[0] - x5[0]) < 1, 'a box can be tapped while zoomed in, and the zoom stays put')
        await pg.locator('.gbtn[data-z="fit"]').click(); await pg.wait_for_timeout(150)
        await pg.locator('.mpanel [data-act="mclear"]').click(); await pg.wait_for_timeout(200)

        # Full screen
        await pg.locator('.gbtn[data-act="mfs"]').click(); await pg.wait_for_timeout(400)
        fsr = await pg.evaluate("(() => { const r = document.querySelector('.gmapsec.fs').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, document.documentElement.classList.contains('mapfs'), !!(history.state && history.state.hubMapFs)]; })()")
        vr = await pg.evaluate("document.querySelector('.gview').getBoundingClientRect().height")
        print('H full screen:', fsr, '| view height', vr)
        ok(fsr[0] == 0 and fsr[1] == 0 and fsr[2] == 390 and fsr[3] == 844 and fsr[4] and fsr[5] and vr > 700, 'Full screen covers the whole screen, with the map filling it')
        await pg.screenshot(path=f'{OUT}/federal-fullscreen.png')
        await pg.locator('.gnode[data-n="house"]').click(); await pg.wait_for_timeout(300)
        mp = await pg.evaluate("(() => { const p = document.querySelector('.gmapsec.fs .mpanel'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.bottom), Math.round(r.height), getComputedStyle(p).position]; })()")
        print('H panel in full screen:', mp)
        ok(mp and mp[0] == 844 and mp[1] <= 422 and mp[2] == 'absolute', 'in full screen a tapped box\u2019s details slide up from the bottom')
        await pg.screenshot(path=f'{OUT}/federal-fullscreen-house.png')
        await pg.go_back(); await pg.wait_for_timeout(400)
        ok(await pg.locator('.gmapsec.fs').count() == 0 and not await pg.evaluate("document.documentElement.classList.contains('mapfs')") and 'learn' in await pg.evaluate('location.hash'), 'Back closes full screen and stays on Learn')
        await pg.locator('.gbtn[data-act="mfs"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gclose').click(); await pg.wait_for_timeout(400)
        ok(await pg.locator('.gmapsec.fs').count() == 0 and not await pg.evaluate("document.documentElement.classList.contains('mapfs')"), 'Close leaves full screen')
        await pg.locator('.mpanel [data-act="mclear"]').click(); await pg.wait_for_timeout(200)

        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="state"] .gtitle').click(); await pg.wait_for_timeout(300)
        await pg.locator('.mpanel [data-act="lv"]').click(); await pg.wait_for_timeout(400)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        title = await pg.locator('.gmapsec .mtitle').inner_text()
        ok('State' in cur and 'Voters elect few officials' in title, 'a layer\u2019s name on the big picture opens its full map')
        await pg.set_viewport_size({'width': 820, 'height': 900}); await pg.wait_for_timeout(500)
        g = await pg.evaluate(GEOM)
        print('I after resize:', g)
        ok(g['arrows'] == 13 and g['fits'] and g['labLab'] == 0 and g['labBox'] == 0 and g['s'] > 0.6, 'the map is redrawn and refitted when the screen size changes')
        await pg.locator('.gchk').click(); await pg.wait_for_timeout(300)
        hid = await pg.evaluate("[...document.querySelectorAll('.gwires path.c')].every(p => getComputedStyle(p).display === 'none') && [...document.querySelectorAll('.wl.c')].every(l => getComputedStyle(l).display === 'none')")
        shown = await pg.evaluate("[...document.querySelectorAll('.gwires path.w')].every(p => getComputedStyle(p).display !== 'none')")
        ok(hid and shown and await pg.locator('.gchk[aria-pressed="false"]').count() == 1, 'the Checks button hides the dashed check lines and keeps who chooses whom')
        await pg.locator('.gchk').click(); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("[...document.querySelectorAll('.gwires path.c')].every(p => getComputedStyle(p).display !== 'none')"), 'tapping Checks again brings the check lines back')
        await b.close()
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')

asyncio.run(main())
