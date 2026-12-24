"""Assembles the web app from the hub's code plus the app-only parts, and a one-file preview for the Claude page."""
import json, re, sys
from pathlib import Path

# Paths are relative to this source folder: build/ holds the app code, data/ the content, and the app is written
# next to it (to pwa/ if that folder exists here, otherwise to the folder that holds this source folder).
SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC / 'data'))
from realdata import HUB, CIVIC

B = str(SRC / 'build') + '/'
OUT = str(SRC / 'pwa' if (SRC / 'pwa').is_dir() else SRC.parent) + '/'
(SRC / 'dist').mkdir(exist_ok=True)
PREVIEW_OUT = str(SRC / 'dist' / 'get-involved-chattanooga-app-preview.html')


def read(p):
    return open(B + p, encoding='utf-8').read()


def swap(text, old, new, count=1):
    n = text.count(old)
    if n != count:
        sys.exit(f'expected {count} of {old[:60]!r}, found {n}')
    return text.replace(old, new)


def js_json(obj):
    """JSON that is safe inside a <script> element."""
    return json.dumps(obj, ensure_ascii=False, indent=1).replace('</', '<\\/')


head = read('p1-head.html')
css = head.split('<style id="css">\n', 1)[1].split('\n</style>', 1)[0]
css = re.sub(r'claude-header\{[^}]*\}', '.bar{display:flex;align-items:center;gap:8px;min-height:64px}', css)
css = swap(css, '.band{background:var(--band);color:#fff;padding-bottom:26px}', '.band{background:var(--band);color:#fff;padding-top:env(safe-area-inset-top,0px);padding-bottom:26px}')
css = swap(css, '.wrap{max-width:1240px;margin-inline:auto;padding-inline:max(18px,4vw)}', '.wrap{max-width:1240px;margin-inline:auto;padding-left:max(18px,4vw,env(safe-area-inset-left,0px));padding-right:max(18px,4vw,env(safe-area-inset-right,0px))}')
css = swap(css, 'grid-template-columns:repeat(4,minmax(0,1fr))', 'grid-template-columns:repeat(5,minmax(0,1fr))')
# Days outside the month: muted but readable, instead of faded to 40% (which failed contrast).
css = swap(css, '.cell.out{opacity:.4}', '.cell.out{background:transparent;color:var(--mute);box-shadow:inset 0 0 0 1px var(--line)}')
css += '''
body{-webkit-tap-highlight-color:transparent}
.lnk{background:none;border:0;padding:0 4px;min-height:44px;color:var(--brand);font-weight:700;font-size:inherit;text-decoration:underline;cursor:pointer}
.status{margin-top:26px}
.howto{padding-left:24px;display:grid;gap:12px;font-size:18px;margin:8px 0 18px}
.org{border-top:2px solid var(--line);padding-top:24px;margin-top:40px}
.issues{margin:6px 0 0;padding-left:22px;color:var(--warn);font-weight:600;display:grid;gap:6px}
@media(max-width:899px){.tabs{gap:2px;padding-left:4px;padding-right:4px}.tabs a{font-size:14.5px;padding:0 2px;border-radius:14px}.tabs svg{width:26px;height:26px}}
@media(max-width:359px){.tabs a{font-size:13.5px;font-stretch:94%}}
/* Purple header: full on Events, a slim bar everywhere else. */
.band.slim{padding-bottom:2px}.band.slim .bandin{display:none}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.seg{display:inline-grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:20px 0 4px;border-radius:16px;background:var(--panel)}
.seg a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:12px;color:var(--ink);text-decoration:none;font-weight:700;font-size:17px}
.seg a[aria-current=true]{background:var(--ink);color:var(--bg)}
.seg svg{width:22px;height:22px}
.suggest{margin-top:24px;padding:16px 18px;border-radius:18px;background:var(--panel)}.suggest p{margin:0 0 10px}
.when2{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.series .small{margin:8px 0 0}.series .btns{margin-top:10px}
/* Sources and report links: full-size tap targets, gathered at the end of a page or sheet. */
.srcs{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 4px}
.srcl{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:4px 14px;border-radius:12px;border:0;background:var(--panel);color:var(--ink);font:inherit;font-size:15px;font-weight:600;line-height:1.25;text-decoration:none;text-align:left;cursor:pointer}
.srcl svg{width:20px;height:20px;color:var(--mute)}
details .srcs{margin-top:6px}
.checked{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;color:var(--mute);margin:12px 0 0}.checked svg{width:20px;height:20px}
/* Officials: one fold per level in the full list. */
.olv{background:var(--panel);border-radius:18px;margin-bottom:10px}
.olv>summary{padding:6px 18px;min-height:64px;font-size:19px;font-weight:800;border-left:7px solid var(--lvc,var(--brand));border-radius:18px}
.olv>summary span{flex:1}.olv>summary small{font-weight:600;color:var(--mute);font-size:15px}
.olv>.grid{padding:4px 12px 14px}.olv .ocard{background:var(--bg)}
.lv-school{--lvc:#3a9e4f}
/* Learn: jump menu and quiz. */
.jump{margin:14px 0 6px}.jump .kick{margin-bottom:8px}
.jlinks{display:flex;flex-wrap:wrap;gap:8px}
.jl{min-height:44px;padding:4px 14px;border-radius:999px;border:0;background:var(--bg);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer;box-shadow:inset 0 0 0 2px var(--line)}
/* Jump targets: the tab bar sits at the bottom on phones, so only a small gap is needed there. */
@media(max-width:899px){html{scroll-padding-top:14px}}
[tabindex="-1"]:focus{outline:0}
.qtop{display:flex;justify-content:space-between;gap:10px}
.qq{font-size:23px;line-height:1.25;margin:4px 0 14px}
.qopts{display:grid;gap:10px}
.qopt{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;width:100%;min-height:60px;padding:12px 16px;border-radius:16px;border:0;background:var(--panel);color:var(--ink);font:inherit;font-size:18px;font-weight:600;line-height:1.3;text-align:left;cursor:pointer;box-shadow:inset 0 0 0 2px var(--line)}
.qopt span{flex:1 1 60%}.qopt small{font-size:14px;font-weight:800}
.qopt.right{background:light-dark(#d7f3e3,#174a31);color:light-dark(#0d4d2c,#b9f0d0);box-shadow:inset 0 0 0 3px light-dark(#1f8a4c,#5fd394)}
.qopt.wrong{background:light-dark(#fde2e1,#5a1d1d);color:light-dark(#8a1c17,#ffc9c5);box-shadow:inset 0 0 0 3px light-dark(#c0392b,#ff8a80)}
.qopt.dim{color:var(--mute)}.qopt[aria-disabled=true]{cursor:default}
.qwhy{margin-top:14px;padding:16px 18px;border-radius:18px;background:var(--panel2)}.qwhy p{margin:0 0 4px}
/* Vote: poll work and who's running. */
.pollw{background:var(--panel);border-radius:22px;padding:18px}.pollw h3{margin-bottom:8px}
.crace{background:var(--panel);border-radius:16px;padding:12px 14px;margin-bottom:10px}.crace .ttl{font-weight:800;margin:0 0 4px}
.cand{display:flex;gap:12px;align-items:center;margin:10px 0 0}.cand>span:last-child{display:grid}.cand small{color:var(--mute);font-size:15px}.cand .lnk{padding-left:0;justify-self:start;min-height:44px}
.cand .pty{width:40px;height:40px;font-size:14px}
.draft{background:var(--panel);border-radius:16px;padding:0 14px;margin-bottom:10px}
.draft>summary span{display:inline-flex;align-items:center;gap:10px}.draft>summary svg{width:22px;height:22px;color:var(--brand)}
.draft .fld{margin-bottom:10px}.draft .btns{padding-bottom:14px}.draft textarea{font-size:16px}
.lvchips{margin:12px 0 6px;flex-wrap:wrap;overflow:visible}
.glg{background:var(--panel);border-radius:16px;margin-bottom:10px}
.glg>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px;padding:6px 16px;font-weight:800;font-size:18px;cursor:pointer;list-style:none;border-left:7px solid var(--lvc);border-radius:16px}
.glg>summary::-webkit-details-marker{display:none}
.glg>summary small{font-weight:600;color:var(--mute);font-size:15px}

.glg .glist{padding:4px 12px 14px}.glg .gl-row{background:var(--bg)}
.lp{flex-direction:row!important;align-items:center!important;justify-content:space-between;gap:10px}.lp span{display:grid}.lp svg{flex:none;color:var(--mute)}
.lv-overview,.lv-words{--lvc:var(--brand)}.lv-city{--lvc:#0f9d8a}.lv-county{--lvc:#c98a00}.lv-state{--lvc:#6b3fd8}.lv-federal{--lvc:#2f7fd6}
.lvhead{border-radius:var(--r);padding:18px 18px 16px;margin:14px 0 6px;background:var(--panel);border-left:7px solid var(--lvc)}
.lvhead .big{font-size:25px;margin:0 0 6px}.lvhead .lede{margin:0}
.lb h3{margin-bottom:10px}
.layers{display:grid;gap:10px}
.layer{background:var(--panel);border-radius:18px;padding:14px 16px;border-left:7px solid var(--lvc)}
.layer h4{margin:0 0 2px;font-size:19px}.layer p{margin:2px 0}
.lp{display:flex;flex-direction:column;align-items:flex-start;width:100%;min-height:56px;text-align:left;background:var(--bg);border:0;border-radius:12px;padding:10px 14px;margin-top:8px;font:inherit;color:var(--ink);cursor:pointer}
.lp small{color:var(--mute);font-size:15px}
.glist{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.gl-row{display:grid;gap:2px;align-content:start;background:var(--panel);border:0;border-radius:14px;padding:12px 14px;font:inherit;color:var(--ink);text-align:left}
button.gl-row{cursor:pointer;box-shadow:inset 0 0 0 2px var(--line)}
.gl-row span{font-size:15px;color:var(--mute)}.gl-row .gnext{color:var(--ink);font-weight:700}
.wlist{display:grid;gap:10px}
.wrow{background:var(--panel);border-radius:14px;padding:12px 14px}
.wrow div{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}.wrow b{font-size:17px}
.wrow p{margin:6px 0 0}
.llist{padding-left:22px;display:grid;gap:12px;margin:6px 0}
.lsteps{list-style:none;counter-reset:st;padding:0;display:grid;gap:12px;margin:6px 0}
.lsteps li{counter-increment:st;display:grid;grid-template-columns:38px 1fr;gap:12px;align-items:start}
.lsteps li::before{content:counter(st);display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--brand);color:#fff;font-weight:800;font-size:17px}
.after{font-weight:700;margin-top:12px}
.facts{display:grid;gap:8px;margin:6px 0;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))}
.facts div{background:var(--panel);border-radius:14px;padding:10px 14px}
.facts dt{font-size:14px;font-weight:700;color:var(--mute)}.facts dd{margin:2px 0 0;font-weight:600}
.ck{display:grid;gap:8px}
.ckrow{background:var(--panel);border-radius:14px;padding:12px 14px;display:grid;gap:6px}
.ckrow b{font-size:17px}.ckrow small{display:block;font-size:13px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.3px}
.branches{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.branch{background:var(--panel);border-radius:var(--r);padding:16px 18px;border-top:7px solid var(--lvc,var(--brand))}
.branch h4{font-size:21px;margin:2px 0 6px}.branch p{margin:6px 0}.branch .who{font-weight:600}.branch .lnk{padding-left:0}
.flow{display:grid;gap:10px}
.frow{background:var(--panel);border-radius:16px;padding:12px 14px}
.fby{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-weight:800;font-size:17px}.fby svg{width:20px;height:20px;color:var(--brand)}
.fpicks{display:flex;flex-wrap:wrap;gap:8px}
.fpick{display:flex;flex-direction:column;align-items:flex-start;min-height:48px;background:var(--bg);border:0;border-radius:12px;padding:8px 12px;font:inherit;color:var(--ink);text-align:left}
button.fpick{cursor:pointer;box-shadow:inset 0 0 0 2px var(--line)}
.fpick small{color:var(--mute);font-size:14px}.fpick .nm{color:var(--brand);font-weight:700}
.lnk svg{width:20px;height:20px;vertical-align:-4px;margin-right:6px}
.pill.going{background:light-dark(#d7f3e3,#174a31);color:light-dark(#0d4d2c,#b9f0d0)}
.pill.rep{background:transparent;box-shadow:inset 0 0 0 2px var(--line);color:var(--mute)}
.small{font-size:15px}
.src{font-size:15px;color:var(--mute);margin-top:16px}
.btn[disabled]{opacity:.6;cursor:progress}
.newhere{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:var(--r);background:var(--accent);color:var(--on-accent);text-decoration:none;margin:14px 0 18px}
.newhere span{display:grid;gap:2px;flex:1}.newhere small{font-size:15px;font-weight:500}.newhere b{font-size:18px}
.mybox{background:var(--panel);border-radius:22px;padding:20px 18px}
.mybox .look{margin-top:14px}
.myd{display:grid;gap:10px;margin:12px 0;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}
.myd div{background:var(--bg);border-radius:14px;padding:10px 14px}
.card .myd div{background:var(--panel)}
.myd dt{font-size:14px;font-weight:700;color:var(--mute)}.myd dd{margin:0;font-weight:700;font-size:17px}
.pick{border-top:2px solid var(--line);margin-top:20px;padding-top:18px}
.pick h3{font-size:20px}
.fld small{font-weight:500;color:var(--mute)}
.lvl{font-size:16px;color:var(--mute);margin:18px 0 8px}
.seat{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:64px;text-align:left;border:0;border-radius:16px;background:var(--panel);color:var(--ink);padding:12px 16px;margin-bottom:8px;cursor:pointer;font:inherit}
.seat span{display:grid}.seat small{color:var(--mute);font-size:15px}
.elec{background:var(--panel);border-radius:var(--r);padding:18px;margin-bottom:12px}
.elec.past{background:transparent;box-shadow:inset 0 0 0 2px var(--line)}
.eh{display:flex;gap:14px;align-items:flex-start}
.eh h4{font-size:19px;margin:0 0 2px}
.edate{flex:none;display:grid;place-items:center;width:64px;min-height:64px;border-radius:16px;background:var(--brand);color:var(--on-brand);line-height:1.1;text-align:center}
.edate b{font-size:17px}.edate small{font-size:14px;font-weight:600}
.past .edate{background:var(--panel2);color:var(--ink)}
.kd{list-style:none;padding:0;margin:14px 0 4px;display:grid;gap:8px}
.kd li{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:8px}
.kd li.done{color:var(--mute);text-decoration:line-through}
.pastbox summary{font-size:20px}
.pastbox .elec{margin-top:12px}
.ocard{display:flex;gap:14px;align-items:flex-start;width:100%;text-align:left;border:0;border-radius:var(--r);background:var(--panel);color:var(--ink);padding:16px;cursor:pointer;font:inherit}
.ob{display:grid;gap:3px}.ob b{font-size:18px}.ob small{color:var(--mute);font-size:15px}.ob .pill{justify-self:start;margin-top:4px}
.pty{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-weight:800;font-size:15px;background:var(--panel2);color:var(--ink)}
.pty.lg{width:56px;height:56px;font-size:18px}
.pty.pR{background:#b3202f;color:#fff}.pty.pD{background:#1f5fbf;color:#fff}.pty.pI{background:#6b4fbb;color:#fff}.pty.pN{background:#5b6b82;color:#fff}
.card .lede{font-size:18px}
.search input:focus{outline:0}
.etable{width:100%;border-collapse:collapse;font-size:16px;line-height:1.4;border:1px solid var(--line);border-radius:14px;overflow:hidden}
.etable th,.etable td{border:1px solid var(--line);padding:12px 10px;text-align:left;vertical-align:top}
.etable th{background:var(--panel);color:var(--mute);font-weight:600}
.etable th:nth-child(1){width:24%}.etable th:nth-child(2){width:30%}
.etable tbody tr{cursor:pointer}
.etable tbody tr:hover td,.etable tbody tr:focus td{background:var(--panel)}
.etable .pill{margin-top:6px;font-size:13px}
.scroll{overflow-x:auto}
.nextel{display:grid;gap:6px;width:100%;text-align:left;border:0;border-radius:22px;background:var(--panel);color:var(--ink);padding:18px;margin:6px 0 18px;cursor:pointer;font:inherit}
.nextel .big{font-size:24px;font-weight:800;line-height:1.15}
.nextel .lnk{display:inline-flex;align-items:center;gap:4px;padding:0;min-height:auto;text-decoration:none}
.nextel .badges,.ob .badges{display:flex;flex-wrap:wrap;gap:6px}
.shead .edate{width:56px;min-height:56px}
'''
open(OUT + 'styles.css', 'w', encoding='utf-8').write('@font-face{font-family:"Archivo";src:url(fonts/archivo-variable.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}\n' + css)

