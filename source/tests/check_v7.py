"""Checks the Learn maps, now drawn like the guide's chart: one large map per layer in a frame that zooms, drags and opens
full screen. Covers boxes and labeled arrows (no label over another label, a box or a line; no line through a box; no
crossing lines), party bars, tapping a box (its arrows light up, related boxes get tags), the federal map's three
branch frames, the big picture's pieces, the member lists, zoom buttons, mouse drag, touch pinch and pan, full screen
with Back, and redrawing on resize."""
import asyncio, datetime, functools, http.server, os, re, shutil, sys, tempfile, threading, urllib.parse, zoneinfo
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
# A panel's "how they got the seat" list: each row's names, how and confirmation, joined with ' | '.
ROWS = r"""[...document.querySelectorAll('.mpanel .appl li')].map(li => [...li.querySelector('span:last-child').children].map(e => e.textContent.trim()).join(' | ').replace(/\u00a0/g, ' '))"""
GROUPS = r"""[...document.querySelectorAll('.mpanel .aplg')].map(g => [g.querySelector('.aplc').textContent.trim().replace(/\s+/g, ' '), [...g.querySelectorAll('.appl li')].map(li => [...li.querySelector('span:last-child').children].map(e => e.textContent.trim()).join(' | ').replace(/\u00a0/g, ' ')), (g.querySelector(':scope > p.muted') || {}).textContent || ''])"""
SHEETGROUPS = r"""[...document.querySelectorAll('#sheet .cgrp')].map(g => [g.querySelector('.pgh.ct').textContent.trim(), (g.querySelector('.cabout') || {}).textContent || '', g.querySelectorAll('.mrow').length, (g.querySelector(':scope > p.muted') || {}).textContent || ''])"""
FACTS = "Object.fromEntries([...document.querySelectorAll('#sheet dl.myd > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent.replace(/\\u00a0/g, ' ')]))"
# Geometry of the map on screen. Everything scales together, so on-screen overlaps are the drawing's overlaps.
GEOM = r"""() => {
  const view = document.querySelector('.gview'), box = view.querySelector('.gmap'), R = e => e.getBoundingClientRect();
  const C = R(box), V = R(view), s = C.width / box.offsetWidth;
  const ov = (a, b, m) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
  const boxes = [...box.querySelectorAll('.ggrid > .gnode')].map(e => ({id: e.dataset.n, r: R(e)}));
  /* The override-vote tags between a veto's arrows count as labels for overlaps, not in the label count. */
  const labEls = [...box.querySelectorAll('.glabels .wl > span, .glabels .wpill')], labs = labEls.map(R);
  const paths = [...box.querySelectorAll('.gwires path.w:not(.stub), .gwires path.c:not(.stub), .gwires path.s:not(.stub)')];
  const edges = paths.map(p => {
    const pts = []; let x = 0, y = 0;
    for (const m of p.getAttribute('d').matchAll(/([MVH])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g)) {
      if (m[1] === 'M') { x = +m[2]; y = +m[3]; } else if (m[1] === 'V') y = +m[2]; else x = +m[2];
      pts.push([C.left + x * s, C.top + y * s]);
    }
    const segs = []; for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
    segs.kind = p.classList.contains('c') ? 'c' : p.classList.contains('s') ? 's' : 'w'; segs.ends = [p.dataset.a, p.dataset.b].map(e => (e || '').split('.')[0]); segs.bus = p.dataset.bus || '';
    return segs;
  });
  const segHits = (sg, r, m) => { const [[x1, y1], [x2, y2]] = sg, lo = Math.min, hi = Math.max;
    if (Math.abs(y1 - y2) < 0.5) return y1 > r.top + m && y1 < r.bottom - m && hi(x1, x2) > r.left + m && lo(x1, x2) < r.right - m;
    return x1 > r.left + m && x1 < r.right - m && hi(y1, y2) > r.top + m && lo(y1, y2) < r.bottom - m; };
  let labLab = 0, labBox = 0, labLine = 0, lineBox = 0, labOut = 0, cross = 0, frameBad = 0;
  /* labNear: a label within 10 drawing units of a line it doesn't name (lane partners and the vote tag excepted). */
  const NEAR = 10 * C.width / box.offsetWidth, near = [];
  labs.forEach((l, i) => { if (!l.width) return; const own = i < edges.length ? [i] : []; const lane = box.querySelector('.gwires .lane');
    if (own.length && edges[i].bus) edges.forEach((e, j) => { if (e.bus === edges[i].bus) own.push(j); });
    if (lane) { const L = R(lane), inl = e => e.length === 1 && Math.abs(e[0][0][1] - e[0][1][1]) < .5 && e[0][0][1] > L.top && e[0][0][1] < L.bottom && Math.max(e[0][0][0], e[0][1][0]) > L.left + 2 && Math.min(e[0][0][0], e[0][1][0]) < L.right - 2;
      if (i >= edges.length || (own.length && inl(edges[i]))) edges.forEach((e, j) => { if (inl(e)) own.push(j); }); }
    edges.forEach((segs, j) => { if (own.includes(j)) return; if (segs.some(sg => segHits(sg, l, -NEAR))) near.push(labEls[i].textContent.trim().slice(0, 40) + ' ~ ' + (labEls[j] ? labEls[j].textContent.trim().slice(0, 30) : j)); }); });
  for (let i = 0; i < labs.length; i++) for (let j = 0; j < i; j++) if (labs[i].width && labs[j].width && ov(labs[i], labs[j], 1)) labLab++;
  for (const l of labs.filter(l => l.width)) { for (const b of boxes) if (ov(l, b.r, 1)) labBox++; if (l.left < C.left - 1 || l.right > C.right + 1 || l.top < C.top - 1 || l.bottom > C.bottom + 1) labOut++; }
  for (const segs of edges) for (const sg of segs) { for (const l of labs) if (l.width && segHits(sg, l, 1)) labLine++; for (const b of boxes) if (!segs.ends.includes(b.id) && segHits(sg, b.r, 3)) lineBox++; }
  /* Lines of the same kind never cross; a dashed check line may pass over a solid one. */
  for (let i = 0; i < edges.length; i++) for (let j = 0; j < i; j++) if (edges[i].kind === edges[j].kind && !(edges[i].bus && edges[i].bus === edges[j].bus)) for (const a of edges[i]) for (const b of edges[j]) {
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
  return {boxes: boxes.length, arrows: edges.length, checks: edges.filter(e => e.kind === 'c').length, labels: box.querySelectorAll('.glabels .wl').length, pills: box.querySelectorAll('.glabels .wpill').length, lanes: box.querySelectorAll('.gwires .lane').length, labLab, labBox, labLine, lineBox, labNear: near.length, nearList: near, labOut, cross, frameBad, fits, s: +s.toFixed(3)};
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

# Each labeled line with where it starts and ends, in drawing order.
ATT = r"""() => { const box = document.querySelector('.gview .gmap'), ps = [...box.querySelectorAll('.gwires:not(.top) path.w, .gwires:not(.top) path.c, .gwires:not(.top) path.s')], ls = [...box.querySelectorAll('.glabels .wl')];
  return ps.map((p, i) => [ls[i] ? ls[i].textContent : '', p.dataset.a, p.dataset.b]); }"""
# Does the labeled line start on the edge of this element (a piece inside a box)?
TOUCH = r"""([label, sel]) => { const box = document.querySelector('.gview .gmap'), ls = [...box.querySelectorAll('.glabels .wl')].map(e => e.textContent), i = ls.indexOf(label);
  const p = [...box.querySelectorAll('.gwires:not(.top) path.w, .gwires:not(.top) path.c, .gwires:not(.top) path.s')][i], el = box.querySelector(sel); if (!p || !el) return false;
  const m = /M\s*(-?[\d.]+)\s+(-?[\d.]+)/.exec(p.getAttribute('d')), C = box.getBoundingClientRect(), s = C.width / box.offsetWidth, r = el.getBoundingClientRect();
  const x = C.left + +m[1] * s, y = C.top + +m[2] * s, near = (a, b) => Math.abs(a - b) < 2.5;
  return (near(x, r.left) || near(x, r.right)) && y > r.top && y < r.bottom || (near(y, r.top) || near(y, r.bottom)) && x > r.left && x < r.right; }"""
# The veto line: from the President's right edge to the Congress frame, and how far its arrow stops from the Senate box.
PAIR = r"""() => { const box = document.querySelector('.gview .gmap'), R = e => e.getBoundingClientRect(), C = R(box), s = C.width / box.offsetWidth;
  const lane = box.querySelector('.gwires .lane'), pill = box.querySelector('.glabels .wpill'); if (!lane || !pill) return null;
  const L = R(lane), P = R(pill), ps = [...box.querySelectorAll('.gwires:not(.top) path.c')].filter(p => { const m = p.getAttribute('d').match(/^M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)$/); if (!m) return false; const y = C.top + m[2] * s, x1 = C.left + Math.min(m[1], m[3]) * s, x2 = C.left + Math.max(m[1], m[3]) * s; return y > L.top && y < L.bottom && x1 < L.right - 2 && x2 > L.left + 2; });
  const ys = ps.map(p => C.top + p.getAttribute('d').match(/^M(-?[\d.]+) (-?[\d.]+)/)[2] * s).sort((a, b) => a - b);
  const dirs = ps.map(p => { const m = p.getAttribute('d').match(/^M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)$/); return Math.sign(m[3] - m[1]); });
  const ls = [...box.querySelectorAll('.glabels .wl')], idx = [...box.querySelectorAll('.gwires:not(.top) path.w, .gwires:not(.top) path.c, .gwires:not(.top) path.s')].map((p, i) => ps.includes(p) ? i : -1).filter(i => i >= 0);
  const lr = idx.map(i => R(ls[i].firstElementChild)), out = lr.length === 2 && lr.every(r => r.bottom <= L.top + 1 || r.top >= L.bottom - 1);
  return {pill: pill.textContent.trim(), lines: ps.length, inLane: ps.length === 2 && P.left >= L.left && P.right <= L.right, between: ys.length === 2 && P.top > ys[0] + 1 && P.bottom < ys[1] - 1, opposite: dirs.length === 2 && dirs[0] === -dirs[1], labelsOut: out}; }"""
VETO = r"""() => { const box = document.querySelector('.gview .gmap'), C = box.getBoundingClientRect(), s = C.width / box.offsetWidth, R = q => box.querySelector(q).getBoundingClientRect();
  const ends = lab => { const ls = [...box.querySelectorAll('.glabels .wl')].map(e => e.textContent), p = [...box.querySelectorAll('.gwires:not(.top) path.w, .gwires:not(.top) path.c, .gwires:not(.top) path.s')][ls.indexOf(lab)], d = p.getAttribute('d');
    const m = /M\s*(-?[\d.]+)\s+(-?[\d.]+)/.exec(d), hs = [...d.matchAll(/H\s*(-?[\d.]+)/g)]; return [C.left + +m[1] * s, C.left + +hs[hs.length - 1][1] * s]; };
  const [vx0, vx1] = ends('can veto bills'), [fx0, fx1] = ends('controls funding'), pr = R('.gnode[data-n="pres"]'), lf = R('.gframe[data-g="leg"]'), ef = R('.gframe[data-g="exec"]'), sn = R('.gnode[data-n="senate"]');
  return {fromPres: Math.abs(vx0 - pr.right) < 2, toFrame: Math.abs(vx1 - lf.left) < 3, clearOfSenate: Math.round((sn.left - vx1) / s), fundToFrame: Math.abs(fx1 - ef.right) < 3, fundClearOfPres: Math.round((fx1 - pr.right) / s)}; }"""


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

        want = {'overview': (5, 6, 2), 'city': (6, 10, 3), 'county': (11, 20, 6), 'state': (7, 15, 7), 'federal': (10, 19, 10)}
        votes = {'city': 'majority: 5 of 9', 'county': 'majority: 6 of 11', 'state': 'Senate 17 of 33 and House 50 of 99', 'federal': 'two-thirds of both chambers'}
        for lv, (nn, ne, nc) in want.items():
            await pg.locator(f'.lvchips [data-id="{lv}"]').click(); await pg.wait_for_timeout(350)
            g = await pg.evaluate(GEOM)
            pair = await pg.evaluate(PAIR)
            if lv in votes:
                print(f'A {lv} veto lane:', pair)
                ok(g['lanes'] == 1 and g['pills'] == 1 and pair and pair['pill'] == votes[lv] and pair['inLane'] and pair['between'] and pair['opposite'] and pair['labelsOut'], f'{lv} map: the veto and its override share one lane, with "{votes[lv]}" between their arrows')
                leg = await pg.locator('.mlegend').inner_text()
                ok(await pg.locator('.mlegend .lgpair').count() == 1 and 'Veto and override' in leg, f'{lv} map: the legend explains the two-way lane')
            else:
                ok(g['lanes'] == 0 and g['pills'] == 0 and await pg.locator('.mlegend .lgpair').count() == 0, f'{lv} map has no veto lane')
            ov = await pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
            print(f'A {lv}:', g, '| sideways scroll', ov)
            ok(g['boxes'] == nn and g['arrows'] == ne and g['checks'] == nc and g['labels'] == ne and not ov, f'{lv} map: {nn} boxes and {ne} labeled lines, {nc} of them checks, no sideways scrolling')
            ok(g['labLab'] == 0 and g['labBox'] == 0 and g['labLine'] == 0 and g['labOut'] == 0, f'{lv} map: every label sits clear of other labels, boxes and lines, inside the drawing')
            ok(g['labNear'] == 0, f'{lv} map: every label keeps clear of lines it doesn\u2019t name ' + str(g['nearList']))
            tags = await pg.evaluate("[...document.querySelectorAll('.gview .glabels .wl:not(.nolab) > span')].every(sp => { const c = getComputedStyle(sp, '::after'); return c.content !== 'none' && parseFloat(c.height) > 0 && parseFloat(c.width) > 0; })")
            ok(tags, f'{lv} map: each label is a tag with a stem to its own line')
            ok(g['lineBox'] == 0 and g['cross'] == 0 and g['frameBad'] == 0, f'{lv} map: no line runs through a box, no two lines of a kind cross, and frames hold only their own boxes')
            ok(g['fits'] and await pg.locator('.gbtn[data-z="out"]').is_disabled() and await pg.locator('.gbtn[data-z="fit"]').is_disabled(), f'{lv} map starts with the whole drawing in the frame')
            y0 = await pg.evaluate("document.querySelector('.gbar').getBoundingClientRect().top + scrollY"); y1 = await pg.evaluate("document.querySelector('.gview').getBoundingClientRect().bottom + scrollY")
            await pg.screenshot(path=f'{OUT}/{lv}.png', clip={'x': 0, 'y': y0 - 4, 'width': 390, 'height': y1 - y0 + 8}, full_page=True)

        red = await pg.evaluate("getComputedStyle(document.querySelector('.gnode .pseg.sR')).backgroundColor")
        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        chips = await pg.locator('.gmap .gchip').count()
        ga_chip = await pg.locator('.gchip', has_text='General Assembly').inner_text()
        cong = await pg.locator('.gcomp[data-id="federal.leg"]').inner_text()
        kicks = await pg.evaluate("[...document.querySelectorAll('.gnode[data-n=\"federal\"] .gkick')].map(e => e.textContent)")
        print('B big picture: chips', chips, '| GA chip:', ga_chip.replace('\n', ' | '), '| Congress:', cong.replace('\n', ' | '), '| kickers', kicks)
        ok(chips == 14 and '27 R \u00b7 6 D' in ga_chip and '69 R \u00b7 30 D' in ga_chip, 'the big picture shows each layer\u2019s pieces with their party bars')
        ok(kicks == ['Executive', 'Legislative', 'Judicial'] and await pg.locator('.gcomp[data-id="federal.leg"] .gsubc').count() == 2, 'each layer\u2019s pieces are labeled by branch, and Congress is one piece holding the Senate and the House')
        ok('Senate' in cong and 'Tennessee\u2019s 2' in cong and 'Tennessee\u2019s 9' in cong and '8 R \u00b7 1 D' in cong and 'Your district' in cong, 'the House shows Tennessee\u2019s nine members (8 R, 1 D) as well as your district')
        oatt = await pg.evaluate(ATT)
        print('B attachments:', oatt)
        ok(['state law sets its powers', 'state.ga', 'county'] in oatt and ['sets school law', 'state.ga', 'school'] in oatt and ['charter under state law', 'state.ga', 'city'] in oatt and ['funds', 'county.comm', 'school.school'] in oatt, 'on the big picture, the state\u2019s lines start at the General Assembly, and the funding line runs from the County Commission to the school board')
        t1 = await pg.evaluate(TOUCH, ['sets school law', '.gnode[data-n="state"] .gchip[data-id="state.ga"]']); t2 = await pg.evaluate(TOUCH, ['funds', '.gnode[data-n="county"] .gchip[data-id="county.comm"]'])
        ok(t1 and t2, 'those lines visibly leave the General Assembly and Commission pieces themselves')
        ok(await pg.locator('.ggrid > .gnode .gmag').count() == 5, 'each layer on the big picture has a magnifier')
        await pg.locator('.gchip', has_text='General Assembly').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        ph = await pg.locator('.mpanel h4').inner_text()
        fl = sorted(await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)"))
        dims = sorted(await pg.evaluate("[...document.querySelectorAll('.gmap .gchip.dim, .gmap .gsubc.dim, .ggrid > .gnode.dim')].map(e => e.dataset.id || e.dataset.n)"))
        heads = await pg.evaluate("[...document.querySelectorAll('.mpanel h5')].map(e => e.textContent)")
        print('B focus on the General Assembly:', cur, '|', ph, '| lit', fl, '| faded', dims, '|', heads)
        ok('Big picture' in cur and ph == 'General Assembly' and await pg.locator('.gnode[data-n="state"] .gchip.on[data-id="state.ga"]').count() == 1 and await pg.locator('.gnode[data-n="state"] .gmag.lit').count() == 1, 'tapping a piece on the big picture focuses it there, and its layer\u2019s magnifier lights up')
        ok(fl == sorted(['U.S. law comes first', 'charter under state law', 'draws the districts', 'fills a vacant seat', 'sets school law', 'state law sets its powers']) and dims == ['federal.pres', 'federal.scotus'], 'the focus lights the General Assembly\u2019s own lines, adds the districts and vacant-seat lines, and fades the President and Supreme Court')
        ok(heads == ['What others do to it', 'What it does to others'] and await pg.locator('.mpanel .chk', has_text='draws the districts').count() == 1, 'the focus panel lists what the other layers do to it and what it does to them')
        fatt = await pg.evaluate(ATT)
        ok(['draws the districts', 'state.ga', 'federal.house'] in fatt and ['fills a vacant seat', 'county.comm', 'state.ga'] in fatt, 'the focus lines run from the General Assembly to the U.S. House, and from the County Commission to the General Assembly')
        bad = []
        for fid in await pg.evaluate("[...document.querySelectorAll('.ggrid [data-act=\"mnode\"][data-map=\"overview\"]')].map(e => e.dataset.id).filter(k => k.includes('.'))"):
            await pg.locator(f'.ggrid [data-act="mnode"][data-id="{fid}"]').click(); await pg.wait_for_timeout(250)
            gg = await pg.evaluate(GEOM); h4 = await pg.locator('.mpanel h4').inner_text()
            onp = await pg.locator(f'.ggrid [data-id="{fid}"].on').count()
            if not h4 or not await pg.locator('.mpanel.pfocus').count() or not onp or any(gg[k] for k in ('labLab', 'labBox', 'labLine', 'labOut', 'lineBox', 'cross', 'labNear')): bad.append((fid, h4, {k: gg[k] for k in ('arrows', 'labLab', 'labBox', 'labLine', 'labOut', 'lineBox', 'cross', 'labNear', 'nearList')}))
        print('B every piece focused:', bad or 'clean')
        ok(not bad, 'every piece on the big picture focuses cleanly: its panel, its highlight, and no label or line clashes')
        crt_lines = []
        await pg.locator('.ggrid [data-id="county.courts"]').click(); await pg.wait_for_timeout(250)
        crt_lines = sorted(await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)"))
        ok(crt_lines == ['hear appeals'] and ['hear appeals', 'state.courts', 'county.courts'] in await pg.evaluate(ATT), 'focusing the county courts shows the state appeals courts above them')
        await pg.locator('.mpanel [data-act="mjump"]').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text(); ph = await pg.locator('.mpanel h4').inner_text()
        ok('County' in cur and ph == 'Courts', 'the focus panel\u2019s button opens the piece in its own layer\u2019s map')
        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        if await pg.locator('.mpanel [data-act="mclear"]').count(): await pg.locator('.mpanel [data-act="mclear"]').click(); await pg.wait_for_timeout(200)
        await pg.locator('.gnode[data-n="school"] .gmag').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text(); ph = await pg.locator('.mpanel h4').inner_text()
        ok('County' in cur and ph == 'School Board', 'the Schools magnifier opens the county map on the school board')
        await pg.locator('.lvchips [data-id="overview"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="state"] .gmag').click(); await pg.wait_for_timeout(500)
        cur = await pg.locator('.lvchips [aria-pressed="true"]').inner_text()
        ok('State' in cur and await pg.locator('.gview[data-map="state"]').count() == 1, 'the State box\u2019s magnifier opens the State map')

        await pg.locator('.lvchips [data-id="state"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.gnode[data-n="ga"]').click(); await pg.wait_for_timeout(300)
        ga = await pg.locator('.gnode[data-n="ga"]').inner_text()
        gov = await pg.locator('.gnode[data-n="gov"]').inner_text()
        offi = await pg.locator('.gnode[data-n="officers"]').inner_text(); agt = await pg.locator('.gnode[data-n="ag"]').inner_text()
        crts = await pg.locator('.gnode[data-n="courts"]').inner_text()
        print('C state boxes:', gov.replace('\n', ' | '), '/', offi.replace('\n', ' | '), '/', crts.replace('\n', ' | '))
        ok('Two terms in a row max' in gov and 'Senate picks Lt. Gov.' in ga and 'Comptroller: 2 yrs' in offi and '8-year terms' in crts, 'the state boxes carry the same lines as the guide\u2019s chart')
        ok('27 R \u00b7 6 D' in ga and '69 R \u00b7 30 D' in ga and red == 'rgb(200, 16, 46)', 'the General Assembly box shows both chambers\u2019 party splits in color')
        ok('3 R' in offi and '1 R' in agt and 'Named by' in crts and '5 R' in crts and '19 R \u00b7 5 D' in crts, 'state officers and the Attorney General show their party; justices are counted by the governor who named them')
        st_edges = await pg.evaluate("[...document.querySelectorAll('.glabels .wl:not(.c)')].map(e => e.textContent)")
        st_checks = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.c')].map(e => e.textContent)")
        ok(st_edges == ['elect', 'keep or remove (retention vote)', 'elect by district', 'appoints', 'appoints', 'confirms', 'elects', 'Supreme Court appoints'], 'the state map has the guide\u2019s eight arrows, labeled the same way')
        ok(st_checks == ['can veto, calls special sessions', 'overrides veto: a majority of both chambers', 'tries impeachments', 'can impeach', 'can strike down laws', 'can rule against', 'proposes amendments'], 'the state map adds dashed lines for the checks: veto and override, the House impeaching and the Senate trying, courts over laws and the governor, amendments to voters')
        st_att = await pg.evaluate(ATT)
        print('C1 state attachments:', st_att)
        ok(['can impeach', 'ga.house', 'gov'] in st_att and ['tries impeachments', 'ga.senate', 'gov'] in st_att and ['overrides veto: a majority of both chambers', 'ga', 'gov'] in st_att and ['can veto, calls special sessions', 'gov', 'ga'] in st_att and ['Supreme Court appoints', 'courts.tnsc', 'ag'] in st_att, 'state lines start where the power sits: the House impeaches, the Senate tries, the whole General Assembly overrides, the Supreme Court picks the Attorney General')
        tch = await pg.evaluate(TOUCH, ['can impeach', '.gpart[data-id="house"]'])
        tcs = await pg.evaluate(TOUCH, ['tries impeachments', '.gpart[data-id="senate"]'])
        tag = await pg.evaluate(TOUCH, ['Supreme Court appoints', '.gpart[data-id="tnsc"]'])
        stubs = await pg.evaluate("document.querySelectorAll('.gwires.top path.stub').length")
        print('C1 touch:', tch, tcs, tag, '| drawn on top', stubs)
        ok(tch and tcs and tag and stubs == 3, 'those lines visibly leave the House, the Senate and the Supreme Court parts themselves, drawn over their box')
        await pg.locator('.gnode[data-n="gov"]').click(); await pg.wait_for_timeout(300)
        dim = await pg.locator('.gnode.dim').count()
        panel = await pg.locator('.mpanel').inner_text()
        ga_in = await pg.locator('.gnode[data-n="ga"] > .gtitle .rtag.in').inner_text(); ga_out = await pg.locator('.gnode[data-n="ga"] > .gtitle .rtag.out').inner_text()
        hs_in = await pg.locator('.gpart[data-id="house"] .rtag.in').inner_text(); sn_in = await pg.locator('.gpart[data-id="senate"] .rtag.in').inner_text()
        cab = await pg.locator('.gnode[data-n="cabinet"] .rtag.out').inner_text(); vin = await pg.locator('.gnode[data-n="voters"] .rtag.in').inner_text()
        lit = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)")
        tg = await pg.evaluate(TAGS)
        print('C2 governor:', ga_in, '/', ga_out, '/', cab, '/', vin, '| lit arrows', lit, '|', tg)
        ok(dim >= 1 and 'Checks on it' in panel and 'What it does' in panel and 'overrides veto' in ga_in and 'Governor: can veto' in ga_out and cab == 'Governor: appoints' and vin == 'elect', 'tapping the Governor tags each related box with its check, and lists them below')
        ok(hs_in == 'can impeach' and sn_in == 'tries impeachments', 'tapping the Governor tags the House part with impeachment and the Senate part with the trial')
        ok(sorted(lit) == ['appoints', 'appoints', 'can impeach', 'can rule against', 'can veto, calls special sessions', 'elect', 'overrides veto: a majority of both chambers', 'tries impeachments'] and await pg.locator('.gwires path.w.on:not(.stub)').count() == 3 and await pg.locator('.gwires path.c.on:not(.stub)').count() == 5, 'tapping the Governor lights up its own lines: three who-chooses arrows and five checks')
        ok(tg['n'] >= 5 and tg['hit'] == 0 and tg['out'] == 0, 'check tags never overlap and stay inside their own boxes')
        await pg.locator('.mpanel .chk', has_text='overrides veto').click(); await pg.wait_for_timeout(500)
        ok((await pg.locator('.mpanel h4').inner_text()) == 'General Assembly' and await pg.locator('.gnode[data-n="ga"].on').count() == 1, 'tapping a check jumps to the other box')
        gpan = await pg.locator('.mpanel').inner_text(); gbtn = await pg.locator('.mpanel [data-act="gnode"]').inner_text()
        ok('How it\u2019s chosen' in gpan and 'Voters elect senators' in gpan and gbtn.startswith('Who\u2019s in it (') and 'and more' not in gbtn, 'the panel says how a body is chosen, and its button just opens who\u2019s in it')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        rows = await pg.locator('#sheet .mrow').count()
        extra = await pg.locator('#sheet .mbig, #sheet .mlines, #sheet .chk, #sheet .gchips').count()
        stext = await pg.locator('#sheet').inner_text()
        mem = await pg.evaluate("[...document.querySelectorAll('#sheet .mrow')].map(r => [r.querySelector('.pm b').textContent, (r.querySelector('.pty') || {}).textContent || '', (r.querySelector('.pty') || {className: ''}).className, (r.querySelector('.ten b') || {}).textContent || '', (r.querySelector('.ten .sr-only') || {}).textContent || '', r.querySelector('.pm .sr-only') ? r.querySelector('.pm .sr-only').textContent : ''])")
        print('D GA sheet:', rows, 'members | extra', extra, '|', mem[:3])
        ok(rows >= 5 and extra == 0 and not any(w in stext for w in ['What it does', 'Checks on it', 'How it\u2019s chosen', 'Part of']), 'Who\u2019s in it shows only the members, with nothing about what the body does')
        ok(all(m[1] in ('R', 'D') and ('pR' in m[2]) == (m[1] == 'R') and m[5] in (', Republican', ', Democrat') for m in mem), 'each member has a red R or blue D next to their name, read out as the party')
        ok(all(re.fullmatch(r'(\d+ yrs?|\d+ mo|New|<1 yr)', m[3]) and m[4].endswith(' in office') for m in mem), 'each member shows how long they have served, with words for screen readers')
        sizes = await pg.evaluate("(() => { const r = document.querySelector('#sheet .mrow'), b = r.querySelector('.pty').getBoundingClientRect(), t = r.querySelector('.ten').getBoundingClientRect(), n = r.querySelector('.pm b').getBoundingClientRect(), rr = r.getBoundingClientRect(); return [b.width, b.height, Math.round(t.right - rr.right), n.left > b.right, t.left >= n.right - 1, rr.height]; })()")
        print('D row sizes:', sizes)
        ok(sizes[0] >= 34 and sizes[1] >= 34 and sizes[3] and sizes[4] and sizes[5] >= 60, 'the party letter, name and time in office sit side by side at a tappable size')
        await pg.locator('#sheet .mrow').first.click(); await pg.wait_for_timeout(300)
        back = pg.locator('#sheet [data-act="gnode"]', has_text='Back to General Assembly')
        ok(await back.count() == 1, 'an official opened from the list has a way back')
        otext = await pg.locator('#sheet').inner_text()
        facts = await pg.evaluate("Object.fromEntries([...document.querySelectorAll('#sheet dl.myd > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]))")
        print('D official facts:', facts)
        ok(re.search(r' \u00b7 \d+ years?$', facts.get('In office since', '')) and 'Last elected' not in facts and 'Time in office' not in facts, 'an official\u2019s details give one line for how long they have served, with no separate last-elected date')
        await back.click(); await pg.wait_for_timeout(300)
        ok((await pg.locator('#sh-t').inner_text()) == 'General Assembly' and await pg.locator('#sheet .mrow').count() == rows, 'Back returns to the General Assembly members')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)

        await pg.locator('.gnode[data-n="courts"] > .gtitle').click(); await pg.wait_for_timeout(300)
        sth = await pg.locator('.mpanel .aplh').inner_text(); stg = await pg.evaluate(GROUPS); stp = await pg.evaluate(ROWS)
        sbtn = await pg.locator('.mpanel [data-act="gnode"]').inner_text()
        print('C3 appellate courts:', sth, stg, sbtn)
        snames = [x.strip() for r in stp for x in r.split(' | ')[0].split(',')]
        ok(sth == 'Who named the 29 judges serving now' and len(snames) == 29 and len(set(snames)) == 29 and sbtn.endswith('(29)'), 'the appellate courts panel names all 29 judges, and its button counts them')
        ok([g[0] for g in stg] == ['Tennessee Supreme Court \u00b7 5', 'Court of Appeals \u00b7 12', 'Court of Criminal Appeals \u00b7 12'], 'the appellate panel lists each court under its own name, with how many judges it has')
        ok(stg[0][1] == ['Bivins | Named by Gov. Bill Haslam (R) | No legislative vote back then', 'S. Campbell, Tarwater, Wagner, Hixson | Named by Gov. Bill Lee (R) | Confirmed by a Republican-led legislature']
           and stg[2][1][0] == 'Wedemeyer | Named by Gov. Don Sundquist (R) | No legislative vote back then' and 'Dyer | Named by Gov. Bill Haslam (R) | Confirmed by a Republican-led legislature' in stg[2][1]
           and stg[1][1][-1].endswith('Named by Gov. Bill Lee (R) | Confirmed by a Republican-led legislature') and len(stg[1][1][-1].split(' | ')[0].split(',')) == 6, 'within each court, judges are grouped by governor, oldest first, with which ones the legislature confirmed')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        srows = await pg.evaluate("[...document.querySelectorAll('#sheet .mrow')].map(r => r.innerText.replace(/\\u00a0/g, ' '))")
        mcc = next(t for t in srows if 'McClarty' in t); usm = next(t for t in srows if 'Usman' in t)
        print('C3 appellate rows:', len(srows), '|', mcc.replace('\n', ' / '), '|', usm.replace('\n', ' / '))
        ssg = await pg.evaluate(SHEETGROUPS)
        print('C3 appellate list by court:', ssg)
        ok(len(srows) == 29 and [g[0] for g in ssg] == ['Tennessee Supreme Court (5)', 'Court of Appeals (12)', 'Court of Criminal Appeals (12)'] and [g[2] for g in ssg] == [5, 12, 12] and all(g[1] for g in ssg), 'the appellate list groups judges under each court\u2019s name and what it handles')
        ok('Eastern Section' in mcc and 'Court of Appeals' not in mcc and 'Next selection' not in mcc and 'Named by Gov. Phil Bredesen (D)' in mcc and 'No legislative vote back then' in mcc and 'Confirmed by an R-led legislature' in usm, 'each appeals judge shows the section, who named them and whether the legislature confirmed them')
        await pg.locator('#sheet .mrow', has_text='McClarty').click(); await pg.wait_for_timeout(300)
        mcf = await pg.evaluate(FACTS)
        print('C3 judge facts:', mcf)
        ok(mcf.get('Named by') == 'Gov. Phil Bredesen (D)' and mcf.get('Confirmed by', '').startswith('No vote: judges named before November 2014'), 'a judge named before November 2014 says there was no legislative vote')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.gpart[data-id="tnapp"]').click(); await pg.wait_for_timeout(300)
        tah = await pg.locator('.mpanel .aplh').inner_text(); tab = await pg.locator('.mpanel [data-act="gnode"]').inner_text()
        ok(tah == 'Who named the 24 judges serving now' and tab.endswith('(24)'), 'the appeals courts part counts its 24 judges')
        await pg.locator('.mpanel [data-act="mclear"]').click(); await pg.wait_for_timeout(250)

        await pg.locator('.lvchips [data-id="county"]').click(); await pg.wait_for_timeout(300)
        def total(t): return sum(int(x) for x in re.findall(r'(\d+) [RD]\b', t))
        comm = await pg.locator('.gnode[data-n="comm"]').inner_text(); sch = await pg.locator('.gnode[data-n="school"]').inner_text()
        ok(total(comm) == 11 and total(sch) == 11, 'county commission and school board each add up to 11 seats')
        crt = await pg.locator('.gnode[data-n="courts"]').inner_text()
        ec = await pg.locator('.gnode[data-n="ecomm"]').inner_text(); cm = await pg.locator('.gnode[data-n="clerk"]').inner_text()
        labels = await pg.evaluate("[...document.querySelectorAll('.glabels .wl')].map(e => e.textContent)")
        print('E county:', crt.replace('\n', ' | '), '/', ec.replace('\n', ' | '), '/', labels)
        catt = await pg.evaluate(ATT)
        parts = await pg.evaluate("[...document.querySelectorAll('.gview .gnode[data-n=\"officers\"] .gpart')].map(e => e.dataset.id)")
        bus = await pg.evaluate("[...document.querySelectorAll('.gview .gwires:not(.top) path[data-bus=\"funds\"]')].map(p => p.dataset.a + '>' + p.dataset.b).sort()")
        flabs = await pg.evaluate("[...document.querySelectorAll('.gview .glabels .wl:not(.nolab)')].filter(l => l.textContent === 'funds').length")
        tsher = await pg.evaluate(TOUCH, ['guards the courts, runs the jail', '.gnode[data-n="officers"] .gpart[data-id="sheriff"]'])
        tclk = await pg.evaluate(TOUCH, ['keep court records', '.gnode[data-n="officers"] .gpart[data-id="clerks"]'])
        leg = await pg.locator('.mlegend').inner_text()
        print('C county officers:', parts, '| budget line:', bus, '| funds labels:', flabs, '| stems from tiles:', tsher, tclk)
        ok(parts == ['trustee', 'assessor', 'sheriff', 'clerks'], 'the county\u2019s elected officers show as the trustee, assessor, sheriff and clerks')
        ok(['guards the courts, runs the jail', 'officers.sheriff', 'courts'] in catt and ['keep court records', 'officers.clerks', 'courts'] in catt and tsher and tclk, 'the sheriff and the court clerks have lines to the courts they serve, leaving their own tiles')
        ok(['appoints all 5', 'stateec', 'ecomm'] in catt and ['runs every election', 'ecomm', 'voters'] in catt, 'the election commission is appointed by the State Election Commission and runs every election for the voters')
        ok(bus == ['comm>courts', 'comm>ecomm', 'comm>officers', 'comm>school'] and flabs == 1, 'one budget line from the commission feeds the schools, the officers, the courts and the election commission, with one label')
        ok('Who serves whom' in leg, 'the county legend explains the dotted lines')
        ok('11 R' in crt and '4 nonpartisan' in crt and 'Voters elect' not in crt and ['elect, 8-year terms', 'voters', 'courts'] in catt and ['elect countywide', 'voters', 'officers'] in catt, 'local courts show 11 Republicans and 4 nonpartisan Sessions judges, and lines run from the voters to the courts and the elected officers')
        ok('Runs every election' in ec and 'Clerk and Master' in cm and 'chancellors appoint' in labels and 'confirms' in labels, 'the county map shows the Election Commission, the clerk and master, and the commission confirming the mayor\u2019s picks')
        await pg.locator('.gnode[data-n="courts"]').click(); await pg.wait_for_timeout(250)
        cap = await pg.evaluate(ROWS); cg = await pg.evaluate(GROUPS)
        caph = await pg.locator('.mpanel .aplh').inner_text()
        print('E courts, how each got the seat:', caph, cg)
        cnames = [x.strip() for r in cap for x in r.split(' | ')[0].split(',')]
        cchosen = await pg.locator('.mpanel').inner_text()
        ok('When a judge leaves before the term is up, someone is appointed to serve until the next August election' in cchosen and 'the County Commission fills General Sessions and juvenile seats' in cchosen and 'the governor can name a stand-in' in cchosen, 'the courts panel explains why some judges were appointed first and who appoints them')
        ok(caph == 'How the 15 people serving now first got their seats' and len(cnames) == 15
           and [g[0] for g in cg] == ['Circuit Court \u00b7 4', 'Criminal Court \u00b7 3', 'Chancery Court \u00b7 2', 'General Sessions Court \u00b7 4', 'Juvenile Court \u00b7 1', 'District Attorney \u00b7 1'], 'the courts panel lists each court under its own name, and the counts add up to all 15')
        ok(cg[0][1] == ['Bennett, McVeagh | Elected by voters', 'Hedrick | Appointed by Gov. Bill Haslam (R)', 'Peck | Appointed by Gov. Bill Lee (R)']
           and cg[3][1] == ['Sell, Ables | Elected by voters', 'Statom | Appointed by Gov. Bill Haslam (R)', 'Smith | Appointed by the County Commission (Republican majority)'] and cg[5][1] == ['Wamp | Elected by voters'], 'within each court, who won the seat at the polls and who was appointed first')
        ok(cg[3][2] == 'One of its 5 seats isn\u2019t listed yet.' and not any(g[2] for i, g in enumerate(cg) if i != 3), 'the General Sessions list says one of its seats isn\u2019t listed yet, so the count isn\u2019t mistaken for the whole court')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        smith = await pg.locator('#sheet .mrow', has_text='Tori Smith').inner_text()
        hed = (await pg.locator('#sheet .mrow', has_text='Kyle E. Hedrick').inner_text()).replace('\xa0', ' ')
        ok('First appointed by the County Commission (Republican majority)' in smith and 'First appointed by Gov. Bill Haslam (R)' in hed, 'a judge\u2019s row says who first appointed them')
        crows = await pg.evaluate("[...document.querySelectorAll('#sheet .mrow')].map(r => r.innerText)")
        ctext = await pg.locator('#sheet').inner_text()
        ok(len(crows) == 15 and all(('First elected by voters' in t) != ('First appointed by' in t) for t in crows) and 'First elected by voters' in next(t for t in crows if 'Steelman' in t), 'every judge\u2019s row says how they first got the seat: elected by voters or appointed')
        csg = await pg.evaluate(SHEETGROUPS)
        print('E courts list by court:', csg)
        ok([g[0] for g in csg] == ['Circuit Court (4)', 'Criminal Court (3)', 'Chancery Court (2)', 'General Sessions Court (4)', 'Juvenile Court (1)', 'District Attorney (1)'] and all(g[1] for g in csg), 'the courts list groups people under each court\u2019s name and what it handles')
        ok('General Sessions races carry no party label, so those judges show NP' in ctext and csg[3][3] == 'One of its 5 seats isn\u2019t listed yet.', 'the courts list explains the NP letters and says which court has a seat it doesn\u2019t list yet')
        ok('Division I' in next(t for t in crows if 'J.B. Bennett' in t) and 'Circuit Court Judge' not in next(t for t in crows if 'J.B. Bennett' in t), 'a judge\u2019s row names the seat; the court\u2019s heading names the court')
        steel = await pg.locator('#sheet .mrow', has_text='Barry Steelman').inner_text()
        ok('(general)' in smith and '(primary)' not in smith and '(primary)' in steel, 'a nonpartisan Sessions judge\u2019s next election is its general; a partisan judge starts with a primary')
        await pg.locator('#sheet .mrow', has_text='Lila Statom').click(); await pg.wait_for_timeout(300)
        stt = await pg.locator('#sheet').inner_text(); stf = await pg.evaluate(FACTS)
        ok('Ronald Durby' in stt and stf.get('First appointed by') == 'Gov. Bill Haslam (R)', 'Judge Statom\u2019s details say why the governor, not the County Commission, appointed her')
        await pg.locator('#sheet .foot [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('#sheet .mrow', has_text='Barry Steelman').click(); await pg.wait_for_timeout(300)
        jt = await pg.locator('#sheet').inner_text(); jf = await pg.evaluate(FACTS)
        ok('Write to them' not in jt and 'discuss cases' in jt, 'a judge\u2019s details offer no message drafts')
        ok(jf.get('First elected') == '2006' and 'First appointed by' not in jf, 'a judge who first won the seat at the polls says the year')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        # The member list: a party letter and time in office for every commissioner, counted from each start date
        await pg.locator('.gnode[data-n="comm"]').click(); await pg.wait_for_timeout(250)
        cmh = await pg.locator('.mpanel .aplh').inner_text(); cmp = await pg.evaluate(ROWS)
        print('E commission, how each got the seat:', cmh, cmp)
        ok(cmh == 'How the 11 commissioners serving now first got their seats' and len(cmp) == 3 and cmp[0].endswith(' | Elected by voters') and len(cmp[0].split(' | ')[0].split(',')) == 8
           and cmp[1:] == ['Mackey | Appointed by the County Commission', 'Highlander, Smith | Appointed by the County Commission (Republican majority)'], 'the commission panel accounts for all 11 commissioners')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        cm_rows = await pg.evaluate("[...document.querySelectorAll('#sheet .mrow')].map(r => [r.querySelector('.pm b').textContent, r.querySelector('.pty').textContent, (r.querySelector('.ten b') || {}).textContent || '', r.textContent])")
        now = datetime.datetime.now(zoneinfo.ZoneInfo('America/New_York'))
        mk = ((now.year - 2006) * 12 + now.month - 3) // 12
        mack = next(r for r in cm_rows if r[0] == 'Warren Mackey'); get = next(r for r in cm_rows if r[0] == 'Katherlyn Geter')
        print('E commission:', len(cm_rows), 'members |', mack[1:3], '|', get[1:3])
        ok(len(cm_rows) == 11 and sorted(r[1] for r in cm_rows) == ['D'] * 5 + ['R'] * 6 and all(r[2] for r in cm_rows), 'the County Commission lists all 11 members, each with a party letter and time in office')
        ok(mack[1] == 'D' and mack[2] == f'{mk} yrs' and 'Since March 2006' in mack[3], 'time in office counts from the start date (Warren Mackey, since March 2006)')
        ok('also 2018 to 2022' in get[3] and re.fullmatch(r'\d+ (mo|yrs?)', get[2] or ''), 'an earlier stint is noted, and the time shown counts the current one')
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
        ok({k: sorted(v) for k, v in inside.items()} == {'leg': ['house', 'senate', 'speaker'], 'exec': ['cabinet', 'pres', 'vp'], 'jud': ['appeals', 'district', 'scotus']}, 'each branch frame holds its own three parts')
        fatt = await pg.evaluate(ATT)
        print('F attachments:', fatt)
        want_att = [['can veto bills', 'pres', 'leg'], ['can override a veto', 'leg', 'pres'], ['tries impeachments, approves treaties', 'senate', 'pres'], ['controls funding', 'leg', 'exec'], ['can impeach', 'house', 'pres'], ['can impeach judges', 'house', 'jud'], ['presides, breaks ties', 'vp', 'senate'], ['can pardon', 'pres', 'jud'], ['can strike down laws', 'jud', 'leg'], ['can rule against', 'jud', 'pres'], ['nominates judges', 'pres', 'jud'], ['confirms judges', 'senate', 'jud']]
        ok(all(w in fatt for w in want_att), 'every federal line starts at the office that holds the power: the veto at the President, impeachment at the House, the trial at the Senate, tie votes at the Vice President')
        geo = await pg.evaluate(VETO)
        print('F veto geometry:', geo)
        ok(geo['fromPres'] and geo['toFrame'] and geo['clearOfSenate'] > 20 and geo['fundToFrame'] and geo['fundClearOfPres'] > 20, 'the veto line leaves the President box itself and stops at the Congress frame, clear of the Senate; funding stops at the executive branch, clear of the President')
        flabs = await pg.evaluate("[...document.querySelectorAll('.glabels .wl')].map(e => e.textContent)")
        ok('nominates judges' in flabs and 'confirms judges' in flabs and 'presides, breaks ties' in flabs and 'elect (Electoral College)' in flabs, 'arrows show the president nominating judges, the Senate confirming them, and the vice president presiding over the Senate')
        pres = await pg.locator('.gnode[data-n="pres"]').inner_text(); vp = await pg.locator('.gnode[data-n="vp"]').inner_text(); fc = await pg.locator('.gnode[data-n="scotus"]').inner_text()
        print('F federal:', pres.replace('\n', ' | '), '/', vp.replace('\n', ' | '), '/', fc.replace('\n', ' | '))
        ok('1 R' in pres and '1 R' in vp and 'Named by' in fc and '6 R \u00b7 3 D' in fc, 'the federal map shows the president, the vice president, and the justices by the party of the president who named them')
        await pg.locator('.gframe[data-g="leg"] .gflab').click(); await pg.wait_for_timeout(300)
        ex = await pg.locator('.gframe[data-g="exec"] .gflab .rtags').inner_text(); jd = await pg.locator('.gframe[data-g="jud"] .gflab .rtags').inner_text()
        lp = await pg.locator('.mpanel').inner_text()
        print('F legislative tapped:', ex.replace('\n', ' / '), '|', jd.replace('\n', ' / '))
        pt = await pg.locator('.gnode[data-n="pres"] .rtags').inner_text()
        ok(await pg.locator('.gframe[data-g="leg"].on').count() == 1 and 'Congress: controls funding' in ex and 'can strike down' in jd and 'Congress: sets up the courts' in jd and 'can veto' in pt and 'Congress: can override a veto' in pt and 'What\u2019s in it' in lp, 'tapping Congress tags the President (veto, override), the executive branch (funding) and the courts (strike down, set up)')
        await pg.locator('.gnode[data-n="pres"]').click(); await pg.wait_for_timeout(300)
        hs = await pg.locator('.gnode[data-n="house"] .rtags').inner_text(); sc = await pg.locator('.gframe[data-g="jud"] .rtags').inner_text(); lg = await pg.locator('.gframe[data-g="leg"] .rtags').inner_text(); tg = await pg.evaluate(TAGS)
        lit = await pg.evaluate("[...document.querySelectorAll('.glabels .wl.on')].map(e => e.textContent)")
        print('F president tapped:', hs.replace('\n', ' / '), '|', sc.replace('\n', ' / '), '|', tg, '| lit', lit)
        ok('can impeach' in hs and 'President: can veto' in lg and 'can override a veto' in lg and 'can rule against' in sc and 'President: nominates judges' in sc and 'can pardon' in sc and tg['hit'] == 0 and tg['out'] == 0, 'tapping the President tags the House (impeach), Congress (veto, override) and the courts (nominate, pardon, rule against), with no overlap')
        ok(sorted(lit) == ['appoints', 'can impeach', 'can override a veto', 'can pardon', 'can rule against', 'can veto bills', 'controls funding', 'elect (Electoral College)', 'nominates judges', 'tries impeachments, approves treaties'], 'the President\u2019s own lines light up: veto, override, impeachment, trial, funding, courts')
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
        sap = await pg.evaluate(ROWS)
        print('F justices named by:', sap)
        ok(await pg.locator('.mpanel .aplh').inner_text() == 'Who named the 9 justices serving now' and sap == ['Thomas | Named by President George H. W. Bush (R) | Confirmed by a Democratic-led Senate', 'Roberts, Alito | Named by President George W. Bush (R) | Confirmed by a Republican-led Senate', 'Sotomayor, Kagan | Named by President Barack Obama (D) | Confirmed by a Democratic-led Senate', 'Gorsuch, Kavanaugh, Barrett | Named by President Donald J. Trump (R) | Confirmed by a Republican-led Senate', 'Jackson | Named by President Joe Biden (D) | Confirmed by a Democratic-led Senate'], 'the Supreme Court panel names all nine justices, with the president behind each and the party that led the Senate that confirmed them')
        await pg.locator('.mpanel [data-act="gnode"]').click(); await pg.wait_for_timeout(300)
        rob = (await pg.locator('#sheet .mrow', has_text='Roberts').inner_text()).replace('\xa0', ' '); tho = (await pg.locator('#sheet .mrow', has_text='Clarence Thomas').inner_text()).replace('\xa0', ' ')
        ok('Named by George W. Bush (R)\nConfirmed by an R-led Senate' in rob and 'Named by George H. W. Bush (R)\nConfirmed by a D-led Senate' in tho, 'each justice\u2019s row names the president and the party that led the Senate, on two short lines')
        kick = await pg.locator('#sheet .kick').first.inner_text()
        heads = await pg.evaluate("[...document.querySelectorAll('#sheet .pgh')].map(e => e.textContent.trim())")
        print('F justice groups:', heads, '| kicker', kick)
        ok(any('Named by a Republican president' in h and '(6)' in h for h in heads) and any('Named by a Democratic president' in h and '(3)' in h for h in heads), 'the justices are grouped by the party of the president who named them')
        jb = await pg.evaluate("[...document.querySelectorAll('#sheet .mrow .pty')].map(e => e.className.includes(' by') ? e.textContent : 'solid')")
        jkey = await pg.locator('#sheet', has_text='party of the president who nominated them').count()
        ok(kick == 'Federal government \u00b7 Judicial branch' and await pg.locator('#sheet .chk').count() == 0, 'a part\u2019s member list names its branch on top and holds only the people')
        ok(sorted(jb) == ['D'] * 3 + ['R'] * 6 and jkey == 1, 'justices get outlined letters for the party of the president who named them, with a note saying so')
        await pg.locator('#sheet .mrow', has_text='Elena Kagan').click(); await pg.wait_for_timeout(300)
        kt = (await pg.locator('#sheet').inner_text()).replace('\xa0', ' ')
        ok('President Barack Obama (D)' in kt and 'A Democratic-led Senate' in kt and '63\u201337' in kt and 'For life' in kt and 'Write to them' not in kt, 'a justice\u2019s details show who named them, the Senate that confirmed them, the vote and the life term')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.locator('.gframe[data-g="jud"] .gflab').click(); await pg.wait_for_timeout(300)
        bt = await pg.locator('.mpanel').inner_text()
        print('F branch panel:', bt.replace('\n', ' / ')[:300], '| member button', await pg.locator('.mpanel [data-act="gnode"]').count())
        ok('What\u2019s in it' in bt and 'Courts of appeals' in bt and 'How it\u2019s chosen' in bt, 'the branch\u2019s panel lists its parts and says how its judges are chosen')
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
        tb = await pg.evaluate("(() => { const b = document.getElementById('tabs'), r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [Math.round(r.top), Math.round(r.height), !!(e && e.closest('#tabs'))]; })()")
        print('H tab bar in full screen:', tb)
        ok(fsr[0] == 0 and fsr[1] == 0 and fsr[2] == 390 and fsr[3] == 844 and not tb[2] and fsr[4] and fsr[5] and vr > 700, 'Full screen covers the whole screen, tab bar included, with the map filling it')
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
        ta = await pg.evaluate("[...document.querySelectorAll('.gview')].map(v => [v.classList.contains('can-pan'), getComputedStyle(v).touchAction])")
        print('H map touch-action:', ta)
        ok(ta and all(t == ('none' if cp else 'pan-y') for cp, t in ta), 'a pinch on a map zooms the map, not the whole page, and a zoomed-in map pans under one finger')
        cdp = await pg.context.new_cdp_session(pg)
        for zsc in (2, 3):
            await cdp.send('Emulation.setPageScaleFactor', {'pageScaleFactor': zsc}); await pg.wait_for_timeout(400)
            zb = await pg.evaluate("(() => { const b = document.getElementById('tabs'), vv = visualViewport, r = b.getBoundingClientRect(); return [vv.scale, r.left - vv.offsetLeft, r.bottom - (vv.offsetTop + vv.height), r.width - vv.width, r.height * vv.scale]; })()")
            print('H tab bar zoomed in', zsc, zb)
            ok(zb[0] == zsc and abs(zb[1]) < 1.5 and abs(zb[2]) < 1.5 and abs(zb[3]) < 1.5 and 70 <= zb[4] <= 100, f'zoomed in {zsc}x, the tab bar stays across the bottom of the screen at its usual size')
        await pg.screenshot(path=f'{OUT}/zoomed-tabs.png')
        await cdp.send('Emulation.setPageScaleFactor', {'pageScaleFactor': 1}); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.getElementById('tabs').style.transform") == '', 'back at normal zoom the tab bar sits as before')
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
        ok(g['arrows'] == 15 and g['fits'] and g['labLab'] == 0 and g['labBox'] == 0 and g['s'] > 0.5, 'the map is redrawn and refitted when the screen size changes')
        await pg.locator('.gchk').click(); await pg.wait_for_timeout(300)
        hid = await pg.evaluate("[...document.querySelectorAll('.gwires path.c, .gwires .lane, .wpill')].every(p => getComputedStyle(p).display === 'none') && [...document.querySelectorAll('.wl.c')].every(l => getComputedStyle(l).display === 'none')")
        shown = await pg.evaluate("[...document.querySelectorAll('.gwires path.w')].every(p => getComputedStyle(p).display !== 'none')")
        ok(hid and shown and await pg.locator('.gchk[aria-pressed="false"]').count() == 1, 'the Checks button hides the dashed check lines and keeps who chooses whom')
        await pg.locator('.gchk').click(); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("[...document.querySelectorAll('.gwires path.c')].every(p => getComputedStyle(p).display !== 'none')"), 'tapping Checks again brings the check lines back')
        await b.close()
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')

asyncio.run(main())
