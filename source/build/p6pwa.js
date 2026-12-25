
/* ---------- toast, calendar file, copy ---------- */
let toastT = 0, toastFn = null;
function toast(msg, act, fn) {
  const el = $('toast');
  clearTimeout(toastT);
  toastFn = fn || null;
  el.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button" data-act="toast">${esc(act)}</button>` : ''}`;
  el.hidden = false;
  toastT = setTimeout(() => { el.hidden = true; toastFn = null; }, act ? 12000 : 4500);
}
const slug = s => tv(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
let DL = null;
try { if (window.claude && typeof window.claude.use === 'function') Promise.resolve(window.claude.use('downloads')).then(d => { DL = d || null; }, () => {}); } catch (e) {}
async function saveFile(text, name, done) {
  if (DL) {
    try { await DL.save({filename: name, data: text}); toast(done); return; }
    catch (x) { if (x && x.code === 'declined') return; }
  }
  if (PREVIEW) { toast('Calendar files download in the online version of the app. Use Google Calendar here instead.'); return; }
  const url = URL.createObjectURL(new Blob([text], {type: 'text/calendar;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast(done);
}
const saveIcs = (list, name, alarms) => saveFile(icsFor(list, alarms), name, alarms && alarms.length ? (list.length > 1 ? `Calendar file ready with ${list.length} dates. Open it to add them with alerts.` : 'Calendar file ready. Open it to add the event with alerts.') : 'Calendar file ready. Open it to add the event.');
function remindElection(e) {
  const t = today(), kd = keyDates(e), posted = kd.length > 1, desc = e.name + (e.ballot ? '\n\n' + e.ballot : '') + (e.src ? '\n\n' + e.src : '');
  let items = kd.filter(k => (k.d2 || k.d) >= t).map(k => ({
    uid: e.id + '-' + k.k, d: k.d, d2: k.d2 || '', desc,
    title: k.k === 'day' ? 'Election Day: ' + e.name : k.k === 'early' ? 'Early voting: ' + e.name : k.k === 'register' ? 'Last day to register to vote' : 'Last day to ask for a mail ballot',
    alarms: k.k === 'day' ? (posted ? ['-PT15H', 'PT8H'] : ['-P20D', '-PT15H', 'PT8H']) : k.k === 'early' ? ['-PT15H'] : ['-P6DT15H', '-PT15H']}));
  const check = addDays(e.date, -35);
  if (!posted && check >= t) items.unshift({uid: e.id + '-check', d: check, desc: 'Registration closes 30 days before Election Day. Check yours at GoVoteTN.gov.\n\n' + desc, title: 'Check your voter registration: ' + e.name, alarms: ['PT9H']});
  if (items.length) saveFile(icsDays(items), slug(e.name + '-' + e.date) + '.ics', 'Calendar file ready. Open it to add the dates with alerts.');
}
/* Copy text: the clipboard where the page may use it, the older copy command where it can't, and a box to copy by hand if both are blocked. */
async function copyText(text, done) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); toast(done); return true; } } catch (e) {}
  try {
    const ta = document.createElement('textarea'), back = document.activeElement;
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
    (document.querySelector('.card') || document.body).appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy'); ta.remove();
    if (back && back.focus) back.focus({preventScroll: true});
    if (ok) { toast(done); return true; }
  } catch (e) {}
  openSheet({kind: 'copy', text});
  return false;
}
/* Mail links and other apps. Tests replace window.__hubOpen to see the address. */
const openExternal = u => (typeof window.__hubOpen === 'function' ? window.__hubOpen : x => { location.href = x; })(u);
const fromFile = () => !/^https?:$/.test(location.protocol);
/* Previews and downloaded copies can't reach the sheet or the address lookup, so they point to the online version. */
const SITE = (u => /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '')(String((window.HUB_CONFIG || {}).site || '').trim());
const walled = () => !!SITE && (PREVIEW || fromFile());
const siteBtn = () => walled() ? `<div class="btns"><a class="btn pri" href="${esc(SITE)}" target="_blank" rel="noopener">${ICON.link}Open the online version</a></div>` : '';
const siteNote = () => walled() ? `<p class="sitenote">${PREVIEW ? 'This preview uses built-in data and can\u2019t look up addresses.' : 'This downloaded copy can\u2019t read the live sheet or look up addresses.'} <a href="${esc(SITE)}" target="_blank" rel="noopener">Open the online version</a></p>` : '';
async function shareOcc(o) {
  const text = shareText(o), url = shareUrl(o);
  if (navigator.share && !PREVIEW) {
    try { await navigator.share({title: calTitle(o), text, url}); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  copyText(text + (url ? ' ' + url : ''), 'Copied. Paste it into a text to a friend.');
}

/* ---------- interaction ---------- */
function rerender(a) {
  const had = document.activeElement === a, d = a.dataset;
  const q = `[data-act="${d.act}"]` + (d.id ? `[data-id="${CSS.escape(d.id)}"]` : '') + (d.tag ? `[data-tag="${CSS.escape(d.tag)}"]` : '') + (d.d ? `[data-d="${d.d}"]` : '');
  render();
  if (had) { const n = document.querySelector(q); if (n) n.focus({preventScroll: true}); }
}
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') { closeSheet(); return; }
  /* A link inside a sheet takes the sheet's place in history, so Back from the new page returns to the page under the sheet. */
  const ln = e.target.closest('#sheet a[href^="#"]');
  if (ln && S.sheet && !ln.closest('[data-act]')) {
    e.preventDefault();
    const href = ln.getAttribute('href');
    S.sheet = null; renderSheet();
    try { if (history.state && history.state.hubSheet) history.replaceState(null, '', href); else history.pushState(null, '', href); } catch (x) { location.hash = href; return; }
    onHash();
    return;
  }
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act, id = a.dataset.id;
  if (act === 'occ') openSheet({kind: 'occ', ev: a.dataset.ev, key: a.dataset.key});
  else if (act === 'close') closeSheet();
  else if (act === 'close-go') { S.sheet = null; renderSheet(); }
  else if (act === 'help') openSheet({kind: 'help', id});
  else if (act === 'addcal') openSheet({kind: 'addcal', ev: a.dataset.ev, key: a.dataset.key});
  else if (act === 'omore') { const c = a.closest('.card'), m = c && c.querySelector('.omore'); if (m) { m.hidden = !m.hidden; a.setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) m.scrollIntoView({block: 'nearest'}); } }
  else if (act === 'went' || act === 'notwent') {
    const ev = evById(a.dataset.ev), o = ev && occAt(ev, a.dataset.key);
    if (o) { const k = planKey(o), pk = passKind(grp(ev.group)); if (act === 'went') { addStamp(pk, k); toast('Stamped: ' + passLabel(pk) + '.'); } else { PASS.done.push(k); savePass(); } render(); }
  }
  else if (act === 'stamp') openSheet({kind: 'stamp', id});
  else if (act === 'stampadd') { addStamp(id); renderSheet(); render(); toast('Stamped: ' + passLabel(id) + '.'); }
  else if (act === 'stampdel') { PASS.n[id] = Math.max(0, (+PASS.n[id] || 0) - 1); savePass(); renderSheet(); render(); }
  else if (act === 'setup') openSheet({kind: 'setup', step: 1});
  else if (act === 'setnext') {
    const st = (S.sheet && S.sheet.step) || 1;
    if (st === 1 && id === 'look') { const el = $('su-addr'), v = el ? tv(el.value) : ''; if (v) { S.addr = v; runLookup(v); } }
    S.sheet = {kind: 'setup', step: Math.min(3, st + 1)}; renderSheet();
  }
  else if (act === 'supick') { const t = a.dataset.tag, i = S.picks.indexOf(t); if (i < 0) S.picks.push(t); else S.picks.splice(i, 1); put(LS, 'hub.picks', S.picks); renderSheet(); render(); }
  else if (act === 'setdone' || act === 'setskip') { put(LS, 'hub.setup', 1); closeSheet(); render(); }
  else if (act === 'forget') { if (a.dataset.sure !== '1') { a.dataset.sure = '1'; a.textContent = 'Tap again to forget everything'; return; } forgetAll(); }
  else if (act === 'orgtools') { put(LS, 'hub.orgtools', !get(LS, 'hub.orgtools', false)); rerender(a); }
  else if (act === 'fall') { S.f.g = []; saveF(); rerender(a); }
  else if (act === 'fg') { const i = S.f.g.indexOf(id); if (i < 0) S.f.g.push(id); else S.f.g.splice(i, 1); saveF(); rerender(a); }
  else if (act === 'ffirst') { S.f.first = !S.f.first; saveF(); rerender(a); }
  else if (act === 'fmine') { S.f.mine = !S.f.mine; saveF(); rerender(a); }
  else if (act === 'fclear') { S.f = {g: [], first: false, mine: false}; saveF(); render(); }
  else if (act === 'more') { S.more++; render(); }
  else if (act === 'mprev' || act === 'mnext' || act === 'mtoday') {
    const t = today(), cur = /^\d{4}-\d{2}$/.test(S.cal) ? S.cal : t.slice(0, 7);
    let y = +cur.slice(0, 4), m = +cur.slice(5, 7);
    if (act === 'mtoday') { S.cal = t.slice(0, 7); S.sel = t; }
    else { m += act === 'mnext' ? 1 : -1; if (m > 12) { m = 1; y++; } if (m < 1) { m = 12; y--; } S.cal = y + '-' + p2(m); S.sel = S.cal + '-01'; }
    rerender(a);
  }
  else if (act === 'day') { S.sel = a.dataset.d; if (S.sel.slice(0, 7) !== S.cal) S.cal = S.sel.slice(0, 7); rerender(a); }
  else if (act === 'group') { if (!e.target.closest('a,button')) location.hash = 'group-' + id; }
  else if (act === 'follow') { const i = FOLLOW.indexOf(id); if (i < 0) FOLLOW.push(id); else FOLLOW.splice(i, 1); put(LS, 'hub.follow', FOLLOW); rerender(a); if (S.sheet) renderSheet(); toast(i < 0 ? 'Following. Its meetings show on your Home screen.' : 'Unfollowed.'); }
  else if (act === 'pick') { const t = a.dataset.tag, i = S.picks.indexOf(t); if (i < 0) S.picks.push(t); else S.picks.splice(i, 1); put(LS, 'hub.picks', S.picks); rerender(a); }
  else if (act === 'copy') {
    const ev = evById(a.dataset.ev), o = ev && occAt(ev, a.dataset.key);
    if (o) copyText(detailsText(o), 'Copied. Paste it in a text or your calendar.');
  }
  else if (act === 'ics') { const ev = evById(a.dataset.ev), o = ev && occAt(ev, a.dataset.key); if (o) saveIcs([o], slug(ev.title + '-' + o.date) + '.ics'); }
  else if (act === 'remind' || act === 'remind-all') {
    const ev = evById(a.dataset.ev), list = ev ? remindList(ev, a.dataset.key, act === 'remind-all') : [];
    if (list.length) { saveIcs(list, slug(ev.title + (act === 'remind-all' ? '-every-date' : '-' + list[0].date)) + '.ics', ALERTS); noteRem(ev.id, a.dataset.key, act === 'remind-all'); }
    else toast('No upcoming dates to add.');
  }
  else if (act === 'going') {
    const ev = evById(a.dataset.ev), o = ev && occAt(ev, a.dataset.key);
    if (o) { const on = toggleGoing(o); renderSheet(); render(); toast(on ? 'Added to your plan. It shows on your Home screen and profile.' : 'Removed from your plan.'); }
  }
  else if (act === 'share') { const ev = evById(a.dataset.ev), o = ev && occAt(ev, a.dataset.key); if (o) shareOcc(o); }
  else if (act === 'fplan') { S.f.plan = !S.f.plan; saveF(); rerender(a); }
  else if (act === 'off') openSheet({kind: 'off', id, from: a.dataset.from || ''});
  else if (act === 'mnode') { S.msel = S.msel || {}; const m = a.dataset.map; S.msel[m] = S.msel[m] === id && !a.classList.contains('chk') ? '' : id; render(); if (a.classList.contains('chk')) mapReveal(m, S.msel[m]); }
  else if (act === 'mclear') { S.msel = S.msel || {}; S.msel[a.dataset.map] = ''; render(); }
  /* A piece of the big-picture map: open that layer's map with the piece picked. */
  else if (act === 'mjump') { if (a.dataset.close) closeSheet(); const m = a.dataset.map; S.msel = S.msel || {}; S.msel[m] = id; S.lv = a.dataset.lv || m; render(); mapReveal(m, id); }
  else if (act === 'mzoom') mapZoom(a);
  else if (act === 'mchk') { S.mchk = S.mchk === false; render(); }
  else if (act === 'mfs') mapFs(!MAPFS);
  else if (act === 'gnode') openSheet({kind: 'gnode', map: a.dataset.map, id, from: a.dataset.from || ''});
  else if (act === 'offq') { S.oq = a.dataset.q || ''; S.of = 'all'; put(SSn, 'hub.ui', S); location.hash = '#officials'; }
  else if (act === 'ofil') { S.of = id; rerender(a); }
  else if (act === 'lv') { S.lv = id; rerender(a); const t = document.querySelector('.lvchips'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({block: 'start'}); }
  else if (act === 'golevel' || act === 'learn') {
    const tab = act === 'learn' ? 'learn' : 'officials';
    if (act === 'learn') S.lv = id; else { S.of = LEVELS.some(l => l[0] === id) ? id : 'all'; S.oq = ''; }
    if (location.hash === '#' + tab) { if (S.sheet) closeSheet(); render(); window.scrollTo(0, 0); } else location.hash = tab;
  }
  else if (act === 'pickmy') { S.pick = !(S.pick || LOOK.pick); LOOK.pick = false; rerender(a); }
  else if (act === 'savemy') {
    const v = k => { const el = $(k); return el ? el.value : ''; }, pl = v('my-place');
    const keep = MY && MY.via === 'address' ? MY : null;
    saveMy({county: LOC.county, state: LOC.state, place: pl === 'town' ? (keep && keep.place && keep.place !== LOC.city && keep.place !== 'unincorporated' ? keep.place : 'another town') : pl, cc: pl === LOC.city ? v('my-cc') : '', comm: v('my-comm'), hd: v('my-hd'), sd: v('my-sd'), cd: keep ? keep.cd : '', label: '', via: 'manual', at: Date.now()});
    S.pick = false; LOOK = {busy: false, msg: MY ? 'Saved. Your ballot and officials now match these districts.' : 'Pick at least one district to save.', bad: !MY, pick: false};
    render();
  }
  else if (act === 'clearmy') { saveMy(null); S.of = ''; LOOK = {busy: false, msg: 'Forgot your districts on this phone.', bad: false, pick: false}; render(); }
  else if (act === 'eremind') { const e = C.elections.find(x => x.id === id); if (e) remindElection(e); }
  else if (act === 'elec') openSheet({kind: 'elec', id});
  else if (act === 'orgmode') { ORGM = !ORGM; put(LS, 'hub.org', ORGM); rerender(a); toast(ORGM ? 'Fix links are on for this phone.' : 'Fix links are off.'); }
  else if (act === 'refresh') loadSheet(true);
  else if (act === 'report') openSheet({kind: 'report', what: a.dataset.kind, id: id || '', key: a.dataset.key || ''});
  else if (act === 'rsend' || act === 'rcopy') {
    const r = reportText(), dest = RPT();
    if (!r.text) { toast(({event: 'Tell us about the event first.', idea: 'Write your suggestion first.'})[S.sheet && S.sheet.what] || 'Say what\u2019s wrong first.'); const el = $('rp-text'); if (el) el.focus(); return; }
    if (act === 'rsend' && dest.form) {
      const enc = encodeURIComponent, url = dest.form.replace(/=ABOUT(?=&|#|$)/, '=' + enc(r.about)).replace(/=DETAILS(?=&|#|$)/, '=' + enc(r.text + (r.from ? '\n\nFrom: ' + r.from : '')));
      let w = null;
      try { w = window.open(url, '_blank'); } catch (x) {}
      if (w) { try { w.opener = null; } catch (x) {} closeSheet(); toast('Thanks! Finish sending it in the form that just opened.'); }
      else toast('The form couldn\u2019t open here. Tap \u201cCopy it\u201d and send it to the organizers instead.');
    } else if (act === 'rsend' && dest.email) {
      openExternal('mailto:' + dest.email + '?subject=' + encodeURIComponent((({event: 'Event suggestion: ', idea: 'Suggestion: ', problem: 'Problem: '})[S.sheet.what] || 'Correction: ') + r.about.replace(/^[A-Za-z ]+: /, '')) + '&body=' + encodeURIComponent(r.all));
      toast('Opening your email app. If nothing opens, tap \u201cCopy it\u201d and email it to ' + dest.email + '.');
    } else copyText(r.all, dest.email ? 'Copied. Email it to ' + dest.email + '.' : 'Copied. Paste it into a message to the organizers.');
  }
  else if (act === 'msgcopy' || act === 'mailgo') {
    const x = C.officials.find(y => y.id === id), m = x && starters(x)[+a.dataset.i], el = $('dr-' + a.dataset.i), body = el ? el.value : m ? m[2] : '';
    if (!m) return;
    if (act === 'mailgo' && x.email) { openExternal('mailto:' + x.email + '?subject=' + encodeURIComponent(m[1]) + '&body=' + encodeURIComponent(body)); toast('Opening your email app. If nothing opens, tap Copy and email it to ' + x.email + '.'); }
    else copyText(body, x.email ? 'Copied. Paste it into an email to ' + x.email + '.' : 'Copied. Paste it into the contact form on their website.');
  }
  else if (act === 'jump') { const t = $(id); if (t) { t.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); t.focus({preventScroll: true}); } }
  else if (act === 'qz') {
    const Q = QUIZ(), q = Q[QZ.i];
    if (!q || QZ.pick >= 0) return;
    QZ.pick = +id;
    if ((qzOpts(q, QZ.i)[QZ.pick] || {}).ok) QZ.score++;
    render();
    const w = document.querySelector('.qwhy');
    if (w) w.scrollIntoView({block: 'nearest'});
    const n = document.querySelector('[data-act="qznext"]');
    if (n) n.focus({preventScroll: true});
  }
  else if (act === 'qznext' || act === 'qzagain') {
    if (act === 'qzagain') QZ = {i: 0, pick: -1, score: 0, round: QZ.round + 1}; else { QZ.i++; QZ.pick = -1; }
    render();
    const qz = $('quiz');
    if (qz) { if (qz.getBoundingClientRect().top < 0) qz.scrollIntoView({block: 'start'}); qz.focus({preventScroll: true}); }
  }
  else if (act === 'install') install();
  else if (act === 'toast') { const f = toastFn; $('toast').hidden = true; toastFn = null; if (f) f(); }
});
/* Remember which Officials levels are open, so a refresh doesn't fold them back up. */
document.addEventListener('toggle', e => { const d = e.target; if (d && d.matches && d.matches('details.olv')) { if (d.open) OOPEN.add(d.dataset.lv); else OOPEN.delete(d.dataset.lv); } }, true);
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'gq') { S.q = e.target.value; const gg = $('ggrid'); if (gg) gg.innerHTML = groupCards(); }
  else if (id === 'oq') { S.oq = e.target.value; const ol = $('olist'); if (ol) ol.innerHTML = offList(S.of === 'mine' && !MY ? 'all' : S.of || (MY ? 'mine' : 'all'), tv(S.oq).toLowerCase()); }
  else if (id === 'addr') S.addr = e.target.value;
  else if (id === 'hq') { S.hq = e.target.value.slice(0, 80); const r = $('hres'), hb = $('hbody'); if (r) r.innerHTML = searchResults(S.hq); if (hb) hb.hidden = !!tv(S.hq); }
  else if (id === 'me-name' || id === 'me-street') {
    if (id === 'me-name') ME.name = e.target.value.slice(0, 80); else { ME.street = e.target.value.slice(0, 140); ME.set = true; }
    put(LS, 'hub.me', ME);
    refreshDrafts();
    return;
  }
  else return;
  put(SSn, 'hub.ui', S);
});
/* Fill your name and address into the message drafts you haven't edited yet. */
function refreshDrafts() {
  const sh = S.sheet, x = sh && sh.kind === 'off' && C.officials.find(y => y.id === sh.id);
  if (!x) return;
  starters(x).forEach((s, i) => { const ta = $('dr-' + i); if (ta && ta.value === DRAFTGEN[i]) { ta.value = s[2]; DRAFTGEN[i] = s[2]; } });
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'lookf') return;
  e.preventDefault();
  const el = $('addr');
  if (el) { S.addr = el.value; if (document.activeElement === el) el.blur(); }
  runLookup(S.addr);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.sheet) closeSheet();
  else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr[data-act="elec"]')) { e.preventDefault(); openSheet({kind: 'elec', id: e.target.dataset.id}); }
});
function applyHash() {
  let h = '';
  try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  let m;
  if (ROUTES.includes(h)) { S.tab = h; S.group = ''; }
  else if (/^group-[a-z0-9-]+$/i.test(h)) { S.tab = 'groups'; S.group = h.slice(6); }
  else if ((m = h.match(/^e-(\d{4})(\d{2})(\d{2})-([a-z0-9-]+)$/i))) {
    const ev = evById(m[4]), key = m[1] + '-' + m[2] + '-' + m[3];
    if (ev && occAt(ev, key)) { S.tab = 'upcoming'; S.group = ''; S.sheet = {kind: 'occ', ev: ev.id, key}; return 'sheet'; }
  }
}
function onHash() {
  const before = S.tab + S.group;
  if (applyHash() === 'sheet') { render(); renderSheet(); return; }
  if (S.sheet && S.sheet.kind !== 'install') { S.sheet = null; renderSheet(); }
  render();
  if (before !== S.tab + S.group) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', onHash);
try { document.fonts && document.fonts.ready.then(() => drawMaps()); } catch (e) {}
/* Swipe a popup down to close it, like other phone apps. It starts only when the popup is scrolled to the top, and not in a text box. */
let drag = null;
document.addEventListener('touchstart', e => {
  const c = S.sheet && e.touches.length === 1 && e.target.closest ? e.target.closest('#sheet .card') : null;
  drag = c && c.scrollTop <= 0 && !e.target.closest('input,textarea,select,[contenteditable]') ? {c, x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0} : null;
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!drag) return;
  const t = e.touches[0], dy = t.clientY - drag.y, dx = Math.abs(t.clientX - drag.x);
  if (dy <= 0 || dx > dy || drag.c.scrollTop > 0) { if (dy < -6 || dx > 14) { drag.c.style.transform = ''; drag = null; } return; }
  drag.dy = dy; drag.c.style.transition = 'none'; drag.c.style.transform = `translateY(${dy}px)`;
}, {passive: true});
document.addEventListener('touchend', () => {
  if (!drag) return;
  const {c, dy} = drag; drag = null;
  c.style.transition = 'transform .18s ease-out';
  if (dy > 110) { c.style.transform = 'translateY(100%)'; setTimeout(() => { if (S.sheet) closeSheet(); }, 170); }
  else c.style.transform = '';
}, {passive: true});
document.addEventListener('touchcancel', () => { if (drag) { drag.c.style.transform = ''; drag = null; } }, {passive: true});
/* Forget everything this app saved on the phone: name, address, groups, plans, reminders list and passport. */
function forgetAll() {
  for (const k of ['hub.my', 'hub.me', 'hub.follow', 'hub.plan', 'hub.pass', 'hub.rems', 'hub.picks', 'hub.filters', 'hub.setup', 'hub.org', 'hub.orgtools']) put(LS, k, null);
  put(SSn, 'hub.ui', null);
  try { history.replaceState(null, '', '#home'); location.reload(); } catch (e) { location.hash = '#home'; }
}