p3 = read('p3-js1.js')
p3 = swap(p3, '<script id="app-js">\n', '')
p3 = swap(p3, '<claude-header id="bar">', '<div class="bar" id="bar">')
p3 = swap(p3, '</claude-header>', '</div>')
p3 = re.sub(r"const HEAD_LINKS = .*\n", '', p3)
p4 = read('p4-js2.js')
p4 = swap(p4, 'let ART = null, DL = null, USER = null, CAN = false, saving = false;', 'const CAN = false;\nlet saving = false;')
p4, nt = re.subn(r"  \$\('tools'\)\.innerHTML = \(CAN \?.*\n", "  $('tools').innerHTML = installBtn() + avatarBtn();\n", p4)
if nt != 1:
    sys.exit('tools line not found')
p4 = swap(p4, "return h + '</aside></div>';", "return h + '</aside></div>' + statusLine();")
app = "/* Local groups hub: schedule engine, views, elections, officials and Google Sheet loading. */\n" + p3 + p4 + read('p4b-civic.js') + read('p4c-learn.js') + read('p4d-home.js') + read('p4e-maps.js') + read('p5pwa.js') + read('p6pwa.js')
if 'installBtn()' not in app or '</script' in app or 'claude-header' in app:
    sys.exit('assembly check failed')
