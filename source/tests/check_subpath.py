"""Serve the app from a subfolder, the way GitHub Pages serves a project site
(https://NAME.github.io/get-involved/), and check that it loads, installs its
offline copy for that folder only, finds its manifest and icons, and still opens offline.

Usage: python3 tests/check_subpath.py <app folder> [folder name]
"""
import asyncio, functools, http.server, json, os, shutil, sys, tempfile, threading, urllib.parse
from playwright.async_api import async_playwright

APP = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'pwa')
SUB = sys.argv[2] if len(sys.argv) > 2 else 'get-involved'
ROOT = tempfile.mkdtemp(prefix='subpath-')
shutil.copytree(APP, os.path.join(ROOT, SUB))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8771), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://localhost:8771/{SUB}/'
FAILS, ERRORS = [], []


def ok(cond, what):
    print(('ok   ' if cond else 'FAIL ') + what)
    if not cond:
        FAILS.append(what)


async def main():
    async with async_playwright() as p:
        exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York')
        await ctx.route('https://**/*', lambda r: r.abort())  # no outside sites here: the app falls back to its built-in data
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: ERRORS.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_timeout(1200)
        ok(await pg.locator('nav a, .tabs a').count() >= 5, 'app renders from the subfolder')
        scope = await pg.evaluate("navigator.serviceWorker.ready.then(r => r.scope)")
        ok(scope == BASE, f'offline copy covers only the app folder ({scope})')
        man = await pg.evaluate("""async () => { const l = document.querySelector('link[rel=manifest]'); const u = new URL(l.getAttribute('href'), location.href);
            const m = await (await fetch(u)).json(); const icons = [];
            for (const i of m.icons) { const r = await fetch(new URL(i.src, u)); icons.push([i.src, r.status]); }
            return {start: new URL(m.start_url, u).href, scope: new URL(m.scope, u).href, icons,
                    touch: (await fetch(new URL(document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'), location.href))).status}; }""")
        print('   manifest:', json.dumps(man))
        ok(man['start'] == BASE and man['scope'] == BASE, 'manifest start and scope are the app folder')
        ok(all(s == 200 for _, s in man['icons']) and man['touch'] == 200, 'all icons load')
        await pg.wait_for_timeout(800)
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_timeout(1000)
        ok(await pg.locator('nav a, .tabs a').count() >= 5, 'opens offline from the saved copy')
        await pg.goto(BASE + '#vote'); await pg.wait_for_timeout(600)
        ok('vote' in (await pg.locator('main, #app').first.inner_text()).lower(), 'Vote tab opens offline')
        await ctx.set_offline(False)
        await b.close()
    print('FAILS:', FAILS or 'none')
    print('ERRORS:', ERRORS or 'none')


asyncio.run(main())
srv.shutdown()
shutil.rmtree(ROOT, ignore_errors=True)