/* ---------- the Google Sheet behind the schedule ---------- */
const CFG = window.HUB_CONFIG || {};
const SHEET_ID = (String(CFG.sheet || '').match(/\/d\/([\w-]{20,})/) || [])[1] || (/^[\w-]{20,}$/.test(String(CFG.sheet || '').trim()) ? String(CFG.sheet).trim() : '');
const EDIT_LINK = okUrl(CFG.editLink) || (SHEET_ID ? 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit' : '');
const SHEET_TABS = ['Groups', 'Meetings', 'Changes', 'Settings', 'FAQ', 'Links', 'Elections', 'Officials', 'Candidates'];
/* Tabs a sheet may not have yet; a missing one is skipped instead of stopping the load. */
const OPT_TABS = ['Leaders'];
/* "except 1st" in "which week" on a weekly meeting skips that week of each month. */
const skipWeeks = t => { t = String(t || '').toLowerCase(); if (!/\b(except|not|skip|skips|skipping|no|but)\b/.test(t)) return []; return [[/\b(1st|first)\b/, 1], [/\b(2nd|second)\b/, 2], [/\b(3rd|third)\b/, 3], [/\b(4th|fourth)\b/, 4], [/\b(5th|fifth)\b/, 5], [/\blast\b/, -1]].filter(([re]) => re.test(t)).map(x => x[1]); };
const CACHE_KEY = 'hub.sheet.' + SHEET_ID;
let ORGM = !!get(LS, 'hub.org', false);
const TAB_IDS = CFG.tabs && typeof CFG.tabs === 'object' ? CFG.tabs : {};
function fixLink(tab, row) {
  if (!ORGM || !EDIT_LINK) return '';
  const gid = TAB_IDS[tab];
  const url = EDIT_LINK.replace(/#.*$/, '') + (gid != null && gid !== '' ? '#gid=' + encodeURIComponent(gid) + (row ? '&range=A' + row : '') : '');
  return ` \u00b7 <a href="${esc(url)}" target="_blank" rel="noopener">Fix in the sheet${row ? ' (row ' + row + ')' : ''}</a>`;
}
let LOAD = {state: SHEET_ID ? 'loading' : 'sample', at: 0, issues: [], error: ''}, loading = false;
const keyOf = s => tv(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const pick = (o, ...ks) => { for (const k of ks) if (o[k]) return o[k]; return ''; };
const yes = v => /^(y|yes|true|x|1|\u2713|\u2714)$/i.test(tv(v));
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const COLORS = {red: '#c62839', indigo: '#4b5ea8', teal: '#0f9d8a', rose: '#e0457b', pink: '#e0457b', gold: '#d99a00', yellow: '#d99a00', blue: '#2f7fd6', green: '#3a9e4f', orange: '#f0742c', slate: '#5b6b82', gray: '#5b6b82', grey: '#5b6b82', brown: '#9a6b3f'};
const FREQS = {everyweek: 'weekly', weekly: 'weekly', everyotherweek: 'biweekly', biweekly: 'biweekly', every2weeks: 'biweekly', monthly: 'monthly', onceamonth: 'monthly', everymonth: 'monthly', onetime: 'once', once: 'once', onetimeonly: 'once'};
const WEEKS = {1: 1, '1st': 1, first: 1, 2: 2, '2nd': 2, second: 2, 3: 3, '3rd': 3, third: 3, 4: 4, '4th': 4, fourth: 4, last: -1};
const KINDS = {meeting: 'meeting', social: 'social', volunteer: 'volunteer', volunteershift: 'volunteer', training: 'training', forum: 'forum', call: 'forum', forumorcall: 'forum'};
const ZONE_NAMES = {eastern: 'America/New_York', central: 'America/Chicago', mountain: 'America/Denver', arizona: 'America/Phoenix', pacific: 'America/Los_Angeles', alaska: 'America/Anchorage', hawaii: 'Pacific/Honolulu'};
const zoneFrom = v => { const s = tv(v); if (!s) return ''; return ZONE_NAMES[keyOf(s).replace(/time$/, '')] || (validTz(s) ? s : ''); };
function sheetDate(v) {
  const s = tv(v);
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + p2(+m[2]) + '-' + p2(+m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (m) return (m[3].length === 2 ? 2000 + +m[3] : +m[3]) + '-' + p2(+m[1]) + '-' + p2(+m[2]);
  m = s.match(/^(?:[a-z]+,?\s+)?([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/i);
  if (m && MONTHS.includes(m[1].toLowerCase())) return m[3] + '-' + p2(MONTHS.indexOf(m[1].toLowerCase()) + 1) + '-' + p2(+m[2]);
  m = s.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})/);
  if (m) return m[1] + '-' + p2(+m[2] + 1) + '-' + p2(+m[3]);
  return '';
}
function sheetTime(v) {
  const m = tv(v).toLowerCase().replace(/\./g, '').match(/^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([ap])?m?$/);
  if (!m) return '';
  let h = +m[1];
  const mi = +(m[2] || 0);
  if (m[3]) { if (h === 12) h = 0; if (m[3] === 'p') h += 12; }
  return h < 24 && mi < 60 ? p2(h) + ':' + p2(mi) : '';
}
const tagsFrom = v => String(v || '').split(/[,;/]+/).map(keyOf).filter(Boolean).map(k => (TAGS.find(t => t[0] === k || keyOf(t[1]) === k || keyOf(t[2]) === k) || [])[0]).filter(Boolean);
function parseCSV(text) {
  const rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
/* Rows as objects keyed by simplified header names. Null when the expected column is missing (Google sends the first tab when a tab name is wrong). */
function table(text, need) {
  const rows = parseCSV(text || '').filter(r => r.some(c => tv(c)));
  if (!rows.length) return [];
  const keys = rows[0].map(keyOf);
  if (!need.some(n => keys.includes(n))) return null;
  return rows.slice(1).map((r, i) => { const o = {row: i + 2}; keys.forEach((k, j) => { if (k && !o[k]) o[k] = tv(r[j]); }); return o; });
}
function fromSheets(raw) {
  const issues = [], note = (tab, row, why) => issues.push(`${tab} row ${row}: ${why}`);
  const groupsT = table(raw.groups, ['name']), meetT = table(raw.meetings, ['repeats', 'starts']);
  if (!groupsT) throw new Error('Couldn\u2019t find a Groups tab with a \u201cname\u201d column.');
  const setT = table(raw.settings, ['setting']) || [], faqT = table(raw.faq, ['question']) || [], linkT = table(raw.links, ['link']) || [], chT = table(raw.changes, ['meeting']) || [];
  const set = {};
  for (const r of setT) set[keyOf(r.setting)] = r.value || '';
  const hub = {name: set.hubname || 'Get involved', place: set.cityorarea || set.city || '', tagline: set.extralineunderthetitle || set.extraline || '', tz: zoneFrom(set.timezone) || 'America/New_York', welcome: set.welcomemessage || '',
    faq: faqT.filter(r => r.question).map(r => ({q: r.question, a: r.answer || ''})),
    links: linkT.filter(r => r.label && okUrl(r.link)).map(r => ({label: r.label, url: okUrl(r.link)})),
    report: {form: okUrl(set.reportformlink), email: okEmail(set.reportemail)}};
  const used = new Set(), gmap = new Map(), sample = yes(set.showsamplenote);
  if (sample) return {template: true, issues: []};
  const groups = [];
  groupsT.forEach((r, i) => {
    if (!r.name) { if (Object.keys(r).length > 1 && Object.values(r).some((v, j) => j && v)) note('Groups', r.row, 'needs a name'); return; }
    let id = keyOf(r.id).slice(0, 40) || keyOf(r.name).slice(0, 24) || 'g' + i;
    while (used.has(id)) id += 'x';
    used.add(id);
    const g = {id, name: r.name, short: pick(r, 'badgeletters', 'badge') || initials(r.name), color: okColor(r.color) || COLORS[keyOf(r.color)] || PALETTE[i % PALETTE.length], focus: pick(r, 'description', 'focus'), about: r.about || '', tags: tagsFrom(pick(r, 'goodfor', 'tags')), membership: r.membership || '', tip: pick(r, 'firsttimetip', 'tip'), contact: r.contact || '', email: okEmail(r.email), web: okUrl(r.website), social: okUrl(pick(r, 'socialpage', 'social')), signup: okUrl(pick(r, 'signuplink', 'signup')), src: okUrl(pick(r, 'sourcelink', 'source')),
      when: pick(r, 'schedulenote', 'whentheymeet'), agenda: okUrl(pick(r, 'agendalink', 'agendas')), lead: pick(r, 'leadershipnote', 'leadership')};
    if (sample) g.sample = true;
    groups.push(g);
    [g.id, keyOf(g.name), keyOf(g.short)].forEach(k => { if (k && !gmap.has(k)) gmap.set(k, g.id); });
  });
  const events = [], emap = new Map(), eused = new Set();
  (meetT || []).forEach(r => {
    const title = r.name, gid = gmap.get(keyOf(r.group));
    if (!title && !r.group) return;
    if (!title) return note('Meetings', r.row, 'needs a name');
    if (!gid) return note('Meetings', r.row, `\u201c${title}\u201d has no matching group`);
    const freq = FREQS[keyOf(r.repeats)] || '', from = sheetDate(r.firstdate), start = sheetTime(r.starts);
    if (!freq) return note('Meetings', r.row, `\u201c${title}\u201d needs \u201crepeats\u201d`);
    if (!start) return note('Meetings', r.row, `\u201c${title}\u201d needs a start time`);
    if ((freq === 'once' || freq === 'biweekly') && !from) return note('Meetings', r.row, `\u201c${title}\u201d needs a first date`);
    const dayK = keyOf(r.day).slice(0, 3), wd = dayK ? WD.findIndex(x => x.toLowerCase().startsWith(dayK)) : -1;
    if ((freq === 'weekly' || freq === 'monthly') && wd < 0) return note('Meetings', r.row, `\u201c${title}\u201d needs a day`);
    let id = keyOf(r.id).slice(0, 40) || (gid + keyOf(title).slice(0, 20));
    while (eused.has(id)) id += 'x';
    eused.add(id);
    const ev = {id, group: gid, title, type: KINDS[keyOf(r.kind)] || 'meeting', freq, wd: Math.max(0, wd), nth: WEEKS[keyOf(r.whichweek)] || 1, skip: freq === 'weekly' ? skipWeeks(r.whichweek) : [], from, until: sheetDate(r.lastdate), start, end: sheetTime(r.ends), tz: zoneFrom(r.timezone), place: r.where || '', address: r.address || '', online: r.online || '', first: yes(r.goodfirstevent), notes: r.notes || '', changes: {}, src: okUrl(pick(r, 'sourcelink', 'source')), agenda: okUrl(pick(r, 'agendalink', 'agenda')), watch: okUrl(pick(r, 'watchlink', 'livestreamlink', 'livestream')), sure: /^off/i.test(pick(r, 'howsure', 'sure')) ? 'official' : /^(rep|pub|lis|new)/i.test(pick(r, 'howsure', 'sure')) ? 'reported' : ''};
    if (freq === 'monthly' && !WEEKS[keyOf(r.whichweek)]) note('Meetings', r.row, `\u201c${title}\u201d has no \u201cwhich week\u201d, so it shows the 1st ${WD[ev.wd]}`);
    if (sample) ev.sample = true;
    events.push(ev);
    [keyOf(r.id), id].forEach(k => { if (k && !emap.has(k)) emap.set(k, ev); });
    if (!emap.has(keyOf(title))) emap.set(keyOf(title), ev);
  });
  for (const r of chT) {
    if (!r.meeting && !r.date) continue;
    const ev = emap.get(keyOf(r.meeting)), key = sheetDate(r.date);
    if (!ev) { note('Changes', r.row, `no meeting called \u201c${r.meeting}\u201d`); continue; }
    if (!key) { note('Changes', r.row, 'needs the date it was supposed to happen'); continue; }
    if (keyOf(r.whatshappening).startsWith('cancel')) { ev.changes[key] = {cancel: true, note: r.note || ''}; continue; }
    const c = {}, nd = sheetDate(r.newdate), ns = sheetTime(r.newstart), ne = sheetTime(r.newend);
    if (nd) c.date = nd;
    if (ns) c.start = ns;
    if (ne) c.end = ne;
    if (r.newplace) c.place = r.newplace;
    if (r.note) c.note = r.note;
    if (!Object.keys(c).length) { note('Changes', r.row, 'says moved but has no new date, time or place'); continue; }
    ev.changes[key] = c;
  }
  const facts = {}, FACT_KEYS = {tennesseesenatepartysplit: 'senateSplit', statesenatepartysplit: 'senateSplit', tennesseehousepartysplit: 'houseSplit', statehousepartysplit: 'houseSplit', ussenatepartysplit: 'usSenateSplit', ushousepartysplit: 'usHouseSplit', tennesseeushousedelegationpartysplit: 'tnHouseSplit'};
  for (const [k, f] of Object.entries(FACT_KEYS)) if (set[k] && !facts[f]) facts[f] = set[k];
  if (sheetDate(set.datalastchecked)) facts.checked = sheetDate(set.datalastchecked);
  const leaders = [], leadT = raw.leaders ? table(raw.leaders, ['role']) : null;
  /* No Leaders tab in this sheet: keep the leaders built into the app. */
  if (!leadT) { try { leaders.push(...(JSON.parse($('hub-data').textContent).leaders || []).filter(l => l && groups.some(g => g.id === l.group))); } catch (e) {} }
  (leadT || []).forEach((r, i) => {
    if (!r.name && !r.role) return;
    const gid = gmap.get(keyOf(r.group));
    if (!gid) return note('Leaders', r.row, `\u201c${r.name || r.role}\u201d has no matching group`);
    if (!r.name || !r.role) return note('Leaders', r.row, 'needs a name and a role');
    leaders.push({group: gid, name: r.name, role: r.role, order: isFinite(parseFloat(r.order)) ? parseFloat(r.order) : 1000 + i, src: okUrl(pick(r, 'sourcelink', 'source')), checked: sheetDate(pick(r, 'checked', 'lastchecked'))});
  });
  return {data: {v: 1, hub, groups, events, leaders}, civic: Object.assign(civicFromSheets(raw, note), {facts}), issues};
}
const PARTIES = {r: 'R', rep: 'R', republican: 'R', d: 'D', dem: 'D', democrat: 'D', democratic: 'D', i: 'I', ind: 'I', independent: 'I', n: 'N', np: 'N', nonpartisan: 'N', nonpartisanseat: 'N'};
function civicFromSheets(raw, note) {
  const out = {};
  const elT = table(raw.elections, ['seats', 'ontheballot', 'whovotes']), ofT = table(raw.officials, ['office']);
  if (elT) out.elections = elT.filter(r => r.name || r.date).map((r, i) => {
    const date = sheetDate(r.date || r.electionday);
    if (!r.name || !date) { note('Elections', r.row, r.name ? `\u201c${r.name}\u201d needs a date` : 'needs a name'); return null; }
    return {id: keyOf(r.id).slice(0, 40) || 'el' + i, name: r.name, date, kind: r.kind || '', status: /law/i.test(r.datestatus) ? 'law' : 'official',
      ballot: pick(r, 'ontheballot', 'races'), seats: r.seats || '', who: r.whovotes || '',
      register: sheetDate(r.registerby), early: sheetDate(r.earlyvotingstarts), earlyEnd: sheetDate(r.earlyvotingends), absentee: sheetDate(pick(r, 'mailballotrequestby', 'absenteerequestby')),
      results: okUrl(pick(r, 'resultslink', 'results')), src: okUrl(pick(r, 'sourcelink', 'source')), note: r.notes || '', row: r.row};
  }).filter(Boolean);
  const offKey = v => { const k = keyOf(v); return Object.keys(C.offices).find(o => keyOf(o) === k || keyOf(C.offices[o].label) === k) || ''; };
  const caT = table(raw.candidates, ['electionid', 'election']);
  if (caT) out.candidates = caT.filter(r => r.name).map((r, i) => {
    const office = offKey(r.office), election = keyOf(pick(r, 'electionid', 'election')).slice(0, 40);
    if (!office) { note('Candidates', r.row, `\u201c${r.name}\u201d has an office this app doesn\u2019t know (\u201c${r.office}\u201d)`); return null; }
    if (!election) { note('Candidates', r.row, `\u201c${r.name}\u201d needs an election id from the Elections tab`); return null; }
    return {id: 'c' + i, election, office, district: tv(r.district).replace(/^(district|dist\.?)\s*/i, ''), name: r.name, party: PARTIES[keyOf(r.party)] || '',
      incumbent: yes(r.incumbent), web: okUrl(r.website), src: okUrl(pick(r, 'sourcelink', 'source')), row: r.row};
  }).filter(Boolean);
  if (ofT) {
    out.officials = ofT.filter(r => r.name || r.office).map((r, i) => {
      const office = offKey(r.office);
      if (!r.name) { note('Officials', r.row, 'needs a name'); return null; }
      if (!office) { note('Officials', r.row, `\u201c${r.name}\u201d has an office this app doesn\u2019t know (\u201c${r.office}\u201d)`); return null; }
      return {id: keyOf(r.id).slice(0, 40) || 'of' + i, name: r.name, office, district: tv(r.district).replace(/^(district|dist\.?)\s*/i, ''), party: PARTIES[keyOf(r.party)] || '', title: r.title || '',
        since: r.inofficesince || '', term: r.currenttermbegan || '', last: r.lastelected || '', from: sheetDate(r.takesoffice), until: sheetDate(r.leavesoffice),
        phone: r.phone || '', email: okEmail(r.email), web: okUrl(r.website), address: r.address || '', area: r.area || '', note: r.notes || '', src: okUrl(pick(r, 'sourcelink', 'source')), appt: PARTIES[keyOf(r.appointedby)] || '',
        appointer: r.appointer || '', conf: PARTIES[keyOf(r.confirmedby)] || '', won: tv(r.firstelected).slice(0, 20), row: r.row};
    }).filter(Boolean);
  }
  return out;
}
function applyCivic(cv) { SEATS_CACHE.clear(); C = normCivic(Object.assign({}, CIVIC_RAW, cv && cv.officials && cv.officials.length ? {officials: cv.officials} : {}, cv && cv.elections ? {elections: cv.elections} : {}, cv && Array.isArray(cv.candidates) ? {candidates: cv.candidates} : {}, cv && cv.facts ? {facts: Object.assign({}, CIVIC_RAW.facts, cv.facts)} : {})); }
async function fetchTab(name) {
  let r;
  try { r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`, {cache: 'no-store'}); }
  catch (e) { if (e instanceof TypeError && !fromFile()) return fetchTabScript(name); throw e; }
  if (!r.ok) throw new Error('The sheet answered with error ' + r.status + '.');
  const text = await r.text();
  if (/^\s*</.test(text)) throw new Error('The sheet isn\u2019t shared with \u201cAnyone with the link\u201d yet.');
  return text;
}
/* Second route to the same tab, for browsers or hosts where reading it directly is refused: Google's query service
   answers as a script, and its table is turned back into the same CSV text the direct route gives. */
let sheetN = 0;
function fetchTabScript(name) {
  return new Promise((res, rej) => {
    const cb = '__hubSheet' + (++sheetN) + Date.now().toString(36), sc = document.createElement('script');
    let t = 0;
    const done = (err, v) => { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } sc.remove(); if (err) rej(err); else res(v); };
    t = setTimeout(() => done(new TypeError('timeout')), 20000);
    window[cb] = r => {
      if (!r || r.status === 'error' || !r.table) return done(new Error('The sheet answered with an error.'));
      const cell = c => c == null ? '' : c.f != null ? String(c.f) : c.v == null ? '' : String(c.v), q = v => '"' + String(v).replace(/"/g, '""') + '"';
      const rows = [(r.table.cols || []).map(c => c.label || '')].concat((r.table.rows || []).map(x => (x.c || []).map(cell)));
      done(null, rows.map(row => row.map(q).join(',')).join('\n'));
    };
    sc.onerror = () => done(new TypeError('unreachable'));
    sc.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?headers=1&sheet=${encodeURIComponent(name)}&tqx=${encodeURIComponent('out:json;responseHandler:' + cb)}`;
    document.head.appendChild(sc);
  });
}
async function loadSheet(manual) {
  if (!SHEET_ID || loading) return;
  loading = true;
  if (manual) toast('Checking the sheet for updates\u2026');
  try {
    const [texts, opt] = await Promise.all([Promise.all(SHEET_TABS.map(fetchTab)), Promise.all(OPT_TABS.map(t => fetchTab(t).catch(() => '')))]);
    const raw = {};
    SHEET_TABS.forEach((t, i) => { raw[t.toLowerCase()] = texts[i]; });
    OPT_TABS.forEach((t, i) => { raw[t.toLowerCase()] = opt[i]; });
    const res = fromSheets(raw);
    if (res.template) {
      try { D = norm(JSON.parse($('hub-data').textContent)); } catch (e) {}
      applyCivic(null);
      put(LS, CACHE_KEY, null);
      LOAD = {state: 'template', at: 0, issues: [], error: 'The sheet still has the sample rows from the first version, so the app is showing its built-in schedule. Bring the updated spreadsheet into the sheet (File, then Import, then Replace spreadsheet), or ask Claude to fill it.'};
      render();
      if (manual) toast('The sheet still has sample rows. See For organizers.');
      return;
    }
    const {data, issues} = res;
    const nd = norm(data);
    if (!nd.groups.length) throw new Error('The Groups tab has no groups yet.');
    D = nd;
    applyCivic(res.civic);
    LOAD = {state: 'live', at: Date.now(), issues, error: ''};
    put(LS, CACHE_KEY, {at: LOAD.at, data: nd, civic: res.civic, issues});
    S.f.g = S.f.g.filter(grp);
    render();
    if (S.sheet && S.sheet.kind === 'occ') renderSheet();
    if (manual) toast(issues.length ? `Updated. ${issues.length} ${issues.length === 1 ? 'row needs' : 'rows need'} a fix, listed under For organizers.` : 'The schedule is up to date.');
  } catch (e) {
    const offline = navigator.onLine === false;
    LOAD.error = e instanceof TypeError ? (fromFile() ? 'This copy is opened as a file, and files can\u2019t read the sheet, so it shows the built-in copy. The online version of the app reads the sheet.' : 'Couldn\u2019t reach the sheet, so the app shows its built-in copy. Check your connection and that the sheet is shared with \u201cAnyone with the link\u201d as a viewer. Downloaded copies and previews can\u2019t reach it at all.') : (e && e.message) || 'Unknown problem.';
    LOAD.state = LOAD.at ? 'stale' : 'error';
    render();
    if (manual || LOAD.at) toast(offline ? 'You\u2019re offline. Showing the last saved schedule.' : LOAD.at ? 'Couldn\u2019t refresh the schedule. Showing the last saved copy.' : 'Couldn\u2019t reach the sheet. See For organizers on the Start here page.');
  } finally { loading = false; }
}
function ago(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  if (m < 1440) return Math.round(m / 60) + ' hr ago';
  return 'on ' + fx(hubTz(), {month: 'short', day: 'numeric'}).format(ms);
}
function statusLine() {
  if (LOAD.state === 'sample' || LOAD.state === 'template') return '';
  const when = LOAD.at ? 'Schedule updated ' + ago(LOAD.at) : LOAD.state === 'error' ? 'Showing the schedule built into the app' : 'Loading the schedule\u2026';
  return `<p class="note status">${esc(when)}${LOAD.state === 'stale' ? '. Couldn\u2019t reach the sheet just now.' : ''} <button class="lnk" data-act="refresh">Check now</button></p>`;
}
function organizerSection() {
  let h = '<section class="sec org"><h3>For organizers</h3>';
  if (!SHEET_ID) return h + `<p class="muted">This copy shows the schedule built into the app${C.asOf ? ', gathered ' + esc(fx('UTC', {month: 'long', day: 'numeric', year: 'numeric'}).format(pd(C.asOf))) : ''}. To update it without a new version of the app, paste your Google Sheet link into <b>config.js</b>.</p></section>`;
  h += '<p class="muted">Everything here comes from a shared Google Sheet. Edit it there, and the app picks up the changes within a few minutes. People with edit access to the sheet can turn on fix links, which put a link to the right row on every official and election.</p>';
  h += `<div class="btns"><button class="btn ghost" data-act="orgmode" aria-pressed="${ORGM}">${ICON.edit}${ORGM ? 'Fix links are on' : 'Show fix links'}</button></div>`;
  h += `<div class="btns">${EDIT_LINK ? `<a class="btn" href="${esc(EDIT_LINK)}" target="_blank" rel="noopener">${ICON.edit}Open the schedule sheet</a>` : ''}<button class="btn ghost" data-act="refresh">Check for updates</button></div>`;
  if (LOAD.error) h += `<p class="chg">${esc(LOAD.error)}</p>` + siteBtn();
  if (LOAD.issues.length) h += `<p class="mt"><b>${LOAD.issues.length} ${LOAD.issues.length === 1 ? 'row in the sheet needs' : 'rows in the sheet need'} a fix:</b></p><ul class="issues">${LOAD.issues.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return h + statusLine() + '</section>';
}

/* ---------- install ---------- */
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const webOrigin = () => location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const installBtn = () => !PREVIEW && webOrigin() && !standalone() && (installEvt || isIOS()) ? `<button class="tbtn" data-act="install">${ICON.dl}Install</button>` : '';
async function install() {
  if (installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); try { await ev.userChoice; } catch (e) {} render(); }
  else openSheet({kind: 'install'});
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
addEventListener('appinstalled', () => { installEvt = null; render(); toast('Installed. You\u2019ll find it on your home screen.'); });

/* ---------- offline support ---------- */
if (!PREVIEW && !SINGLE && 'serviceWorker' in navigator && webOrigin()) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloading) { reloading = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { if (w && hadController) toast('A new version of the app is ready.', 'Update', () => w.postMessage('skipWaiting')); };
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
  }).catch(() => {});
}

/* ---------- boot ---------- */
{
  const f = get(LS, 'hub.filters', null), p = get(LS, 'hub.picks', null), ui = get(SSn, 'hub.ui', null);
  if (f && typeof f === 'object') S.f = {g: Array.isArray(f.g) ? f.g.filter(x => typeof x === 'string') : [], first: !!f.first, mine: !!f.mine, plan: !!f.plan};
  if (Array.isArray(p)) S.picks = p.filter(x => typeof x === 'string');
  if (ui && typeof ui === 'object') {
    if (ROUTES.includes(ui.tab)) S.tab = ui.tab;
    if (typeof ui.group === 'string') S.group = ui.group;
    if (typeof ui.cal === 'string') S.cal = ui.cal;
    if (typeof ui.sel === 'string') S.sel = ui.sel;
    if (typeof ui.q === 'string') S.q = ui.q;
    if (typeof ui.oq === 'string') S.oq = ui.oq;
    if (typeof ui.of === 'string') S.of = ui.of;
    if (typeof ui.addr === 'string') S.addr = ui.addr;
    if (ui.evv === 'calendar') S.evv = 'calendar';
    S.more = Math.min(6, Math.max(0, +ui.more || 0));
  }
  if (SHEET_ID) {
    const c = get(LS, CACHE_KEY, null);
    if (c && c.data) { try { const nd = norm(c.data); if (nd.groups.length) { D = nd; applyCivic(c.civic); LOAD = {state: 'cached', at: +c.at || 0, issues: Array.isArray(c.issues) ? c.issues : [], error: ''}; } } catch (e) {} }
  }
  S.f.g = S.f.g.filter(grp);
  const deep = applyHash() === 'sheet';
  render();
  if (deep) {
    renderSheet();
    /* Opened straight to an event: put the events page under it, so Back closes the event instead of leaving the app. */
    try { const h = location.hash; history.replaceState(null, '', '#upcoming'); history.pushState({hubSheet: 1}, '', h); } catch (e) {}
  } else if (!location.hash && !get(LS, 'hub.setup', 0) && !MY && !FOLLOW.length && D.groups.length && !PREVIEW) openSheet({kind: 'setup', step: 1});
  if (SHEET_ID) loadSheet(false);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && SHEET_ID && Date.now() - LOAD.at > 10 * 60000) loadSheet(false); });
  /* On the Claude page, keep the open view across new versions of the page. */
  try {
    const HOT = window.claude && window.claude.hot;
    if (HOT && typeof HOT.snapshot === 'function') HOT.snapshot(() => ({tab: S.tab, group: S.group, cal: S.cal, sel: S.sel, q: S.q, oq: S.oq, of: S.of, addr: S.addr, sheet: S.sheet}));
    if (HOT && typeof HOT.ready === 'function') HOT.ready(d => {
      if (!d || typeof d !== 'object') return;
      if (ROUTES.includes(d.tab)) S.tab = d.tab;
      for (const k of ['group', 'cal', 'sel', 'q', 'oq', 'of', 'addr']) if (typeof d[k] === 'string') S[k] = d[k];
      if (d.sheet && typeof d.sheet === 'object' && typeof d.sheet.kind === 'string') S.sheet = d.sheet;
      render();
      if (S.sheet) renderSheet();
    });
  } catch (e) {}
}
}