open(OUT + 'app.js', 'w', encoding='utf-8').write(app)

DESC = 'Meetings from local political and civic groups, upcoming elections, voting rules and a directory of city, county and state officials for Chattanooga and Hamilton County.'
data = (f'<script type="application/json" id="hub-data">\n{js_json(HUB)}\n</script>\n'
        f'<script type="application/json" id="civic-data">\n{js_json(CIVIC)}\n</script>')
index = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Get involved</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#4b2bd6">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="64x64" href="icons/favicon-64.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Get involved">
<link rel="preload" href="fonts/archivo-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<div id="app"><noscript>This app needs JavaScript to show the schedule.</noscript></div>
<!-- Built-in schedule and civic info, gathered {CIVIC["asOf"]}. The Google Sheet in config.js replaces it once it has real rows. -->
{data}
<script src="config.js"></script>
<script src="app.js"></script>
</body>
</html>
'''
open(OUT + 'index.html', 'w', encoding='utf-8').write(index)

# One-file preview for the Claude page: same code, no sheet, no offline worker, Google Fonts instead of the bundled font.
# It links to the online version, whose address comes from config.js.
import json, re as _re
_m = _re.search(r"^\s*site:\s*'([^']*)'", open(OUT + 'config.js', encoding='utf-8').read(), _re.M)
SITE = _m.group(1).strip() if _m else ''
preview = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Local political groups hub</title>
<meta name="claude:search" content="A mobile app for getting involved in Chattanooga and Hamilton County politics. It lists meetings from party, civic and government groups, upcoming elections with reminders, Tennessee voting rules, and a directory of city, county and state officials. Purple header, large tap targets, five tabs at the bottom.">
<meta name="theme-color" content="#4b2bd6">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>
<div id="app"><noscript>This page needs JavaScript to show the schedule.</noscript></div>
{data}
<script>window.HUB_CONFIG = {{sheet: '', preview: true, site: {json.dumps(SITE)}}};</script>
<script>
{app}
</script>
</body>
</html>
'''
open(PREVIEW_OUT, 'w', encoding='utf-8').write(preview)

