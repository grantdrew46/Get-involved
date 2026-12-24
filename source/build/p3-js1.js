<script id="app-js">
{
'use strict';
const $ = id => document.getElementById(id);
const I = p => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  house: I('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h4.5V15h3v4.5H18V10"/>'),
  user: I('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c1.2-3.6 4-5.4 7.2-5.4s6 1.8 7.2 5.4"/>'),
  stamp: I('<circle cx="12" cy="12" r="8.2"/><path d="M8.4 12.3l2.4 2.4 4.8-4.9"/>'),
  mark: I('<path d="M4.5 5.5h15v10h-8l-5 4v-4h-2z"/><path d="M8.6 10.6l2.2 2.2 4.6-4.6"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'),
  cal: I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4"/>'),
  people: I('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 20c.7-3.5 3.1-5.4 6.2-5.4s5.5 1.9 6.2 5.4"/><path d="M15.5 5.3a3.3 3.3 0 0 1 0 6.4M17.6 14.9c2 .6 3.2 2.2 3.6 5.1"/>'),
  flag: I('<path d="M5 21V4.5"/><path d="M5 4.5h12.5l-2.5 4 2.5 4H5"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  fit: I('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/>'),
  expand: I('<path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5"/>'),
  edit: I('<path d="M4 20h4.2L19.5 8.7a2.1 2.1 0 0 0 0-3l-1.2-1.2a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>'),
  pin: I('<path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  link: I('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>'),
  mail: I('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6 8.2-6"/>'),
  star: I('<path d="M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"/>'),
  check: I('<path d="M5 12.5l4.3 4.3L19 7.2"/>'),
  x: I('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  left: I('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
  right: I('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
  copy: I('<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>'),
  calPlus: I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4M12 12.8v5M9.5 15.3h5"/>'),
  video: I('<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5.5-3v9l-5.5-3"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  gear: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
  dl: I('<path d="M12 4v10.5M7.5 10l4.5 4.5 4.5-4.5M5 19.5h14"/>'),
  repeat: I('<path d="M17 3.5l3 3-3 3"/><path d="M4 11.5v-1a4 4 0 0 1 4-4h12"/><path d="M7 20.5l-3-3 3-3"/><path d="M20 12.5v1a4 4 0 0 1-4 4H4"/>'),
  ballot: I('<path d="M3.5 12.5h17v8h-17z"/><path d="M7.5 12.5V4.5h9v8"/><path d="M9.8 8.6l1.6 1.6 3-3.1"/>'),
  gov: I('<path d="M3.5 20.5h17M5 17.5h14M3.8 9h16.4L12 3.6z"/><path d="M6.5 9.5v7.5M10 9.5v7.5M14 9.5v7.5M17.5 9.5v7.5"/>'),
  share: I('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>'),
  bell: I('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>'),
  phone: I('<path d="M6.6 3.5h3l1.5 4.2-2 1.4a12 12 0 0 0 5.8 5.8l1.4-2 4.2 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>'),
  going: I('<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8 5.4-5.4"/>'),
  down: I('<path d="M12 4.5v15M6.5 14l5.5 5.5 5.5-5.5"/>'),
  msg: I('<path d="M4.5 5.5h15v10h-8l-5 4v-4h-2z"/>'),
  book: I('<path d="M12 6.6C10.2 5.3 7.7 4.6 4.5 4.6v13.2c3.2 0 5.7.7 7.5 2 1.8-1.3 4.3-2 7.5-2V4.6c-3.2 0-5.7.7-7.5 2z"/><path d="M12 6.6v13.2"/>')
};
const TAGS = [
  ['young', 'Young members', 'Meet people my age'],
  ['social', 'Social', 'Social events'],
  ['volunteer', 'Volunteering', 'Volunteer and knock doors'],
  ['issues', 'Issues', 'Talk about issues'],
  ['learn', 'Learning', 'Learn how local government works'],
  ['leadership', 'Leadership', 'Lead or run for office someday'],
  ['campus', 'Campus', 'Campus groups'],
  ['online', 'Online', 'Online or flexible']
];
const tagLabel = t => (TAGS.find(x => x[0] === t) || [t, t])[1];
const TYPES = {meeting: 'Meeting', social: 'Social', volunteer: 'Volunteer shift', training: 'Training', forum: 'Forum or call'};
const ZONES = [['America/New_York', 'Eastern'], ['America/Chicago', 'Central'], ['America/Denver', 'Mountain'], ['America/Phoenix', 'Arizona'], ['America/Los_Angeles', 'Pacific'], ['America/Anchorage', 'Alaska'], ['Pacific/Honolulu', 'Hawaii']];
const zoneName = tz => (ZONES.find(z => z[0] === tz) || [tz, tz])[1];
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NTH = {1: '1st', 2: '2nd', 3: '3rd', 4: '4th', '-1': 'Last'};
const PALETTE = ['#0f9d8a', '#e0457b', '#d99a00', '#2f7fd6', '#3a9e4f', '#f0742c', '#5b6b82', '#9a6b3f'];
const TABS = [['home', 'Home', 'house'], ['upcoming', 'Events', 'cal'], ['groups', 'Groups', 'people'], ['vote', 'Vote', 'ballot'], ['learn', 'Learn', 'book']];
/* Calendar is the Events tab's month view, Start here belongs to Groups, Who's who (the officials directory) to Learn; the profile has no tab of its own. */
const ROUTES = TABS.map(t => t[0]).concat(['calendar', 'start', 'officials', 'me']);
const TAB_OF = {calendar: 'upcoming', start: 'groups', officials: 'learn', me: 'me'};
const HEAD_LINKS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&display=swap" rel="stylesheet">';

$('app').innerHTML = `<header class="band"><div class="wrap">
<claude-header id="bar"><a class="brand" href="#home"><span class="mark">${ICON.mark}</span><span id="place">Local groups</span></a><span class="grow"></span><span class="tools" id="tools"></span></claude-header>
<div class="bandin" id="hero"></div>
</div></header>
<nav class="tabs" id="tabs" aria-label="Sections"></nav>
<main class="wrap" id="main"></main>
<div class="sheet" id="sheet" hidden></div>
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<div class="busy" id="busy" hidden></div>`;

/* ---------- small helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const tv = x => String(x == null ? '' : x).trim();
const okUrl = u => { const s = tv(u); return /^https:\/\/[^\s<>"'`]+$/i.test(s) ? s : ''; };
const okColor = c => /^#[0-9a-f]{6}$/i.test(String(c || '')) ? String(c) : '';
const okEmail = e => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(tv(e)) ? tv(e) : '';
const okId = s => /^[a-z0-9-]+$/i.test(String(s || ''));
const p2 = n => String(n).padStart(2, '0');
const uid = p => p + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.19 ? '#14101f' : '#ffffff';
}
function initials(name) {
  const w = tv(name).split(/[\s\-\u2013\u2014]+/).filter(x => x && !/^(the|of|and|for|a|an|in|on|at|&)$/i.test(x));
  if (!w.length) return '?';
  return (w[0][0] + (w[1] ? w[1][0] : (w[0][1] || ''))).toUpperCase();
}

/* ---------- dates and time zones ---------- */
const pd = s => { const a = String(s).split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); };
const ymd = d => d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate());
const addDays = (s, n) => { const d = pd(s); d.setUTCDate(d.getUTCDate() + n); return ymd(d); };
const dowOf = s => pd(s).getUTCDay();
const isYmd = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(pd(s).getTime());
const isHm = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s || ''));
const toMin = hm => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
const fromMin = m => { m = ((m % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ':' + p2(m % 60); };
const lenOf = (a, b) => { if (!isHm(a) || !isHm(b)) return 90; return ((toMin(b) - toMin(a) + 1440) % 1440) || 90; };
const validTz = tz => { if (!tz) return false; try { new Intl.DateTimeFormat('en-US', {timeZone: tz}); return true; } catch (e) { return false; } };
const DTF = {};
const dtf = tz => DTF[tz] || (DTF[tz] = new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'}));
function wall(ms, tz) { const o = {}; for (const p of dtf(tz).formatToParts(new Date(ms))) o[p.type] = p.value; return o; }
function offsetMs(ms, tz) { const o = wall(ms, tz); return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute) - Math.floor(ms / 60000) * 60000; }
const ZM = new Map();
function zonedMs(date, hm, tz) {
  const k = date + hm + tz;
  if (ZM.has(k)) return ZM.get(k);
  const a = date.split('-').map(Number);
  const guess = Date.UTC(a[0], a[1] - 1, a[2], +hm.slice(0, 2), +hm.slice(3, 5));
  const o1 = offsetMs(guess, tz);
  let t = guess - o1;
  const o2 = offsetMs(t, tz);
  if (o2 !== o1) t = guess - o2;
  ZM.set(k, t);
  return t;
}
const DI = new Map();
function dayIn(ms, tz) {
  const k = ms + tz;
  if (DI.has(k)) return DI.get(k);
  const o = wall(ms, tz), v = o.year + '-' + o.month + '-' + o.day;
  DI.set(k, v);
  return v;
}
const today = () => { const o = wall(Date.now(), hubTz()); return o.year + '-' + o.month + '-' + o.day; };
const FX = {};
const fx = (tz, o) => { const k = tz + JSON.stringify(o); return FX[k] || (FX[k] = new Intl.DateTimeFormat('en-US', Object.assign({timeZone: tz}, o))); };
const fTime = (ms, tz) => fx(tz, {hour: 'numeric', minute: '2-digit'}).format(ms).replace(':00', '');
function fRange(s, e, tz) { const a = fTime(s, tz), b = fTime(e, tz); return (a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + '\u2013' + b; }
const fDate = s => fx('UTC', {weekday: 'short', month: 'short', day: 'numeric'}).format(pd(s));
const fDateLong = s => fx('UTC', {weekday: 'long', month: 'long', day: 'numeric'}).format(pd(s));
const fShort = s => fx('UTC', {month: 'short', day: 'numeric'}).format(pd(s));
const fMonth = (y, m) => fx('UTC', {month: 'long', year: 'numeric'}).format(Date.UTC(y, m - 1, 1));
/* Times are written in the hub's zone; a phone set to another zone (Central, next door) gets the zone's letters after them. */
let DEVTZ = '';
try { DEVTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
const tzTag = ms => { try { const h = hubTz(); return !DEVTZ || DEVTZ === h || offsetMs(ms, DEVTZ) === offsetMs(ms, h) ? '' : ' ' + zoneAbbr(ms, h); } catch (e) { return ''; } };
function zoneAbbr(ms, tz) { const p = fx(tz, {hour: 'numeric', timeZoneName: 'short'}).formatToParts(ms).find(x => x.type === 'timeZoneName'); return p ? p.value : ''; }
const stamp = ms => { const d = new Date(ms); return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' + p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + '00Z'; };
function rel(d) {
  const n = Math.round((pd(d) - pd(today())) / 864e5);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n > 1 && n < 14) return 'In ' + n + ' days';
  if (n >= 14) return 'In ' + Math.round(n / 7) + ' weeks';
  return '';
}

/* ---------- data ---------- */
function norm(r) {
  r = r && typeof r === 'object' ? r : {};
  const h = Object.assign({name: 'Get involved', place: '', tagline: '', tz: 'America/New_York', welcome: '', faq: [], links: []}, r.hub && typeof r.hub === 'object' ? r.hub : {});
  if (!validTz(h.tz)) h.tz = 'America/New_York';
  h.faq = (Array.isArray(h.faq) ? h.faq : []).filter(x => x && x.q).map(x => ({q: String(x.q), a: String(x.a || '')}));
  h.links = (Array.isArray(h.links) ? h.links : []).filter(x => x && x.label && okUrl(x.url)).map(x => ({label: String(x.label), url: okUrl(x.url)}));
  const groups = (Array.isArray(r.groups) ? r.groups : []).filter(g => g && okId(g.id) && g.name).map(g => Object.assign({}, g, {
    tags: Array.isArray(g.tags) ? g.tags.filter(t => TAGS.some(x => x[0] === t)) : [],
    color: okColor(g.color) || '#5b6b82',
    short: String(g.short || initials(g.name)).slice(0, 3)
  }));
  const ids = new Set(groups.map(g => g.id));
  const events = (Array.isArray(r.events) ? r.events : []).filter(e => e && okId(e.id) && ids.has(e.group) && e.title && isHm(e.start) && ['weekly', 'biweekly', 'monthly', 'once'].includes(e.freq)).map(e => Object.assign({}, e, {
    wd: Math.min(6, Math.max(0, +e.wd || 0)),
    nth: [1, 2, 3, 4, -1].includes(+e.nth) ? +e.nth : 1,
    skip: (Array.isArray(e.skip) ? e.skip : []).map(Number).filter(n => [1, 2, 3, 4, 5, -1].includes(n)),
    tz: validTz(e.tz) ? e.tz : '',
    changes: e.changes && typeof e.changes === 'object' && !Array.isArray(e.changes) ? e.changes : {}
  }));
  /* Who runs each group, as the group publishes it: name, role and where that's listed. */
  const leaders = (Array.isArray(r.leaders) ? r.leaders : []).filter(l => l && ids.has(l.group) && l.name && l.role).map((l, i) => ({group: l.group,
    name: String(l.name).slice(0, 80), role: String(l.role).slice(0, 140), order: l.order !== '' && isFinite(+l.order) ? +l.order : 1000 + i, src: okUrl(l.src) || '', checked: isYmd(l.checked) ? l.checked : ''}));
  return {v: 1, hub: h, groups, events, leaders};
}
let D;
try { D = norm(JSON.parse($('hub-data').textContent)); } catch (e) { D = norm({}); }
const hubTz = () => D.hub.tz;
const evTz = ev => ev.tz || D.hub.tz;
const grp = id => D.groups.find(g => g.id === id);
const evById = id => D.events.find(e => e.id === id);
const hasSample = () => D.groups.some(g => g.sample) || D.events.some(e => e.sample);

/* ---------- schedule engine ---------- */
function nthWeekday(y, m, wd, nth) {
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (nth === -1) {
    const lastDow = new Date(Date.UTC(y, m - 1, days)).getUTCDay();
    return y + '-' + p2(m) + '-' + p2(days - ((lastDow - wd + 7) % 7));
  }
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const day = 1 + ((wd - firstDow + 7) % 7) + (nth - 1) * 7;
  return day <= days ? y + '-' + p2(m) + '-' + p2(day) : null;
}
/* Holiday weeks, when groups often skip a regular meeting. It's a "check first" note, never a cancellation. */
const HOLS = new Map();
function holidayOf(d) {
  if (HOLS.has(d)) return HOLS.get(d);
  const y = +d.slice(0, 4), md = d.slice(5);
  let v = '';
  if (md >= '12-21' || md <= '01-02') v = 'Holiday week';
  else {
    const tg = nthWeekday(y, 11, 4, 4), j4 = y + '-07-04', mon = addDays(j4, -((dowOf(j4) + 6) % 7));
    if (tg && d >= addDays(tg, -3) && d <= addDays(tg, 3)) v = 'Thanksgiving week';
    else if (d >= mon && d <= addDays(mon, 6)) v = 'July 4th week';
    else v = ({[nthWeekday(y, 1, 1, 3)]: 'Martin Luther King Jr. Day', [nthWeekday(y, 2, 1, 3)]: 'Presidents Day', [nthWeekday(y, 5, 1, -1)]: 'Memorial Day', [y + '-06-19']: 'Juneteenth', [nthWeekday(y, 9, 1, 1)]: 'Labor Day', [y + '-11-11']: 'Veterans Day'})[d] || '';
  }
  HOLS.set(d, v);
  return v;
}
function scheduled(ev, from, to) {
  const out = [];
  if (ev.freq === 'once') { if (isYmd(ev.from) && ev.from >= from && ev.from <= to) out.push(ev.from); return out; }
  const lo = isYmd(ev.from) && ev.from > from ? ev.from : from;
  const hi = isYmd(ev.until) && ev.until < to ? ev.until : to;
  if (lo > hi) return out;
  if (ev.freq === 'weekly') {
    /* "skip" drops a week of each month, like every Monday except the first: 1-5 count from the start, -1 is the last. */
    for (let d = addDays(lo, (ev.wd - dowOf(lo) + 7) % 7); d <= hi; d = addDays(d, 7)) {
      if (ev.skip && ev.skip.length && (ev.skip.includes(Math.ceil(+d.slice(8, 10) / 7)) || ev.skip.includes(-1) && addDays(d, 7).slice(5, 7) !== d.slice(5, 7))) continue;
      out.push(d);
    }
  } else if (ev.freq === 'biweekly') {
    if (!isYmd(ev.from)) return out;
    const gap = Math.round((pd(lo) - pd(ev.from)) / 864e5);
    for (let d = addDays(ev.from, Math.max(0, Math.ceil(gap / 14)) * 14); d <= hi; d = addDays(d, 14)) out.push(d);
  } else if (ev.freq === 'monthly') {
    let y = +lo.slice(0, 4), m = +lo.slice(5, 7);
    for (let i = 0; i < 600; i++) {
      if (y + '-' + p2(m) + '-01' > hi) break;
      const d = nthWeekday(y, m, ev.wd, ev.nth);
      if (d && d >= lo && d <= hi) out.push(d);
      if (++m > 12) { m = 1; y++; }
    }
  }
  return out;
}
/* One occurrence per scheduled date; saved changes can move, retime or cancel any one of them. */
function occs(ev, from, to) {
  const tz = evTz(ev), res = [], base = lenOf(ev.start, ev.end);
  for (const key of scheduled(ev, addDays(from, -45), addDays(to, 45))) {
    const c = ev.changes[key] && typeof ev.changes[key] === 'object' ? ev.changes[key] : {};
    const cx = !!c.cancel;
    const date = !cx && isYmd(c.date) ? c.date : key;
    if (date < from || date > to) continue;
    const st = !cx && isHm(c.start) ? c.start : ev.start;
    const len = !cx && isHm(c.end) ? lenOf(st, c.end) : base;
    const s = zonedMs(date, st, tz);
    res.push({ev, key, date, s, e: s + len * 60000, cx, mv: !cx && (date !== key || st !== ev.start), hol: !cx && ev.freq !== 'once' && !Object.keys(c).length ? holidayOf(date) : '', note: String(c.note || ''), place: !cx && c.place ? String(c.place) : '', open: !(!cx && isHm(c.end)) && !isHm(ev.end)});
  }
  return res.sort((a, b) => a.s - b.s);
}
const occAt = (ev, key) => isYmd(key) ? occs(ev, addDays(key, -45), addDays(key, 45)).find(o => o.key === key) || null : null;
let NX = new Map();
function nextOf(ev) {
  if (NX.has(ev.id)) return NX.get(ev.id);
  const now = Date.now(), t = today();
  const o = occs(ev, addDays(t, -1), addDays(t, 420)).find(x => !x.cx && x.e > now) || null;
  NX.set(ev.id, o);
  return o;
}
const groupNext = g => D.events.filter(e => e.group === g.id).map(nextOf).filter(Boolean).sort((a, b) => a.s - b.s)[0] || null;
function upcoming(days) {
  const t = today(), now = Date.now(), out = [];
  for (const ev of D.events) for (const o of occs(ev, addDays(t, -1), addDays(t, days))) if (o.e > now) out.push(o);
  return out.sort((a, b) => a.s - b.s || a.ev.title.localeCompare(b.ev.title));
}
function rule(ev) {
  if (ev.freq === 'weekly') return 'Every ' + WD[ev.wd] + (ev.skip && ev.skip.length ? ' except the ' + ev.skip.map(n => ({1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', '-1': 'last'})[n]).join(' and ') + ' ' + WD[ev.wd] + ' of the month' : '');
  if (ev.freq === 'biweekly') return isYmd(ev.from) ? 'Every other ' + WD[dowOf(ev.from)] : 'Every other week';
  if (ev.freq === 'monthly') return (ev.nth === -1 ? 'Last ' : NTH[ev.nth] + ' ') + WD[ev.wd] + ' of the month';
  return isYmd(ev.from) ? 'One time, ' + fDate(ev.from) : 'One time';
}
function timeText(ev) {
  const tz = evTz(ev), htz = hubTz(), o = nextOf(ev);
  const s = zonedMs(o ? o.key : today(), ev.start, tz), e = s + lenOf(ev.start, ev.end) * 60000;
  return (isHm(ev.end) ? fRange(s, e, htz) : fTime(s, htz)) + tzTag(s) + (tz !== htz ? ' (' + fTime(s, tz) + ' ' + zoneAbbr(s, tz) + ')' : '');
}
const schedText = ev => rule(ev) + ' \u00b7 ' + timeText(ev);
function whenText(o) {
  const htz = hubTz(), tz = evTz(o.ev);
  return (o.open ? fTime(o.s, htz) : fRange(o.s, o.e, htz)) + tzTag(o.s) + (tz !== htz ? ' (' + fTime(o.s, tz) + ' ' + zoneAbbr(o.s, tz) + ')' : '');
}
const placeText = o => o.place || o.ev.place || (o.ev.online ? 'Online' : 'Place to be announced');