# One-file copy for testing in any browser: the full app (live sheet, address lookup, reminders) with the font and
# icons built in. It needs no server, but it can't be installed or work offline; that takes the folder version.
import base64
b64 = lambda path: base64.b64encode(open(OUT + path, 'rb').read()).decode()
config = open(OUT + 'config.js', encoding='utf-8').read()
single = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Get involved</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#4b2bd6">
<link rel="icon" type="image/png" href="data:image/png;base64,{b64('icons/favicon-64.png')}">
<link rel="apple-touch-icon" href="data:image/png;base64,{b64('icons/apple-touch-icon.png')}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Get involved">
<style>
@font-face{{font-family:"Archivo";src:url(data:font/woff2;base64,{b64('fonts/archivo-variable.woff2')}) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}}
{css}
</style>
</head>
<body>
<div id="app"><noscript>This app needs JavaScript to show the schedule.</noscript></div>
<!-- One-file test copy, built {CIVIC["asOf"]}. It reads the Google Sheet in the settings below when online, and shows this built-in copy otherwise. -->
{data}
<script>
{config}
window.HUB_CONFIG.single = true;
</script>
<script>
{app}
</script>
</body>
</html>
'''
SINGLE_OUT = str(SRC / 'dist' / 'get-involved-chattanooga-app-full-test.html')
open(SINGLE_OUT, 'w', encoding='utf-8').write(single)
print('built', len(css), len(app), len(index), len(preview), len(single))
