/* Local groups hub: schedule engine, views, elections, officials and Google Sheet loading. */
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

$('app').innerHTML = `<header class="band"><div class="wrap">
<div class="bar" id="bar"><a class="brand" href="#home"><span class="mark">${ICON.mark}</span><span id="place">Local groups</span></a><span class="grow"></span><span class="tools" id="tools"></span></div>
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

/* ---------- calendar links and files ---------- */
function calDetails(o) {
  const g = grp(o.ev.group);
  return [g.name, o.note, o.ev.notes, okUrl(o.ev.online) ? 'Join online: ' + okUrl(o.ev.online) : (o.ev.online || ''), g.tip ? 'First time? ' + g.tip : ''].filter(Boolean).join('\n\n');
}
const calWhere = o => [o.place || o.ev.place, o.ev.address].filter(Boolean).join(', ') || okUrl(o.ev.online) || (o.ev.online ? 'Online' : '');
const calTitle = o => o.ev.title + ' \u2014 ' + grp(o.ev.group).name;
const gcalUrl = o => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: calTitle(o), dates: stamp(o.s) + '/' + stamp(o.e), details: calDetails(o), location: calWhere(o)});
function outlookUrl(o) {
  const iso = ms => new Date(ms).toISOString().slice(0, 19) + 'Z';
  return 'https://outlook.live.com/calendar/0/action/compose?' + new URLSearchParams({path: '/calendar/action/compose', rru: 'addevent', subject: calTitle(o), startdt: iso(o.s), enddt: iso(o.e), location: calWhere(o), body: calDetails(o)});
}
function rrule(ev) {
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  let r = '';
  /* A weekly meeting that skips a week becomes a monthly rule that keeps the other weeks, like the 2nd to 5th Mondays. */
  if (ev.freq === 'weekly' && ev.skip && ev.skip.length) {
    const pos = ev.skip.some(n => n > 0) ? [1, 2, 3, 4, 5].filter(n => !ev.skip.includes(n)) : [-2, -3, -4, -5];
    r = 'FREQ=MONTHLY;BYDAY=' + BY[ev.wd] + ';BYSETPOS=' + pos.join(',');
  } else if (ev.freq === 'weekly') r = 'FREQ=WEEKLY;BYDAY=' + BY[ev.wd];
  else if (ev.freq === 'biweekly') r = 'FREQ=WEEKLY;INTERVAL=2;BYDAY=' + BY[dowOf(ev.from)];
  else if (ev.freq === 'monthly') r = 'FREQ=MONTHLY;BYDAY=' + ev.nth + BY[ev.wd];
  if (r && isYmd(ev.until)) r += ';UNTIL=' + ev.until.replace(/-/g, '') + 'T235959Z';
  return r;
}
function gcalSeries(ev) {
  if (ev.freq === 'once') { const o = nextOf(ev); return o ? gcalUrl(o) : ''; }
  const t = today(), now = Date.now();
  const o = occs(ev, addDays(t, -1), addDays(t, 420)).find(x => !x.cx && !x.mv && x.e > now);
  if (!o) return '';
  const endM = toMin(ev.start) + lenOf(ev.start, ev.end);
  const flat = s => s.replace(/-/g, '');
  const dates = flat(o.key) + 'T' + ev.start.replace(':', '') + '00/' + flat(endM >= 1440 ? addDays(o.key, 1) : o.key) + 'T' + fromMin(endM).replace(':', '') + '00';
  const base = {ev, note: '', place: ''};
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: calTitle(base), dates, ctz: evTz(ev), recur: 'RRULE:' + rrule(ev), details: calDetails(base) + '\n\nDates sometimes change. Check the hub before you go.', location: calWhere(base)});
}
const icsTx = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function icsWrap(body) {
  const fold = l => { let out = l.slice(0, 74), r = l.slice(74); while (r.length) { out += '\r\n ' + r.slice(0, 73); r = r.slice(73); } return out; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Local groups hub//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(body, ['END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
}
const alarm = (trigger, text) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTx(text), 'TRIGGER:' + trigger, 'END:VALARM'];
/* Meetings as timed events. alarms: minutes before the start. */
function icsFor(list, alarms) {
  const L = [], now = stamp(Date.now());
  for (const o of list) {
    if (o.cx) continue;
    L.push('BEGIN:VEVENT', 'UID:' + o.ev.id + '-' + o.key + '@local-groups-hub', 'DTSTAMP:' + now, 'DTSTART:' + stamp(o.s), 'DTEND:' + stamp(o.e), 'SUMMARY:' + icsTx(calTitle(o)), 'LOCATION:' + icsTx(calWhere(o)), 'DESCRIPTION:' + icsTx(calDetails(o)));
    for (const m of alarms || []) L.push(...alarm('-PT' + m + 'M', calTitle(o)));
    L.push('END:VEVENT');
  }
  return icsWrap(L);
}
/* Election dates as all-day events, each with its own alerts (triggers relative to midnight that day). */
function icsDays(items) {
  const L = [], now = stamp(Date.now()), d8 = d => d.replace(/-/g, '');
  for (const x of items) {
    L.push('BEGIN:VEVENT', 'UID:' + x.uid + '@local-groups-hub', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d8(x.d), 'DTEND;VALUE=DATE:' + d8(addDays(x.d2 || x.d, 1)), 'SUMMARY:' + icsTx(x.title), 'DESCRIPTION:' + icsTx(x.desc || ''), 'TRANSP:TRANSPARENT');
    for (const t of x.alarms || []) L.push(...alarm(t, x.title));
    L.push('END:VEVENT');
  }
  return icsWrap(L);
}
function detailsText(o) {
  const g = grp(o.ev.group);
  return [calTitle(o), fDateLong(dayIn(o.s, hubTz())) + ', ' + whenText(o), placeText(o) + (o.ev.address ? ', ' + o.ev.address : ''), okUrl(o.ev.online), o.note, o.ev.notes, g.tip ? 'First time? ' + g.tip : ''].filter(Boolean).join('\n');
}

/* ---------- state ---------- */
const store = k => { try { return window[k]; } catch (e) { return null; } };
const LS = store('localStorage'), SSn = store('sessionStorage');
const get = (st, k, d) => { try { const v = st && st.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const put = (st, k, v) => { try { if (st) { if (v === null) st.removeItem(k); else st.setItem(k, JSON.stringify(v)); } } catch (e) {} };
let S = {tab: 'home', group: '', f: {g: [], first: false, mine: false, plan: false}, cal: '', sel: '', edit: false, sheet: null, picks: [], q: '', more: 0, of: '', oq: '', addr: '', pick: false};
let FOLLOW = get(LS, 'hub.follow', []);
if (!Array.isArray(FOLLOW)) FOLLOW = [];
const CAN = false;
let saving = false;
const saveF = () => put(LS, 'hub.filters', S.f);
const passes = o => (!S.f.g.length || S.f.g.includes(o.ev.group)) && (!S.f.first || o.ev.first) && (!S.f.mine || FOLLOW.includes(o.ev.group)) && (!S.f.plan || going(o));
const editing = () => CAN && S.edit;

/* ---------- shared pieces ---------- */
const gBadge = (g, cls) => g ? `<span class="gb ${cls || ''}" style="background:${g.color};color:${inkOn(g.color)}" aria-hidden="true">${esc(g.short)}</span>` : '';
const occAttrs = o => `data-ev="${esc(o.ev.id)}" data-key="${esc(o.key)}"`;
const followBtn = (g, big) => { const on = FOLLOW.includes(g.id); return big ? `<button class="btn ghost${on ? ' on' : ''}" data-act="follow" data-id="${esc(g.id)}" aria-pressed="${on}">${ICON.star}${on ? 'Following' : 'Follow'}</button>` : `<button class="star${on ? ' on' : ''}" data-act="follow" data-id="${esc(g.id)}" aria-pressed="${on}" aria-label="${on ? 'Following' : 'Follow'} ${esc(g.name)}">${ICON.star}</button>`; };
function editBar() {
  if (!editing()) return '';
  return `<div class="editbar"><p><b>Editing.</b> Saved changes show up for everyone who opens this page.</p><div class="btns"><button class="btn acc" data-act="new-event">${ICON.plus}Meeting</button><button class="btn" data-act="new-group">${ICON.plus}Group</button><button class="btn" data-act="settings">${ICON.gear}Settings</button></div></div>`;
}
function sampleNote() {
  if (!hasSample()) return '';
  if (!CAN) return '<p class="note">Sample groups and meetings. The organizer will swap in the real ones.</p>';
  return `<div class="note">These are sample groups so you can see how the hub works.${S.edit ? ' Tap any meeting or group to change it.' : ' Tap Edit to change them, or clear them all.'}<div class="btns"><button class="btn warn" data-act="clear-samples">Clear all samples</button>${S.edit ? '' : `<button class="btn" data-act="edit">${ICON.edit}Edit</button>`}</div></div>`;
}
function emptyHub() {
  return `<div class="empty"><h3>No groups yet</h3>${CAN ? `<p class="muted">Add your first group, then its meeting schedule.</p><button class="btn acc" data-act="new-group">${ICON.plus}Add a group</button>` : '<p class="muted">The organizer has not added any groups yet. Check back soon.</p>'}</div>`;
}
function chips() {
  if (!D.groups.length) return '';
  if (S.f.mine && !FOLLOW.length) S.f.mine = false;
  const np = planCount();
  if (S.f.plan && !np) S.f.plan = false;
  let h = `<div class="chips" role="group" aria-label="Filters">${np ? `<button class="chip" data-act="fplan" aria-pressed="${S.f.plan}">${ICON.going}My plan (${np})</button>` : ''}<button class="chip" data-act="ffirst" aria-pressed="${S.f.first}"><span class="dot" style="background:var(--accent)"></span>Good first events</button>`;
  if (FOLLOW.length) h += `<button class="chip" data-act="fmine" aria-pressed="${S.f.mine}">${ICON.star}My groups</button>`;
  h += `<button class="chip" data-act="fall" aria-pressed="${!S.f.g.length}">All groups</button>`;
  for (const g of D.groups) h += `<button class="chip" data-act="fg" data-id="${esc(g.id)}" aria-pressed="${S.f.g.includes(g.id)}"><span class="dot" style="background:${g.color}"></span>${esc(g.name)}</button>`;
  return h + '</div>';
}
function evRow(o) {
  const g = grp(o.ev.group), now = Date.now();
  let b = '';
  if (o.cx) b += '<span class="pill cx">Cancelled</span>';
  else {
    if (o.s <= now && o.e > now) b += '<span class="pill now">Happening now</span>';
    if (o.mv) b += `<span class="pill mv">${o.date !== o.key ? 'Moved from ' + esc(fShort(o.key)) : 'New time'}</span>`;
    if (going(o)) b += '<span class="pill going">Going</span>';
    if (o.hol) b += `<span class="pill hol">${esc(o.hol)}: check first</span>`;
  }
  return `<button class="ev${o.cx ? ' cx' : ''}" data-act="occ" ${occAttrs(o)}>${gBadge(g)}<span class="evb"><span class="evt">${esc(whenText(o))}</span><span class="ttl">${esc(o.ev.title)}</span><span class="sub">${esc(g.name)} \u00b7 ${esc(placeText(o))}</span>${o.note ? `<span class="sub chgn">${esc(o.note)}</span>` : ''}${b ? `<span class="badges">${b}</span>` : ''}</span></button>`;
}
function heroCard(o, lab) {
  const g = grp(o.ev.group), d = dayIn(o.s, hubTz());
  return `<button class="next" data-act="occ" ${occAttrs(o)}><span class="nlab"><span class="pill first">${esc(lab || 'Good first event')}</span><span>${esc(rel(d))}</span></span><span class="nwhen">${esc(fDate(d))} \u00b7 ${esc(whenText(o))}</span><span class="nttl">${esc(o.ev.title)}</span><span class="nsub">${gBadge(g, 'sm')}<span>${esc(g.name)} \u00b7 ${esc(placeText(o))}</span></span></button>`;
}

/* ---------- views ---------- */
/* The event at the top of Home: one you're going to, then one from a group you follow, then a good first event. Holiday weeks are skipped. */
function pickNext() {
  const list = upcoming(150).filter(o => !o.cx && !o.hol);
  let o = list.find(x => going(x));
  if (o) return [o, 'You\u2019re going'];
  if ((o = list.find(x => FOLLOW.includes(x.ev.group)))) return [o, 'Your next event'];
  if ((o = list.find(x => x.ev.first))) return [o, 'Good first event'];
  return [null, ''];
}
const avatarBtn = () => { const ini = myInitials(); return `<a class="avatar${S.tab === 'me' ? ' on' : ''}" href="#me" aria-label="Your profile"${S.tab === 'me' ? ' aria-current="page"' : ''}>${ini ? esc(ini) : ICON.user}</a>`; };
const myInitials = () => { const n = tv(ME.name); return n ? initials(n).slice(0, 2) : ''; };
function render() {
  NX = new Map();
  $('place').textContent = D.hub.place || 'Local groups';
  $('tools').innerHTML = installBtn() + avatarBtn();
  const home = S.tab === 'home', evTab = S.tab === 'upcoming' || S.tab === 'calendar';
  let h = '';
  if (home) {
    const soon = upcoming(56).filter(o => !o.cx), ng = D.groups.length, nm = tv(ME.name).split(/\s+/)[0];
    h = `<div><h1 class="hubname">${nm ? 'Hi, ' + esc(nm) : esc(D.hub.name || 'Get involved')}</h1><p class="stats">${ng ? `<b>${ng}</b> local ${ng === 1 ? 'group' : 'groups'} \u00b7 <b>${soon.length}</b> ${soon.length === 1 ? 'event' : 'events'} in the next 8 weeks` : 'Meetings from local groups, all in one place'}</p></div>`;
    const [n, lab] = pickNext();
    if (n) h += heroCard(n, lab);
  }
  $('hero').innerHTML = h;
  const band = document.querySelector('.band');
  if (band) band.classList.toggle('slim', !home);
  const cur = TAB_OF[S.tab] || S.tab;
  if (evTab) S.evv = S.tab;
  $('tabs').innerHTML = TABS.map(t => `<a href="#${t[0] === 'upcoming' && S.evv === 'calendar' ? 'calendar' : t[0]}"${cur === t[0] ? ' aria-current="page"' : ''}>${ICON[t[2]]}<span>${t[1]}</span></a>`).join('');
  /* The slim header has no visible title, so other tabs get a page title for screen readers. */
  const tl = S.tab === 'me' ? 'Your profile' : (TABS.find(t => t[0] === cur) || [0, ''])[1];
  const view = ({home: vHome, upcoming: vUpcoming, calendar: vCalendar, groups: vGroups, start: vStart, vote: vVote, officials: vOfficials, learn: vLearn, me: vMe})[S.tab] || vHome;
  $('main').innerHTML = (home ? '' : `<h1 class="sr-only">${esc((D.hub.name || 'Get involved') + (tl ? ': ' + tl : ''))}</h1>`) + siteNote() + view() + (S.tab === 'me' ? '' : helpBtn());
  if (S.tab === 'learn' && typeof drawMaps === 'function') { drawMaps(); requestAnimationFrame(drawMaps); }
  else if (typeof MAPFS !== 'undefined' && MAPFS) { MAPFS = null; document.documentElement.classList.remove('mapfs'); }
  put(SSn, 'hub.ui', S);
  keepTabs();
}
/* The tab bar stays on screen at any zoom. Pinching zooms the page around a bar that's fixed to the unzoomed page, so
   the bar would slide out of view: while zoomed in, it's moved to the bottom of what's on screen and drawn at its usual
   size. Set up once; it then follows every zoom. (A full-screen map still covers it.) */
function keepTabs() {
  if (keepTabs.on) return;
  const bar = $('tabs'), vv = window.visualViewport;
  if (!bar) return;
  keepTabs.on = true;
  let raf = 0;
  const wide = matchMedia('(min-width: 900px)');
  const place = () => {
    raf = 0;
    if (!vv || wide.matches || vv.scale < 1.01) { if (bar.style.transform) bar.style.transform = bar.style.transformOrigin = ''; return; }
    /* Where the bar sits unzoomed (its bottom edge is the bottom of the page's fixed area), moved to the bottom-left of
       the zoomed-in view and shrunk by the zoom, so it looks the same size as always. */
    const H = bar.offsetTop + bar.offsetHeight, L = bar.offsetLeft;
    bar.style.transformOrigin = '0 100%';
    bar.style.transform = `translate(${vv.offsetLeft - L}px, ${vv.offsetTop + vv.height - H}px) scale(${1 / vv.scale})`;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
  if (vv) { vv.addEventListener('resize', queue); vv.addEventListener('scroll', queue); }
  addEventListener('resize', queue);
  addEventListener('scroll', queue, {passive: true});
  queue();
}
/* One button at the end of every page opens the three ways to help: suggest an event, report a problem, suggest a change. */
function helpBtn() {
  const tab = S.tab === 'officials' ? 'officials' : TAB_OF[S.tab] || S.tab;
  return `<div class="helpone"><button class="btn ghost wide" data-act="help" data-id="${esc(tab)}">${ICON.flag}Suggest an event or report a problem</button></div>`;
}
const evSwitch = () => `<div class="seg" role="group" aria-label="Show events as">${[['upcoming', 'List', 'list'], ['calendar', 'Calendar', 'cal']].map(([k, l, ic]) => `<a href="#${k}"${S.tab === k ? ' aria-current="true"' : ''}>${ICON[ic]}${l}</a>`).join('')}</div>`;
const suggestBox = (gid, txt) => `<div class="suggest"><p class="muted">${esc(txt || 'Know of a meeting or event that isn\u2019t here?')}</p><button class="btn ghost" data-act="report" data-kind="event"${gid ? ` data-id="${esc(gid)}"` : ''}>${ICON.plus}Suggest an event</button></div>`;
/* Agenda and livestream links for government meetings. */
const meetLinks = ev => { const a = okUrl(ev.agenda), w = okUrl(ev.watch); return a || w ? `<div class="btns">${a ? `<a class="btn ghost" href="${esc(a)}" target="_blank" rel="noopener">${ICON.list}Agenda</a>` : ''}${w ? `<a class="btn ghost" href="${esc(w)}" target="_blank" rel="noopener">${ICON.video}Watch live</a>` : ''}</div>` : ''; };
const dayHead = (d, cls) => { const r = rel(d), near = r === 'Today' || r === 'Tomorrow'; return `<h3 class="day${cls ? ' ' + cls : ''}">${esc(near ? r : fDate(d))} <small>${esc(near ? fDate(d) : r)}</small></h3>`; };
function regRow(o) {
  const g = grp(o.ev.group);
  return `<a class="ev reg" href="#group-${esc(g.id)}">${gBadge(g)}<span class="evb"><span class="evt">${esc(schedText(o.ev))}</span><span class="ttl">${esc(o.ev.title)}</span><span class="sub">${esc(g.name)} \u00b7 ${esc(placeText(o))}</span></span>${ICON.right}</a>`;
}
function vUpcoming() {
  if (!D.groups.length) return editBar() + emptyHub();
  const weeks = 8 + 8 * S.more, all = upcoming(weeks * 7).filter(passes), cut = addDays(today(), 14), tz = hubTz();
  const soon = all.filter(o => dayIn(o.s, tz) < cut), later = all.filter(o => dayIn(o.s, tz) >= cut && (o.ev.freq === 'once' || o.cx || o.mv));
  let h = editBar() + evSwitch() + chips() + sampleNote() + '<div class="two"><section aria-label="Upcoming events">', last = '';
  if (!D.events.length) h += `<div class="empty"><h3>No meetings added yet</h3>${CAN ? `<p class="muted">Add each group's regular meetings and they will line up here.</p><button class="btn acc" data-act="new-event">${ICON.plus}Add a meeting</button>` : '<p class="muted">Check back soon.</p>'}</div>`;
  else if (!all.length) h += `<div class="empty"><h3>Nothing matches yet</h3><p class="muted">No events fit these filters in the next ${weeks} weeks.</p><button class="btn pri" data-act="fclear">Show everything</button></div>`;
  else {
    h += '<h2 class="sec2">Next 2 weeks</h2>';
    if (!soon.length) h += '<p class="muted">Nothing in the next 2 weeks.</p>';
    for (const o of soon) { const d = dayIn(o.s, tz); if (d !== last) { last = d; h += dayHead(d); } h += evRow(o); }
    if (later.length) {
      h += '<h2 class="sec2">Later</h2><p class="muted small">Special events, and changes to regular meetings.</p>';
      for (const o of later) { const d = dayIn(o.s, tz); if (d !== last) { last = d; h += dayHead(d); } h += evRow(o); }
    }
    const seen = new Set(), regs = all.filter(o => o.ev.freq !== 'once' && !seen.has(o.ev.id) && seen.add(o.ev.id));
    if (regs.length) h += '<h2 class="sec2">Regular meetings</h2><p class="muted small">Tap one for every upcoming date.</p>' + regs.map(regRow).join('');
    if (S.more < 6) h += `<div class="btns mt"><button class="btn ghost" data-act="more">Look further ahead</button></div>`;
  }
  h += '</section><aside class="side" aria-label="Groups"><h2 class="day">Groups</h2>';
  for (const g of D.groups) { const nx = groupNext(g); h += `<a class="mini" href="#group-${esc(g.id)}">${gBadge(g, 'sm')}<span><b>${esc(g.name)}</b><small>${nx ? 'Next: ' + esc(fDate(dayIn(nx.s, hubTz()))) : 'No dates yet'}</small></span></a>`; }
  return h + '</aside></div>' + statusLine();
}
function vCalendar() {
  const t = today(), ym = /^\d{4}-\d{2}$/.test(S.cal) ? S.cal : t.slice(0, 7), y = +ym.slice(0, 4), m = +ym.slice(5, 7);
  const first = ym + '-01', lastD = ym + '-' + p2(new Date(Date.UTC(y, m, 0)).getUTCDate());
  const start = addDays(first, -dowOf(first)), end = addDays(lastD, 6 - dowOf(lastD)), by = {};
  for (const ev of D.events) for (const o of occs(ev, start, end)) if (passes(o)) { const d = dayIn(o.s, hubTz()); (by[d] = by[d] || []).push(o); }
  Object.values(by).forEach(a => a.sort((p, q) => p.s - q.s));
  const sel = isYmd(S.sel) && S.sel >= start && S.sel <= end ? S.sel : (t >= first && t <= lastD ? t : first);
  let h = editBar() + evSwitch() + `<div class="hd"><h2>${esc(fMonth(y, m))}</h2><div class="btns"><button class="ibtn" data-act="mprev" aria-label="Previous month">${ICON.left}</button><button class="btn ghost" data-act="mtoday">Today</button><button class="ibtn" data-act="mnext" aria-label="Next month">${ICON.right}</button></div></div>` + chips() + sampleNote();
  h += '<div class="cal">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<div class="dow" aria-hidden="true">${x}</div>`).join('');
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const list = by[d] || [], n = list.length;
    const dots = list.slice(0, 4).map(o => `<i style="background:${grp(o.ev.group).color}"${o.cx ? ' class="cxd"' : ''}></i>`).join('') + (n > 4 ? '+' + (n - 4) : '');
    const lbls = list.slice(0, 3).map(o => { const g = grp(o.ev.group); return `<span style="background:${g.color};color:${inkOn(g.color)}${o.cx ? ';text-decoration:line-through;opacity:.6' : ''}">${esc(fTime(o.s, hubTz()).replace(/\s?([AP])M$/, (x, a) => a.toLowerCase()))} ${esc(g.short)}</span>`; }).join('') + (n > 3 ? `<span class="muted">+${n - 3} more</span>` : '');
    const label = fDate(d) + (n ? ', ' + n + (n > 1 ? ' events' : ' event') : ', no events');
    h += `<button class="cell${d.slice(0, 7) !== ym ? ' out' : ''}${d === t ? ' today' : ''}" data-act="day" data-d="${d}" aria-pressed="${d === sel}" aria-label="${esc(label)}"><span class="n">${+d.slice(8)}</span><span class="dots">${dots}</span><span class="lbls">${lbls}</span></button>`;
  }
  const sl = by[sel] || [];
  return h + `</div><section aria-label="Selected day"><h2 class="day">${esc(fDateLong(sel))}</h2>${sl.length ? sl.map(evRow).join('') : '<p class="muted">Nothing scheduled this day.</p>'}</section>`;
}
/* Search words match anywhere, ignoring a plural "s", so "pachyderms", "GOP" and "YR" all find their groups. */
const stemW = w => w.length > 3 ? w.replace(/(es|s)$/, '') : w;
function textHas(text, q) { const t = String(text).toLowerCase(); return tv(q).toLowerCase().split(/\s+/).filter(Boolean).every(w => t.includes(w) || t.includes(stemW(w))); }
const gText = g => [g.name, g.short, initials(g.name), g.focus, g.about].concat(g.tags.map(tagLabel), leadersOf(g).map(l => l.name)).join(' ');
function groupCards() {
  const q = tv(S.q).toLowerCase();
  const list = D.groups.filter(g => !q || textHas(gText(g), q));
  if (!list.length) return `<p class="muted">No groups match \u201c${esc(S.q)}\u201d.</p>`;
  return list.map(g => {
    const evs = D.events.filter(e => e.group === g.id), nx = groupNext(g);
    const top = leadersOf(g)[0];
    return `<article class="gcard sm" data-act="group" data-id="${esc(g.id)}">${gBadge(g)}<div class="gbody"><h3><a href="#group-${esc(g.id)}">${esc(g.name)}</a></h3>${nx ? `<p class="meets">Next: <b>${esc(fDate(dayIn(nx.s, hubTz())))}</b> \u00b7 ${esc(whenText(nx))}</p>` : `<p class="muted when2">${esc(g.when || 'No regular schedule listed')}</p>`}${top ? `<p class="lead1">${esc(top.role.length > 30 ? 'Led by' : top.role)}: ${esc(top.name)}</p>` : evs.length ? '' : ''}</div>${followBtn(g)}</article>`;
  }).join('');
}
function vGroups() {
  if (S.group) return vGroup(grp(S.group));
  let h = editBar() + `<div class="hd"><h2>Groups</h2>${editing() ? `<button class="btn acc" data-act="new-group">${ICON.plus}Add group</button>` : ''}</div>`;
  if (!D.groups.length) return h + emptyHub();
  h += `<a class="newhere" href="#start">${ICON.flag}<span><b>New here? Start here</b><small>Find a group that fits what you’re after, and what to expect the first time.</small></span>${ICON.right}</a>`;
  h += `<p class="muted">${D.groups.length} local ${D.groups.length === 1 ? 'group' : 'groups'}. Tap one to see when it meets and how to join.</p>` + sampleNote();
  h += `<label class="search">${ICON.search}<input id="gq" type="search" placeholder="Search groups or topics" autocomplete="off" value="${esc(S.q)}" aria-label="Search groups"></label>`;
  return h + `<div class="grid" id="ggrid">${groupCards()}</div>`;
}
function seriesBlock(ev) {
  const t = today(), now = Date.now(), gs = gcalSeries(ev);
  const next = occs(ev, addDays(t, -1), addDays(t, 200)).filter(o => o.e > now).slice(0, 5);
  return `<div class="series"><div><p class="ttl">${esc(ev.title)} <span class="muted">\u00b7 ${esc(TYPES[ev.type] || 'Meeting')}</span></p><p class="meets">${esc(schedText(ev))}</p><p class="muted">${esc(placeText({ev}))}</p>${ev.first ? '<span class="pill first">Good first event</span>' : ''}${ev.sure === 'reported' ? '<span class="pill rep">Confirm time</span>' : ''}${ev.notes ? `<p class="small">${esc(ev.notes)}</p>` : ''}${meetLinks(ev)}</div>${next.length ? `<div class="dates">${next.map(o => `<button class="dchip${o.cx ? ' cxd' : ''}" data-act="occ" ${occAttrs(o)} aria-label="${esc(fDate(dayIn(o.s, hubTz())) + (o.cx ? ', cancelled' : o.mv ? ', changed' : ''))}">${esc(fShort(dayIn(o.s, hubTz())))}${o.mv ? ' \u00b7 changed' : ''}</button>`).join('')}</div>` : '<p class="muted">No upcoming dates.</p>'}<div class="btns">${gs ? `<a class="btn" href="${esc(gs)}" target="_blank" rel="noopener">${ICON.calPlus}${ev.freq === 'once' ? 'Add to Google Calendar' : 'Add every date to Google Calendar'}</a>` : ''}${editing() ? `<button class="btn" data-act="edit-event" data-ev="${esc(ev.id)}">${ICON.edit}Edit</button>` : ''}</div></div>`;
}
function vGroup(g) {
  if (!g) return saving ? '' : `<a class="back" href="#groups">${ICON.left}All groups</a><div class="empty"><h3>This group is not listed anymore</h3></div>`;
  const evs = D.events.filter(e => e.group === g.id), mail = okEmail(g.email);
  let h = `<a class="back" href="#groups">${ICON.left}All groups</a>` + editBar();
  h += `<div class="ghead">${gBadge(g, 'lg')}<div><h2>${esc(g.name)}</h2>${g.focus ? `<p class="muted">${esc(g.focus)}</p>` : ''}</div></div>`;
  h += `<div class="btns">${okUrl(g.signup) ? `<a class="btn acc" href="${esc(okUrl(g.signup))}" target="_blank" rel="noopener">${ICON.check}Join or sign up</a>` : ''}${followBtn(g, true)}${okUrl(g.web) ? `<a class="btn ghost" href="${esc(okUrl(g.web))}" target="_blank" rel="noopener">${ICON.link}Website</a>` : ''}${okUrl(g.social) ? `<a class="btn ghost" href="${esc(okUrl(g.social))}" target="_blank" rel="noopener">${ICON.link}Social page</a>` : ''}${editing() ? `<button class="btn" data-act="edit-group" data-id="${esc(g.id)}">${ICON.edit}Edit group</button>` : ''}</div>`;
  h += '<div class="cols"><div><section class="sec"><h3>When they meet</h3>' + (evs.length ? (g.when ? `<p class="muted">${esc(g.when)}</p>` : '') + evs.map(seriesBlock).join('') : `<p>${esc(g.when || 'No regular schedule is listed yet.')}</p>`);
  if (!evs.length && okUrl(g.agenda)) h += `<div class="btns"><a class="btn ghost" href="${esc(okUrl(g.agenda))}" target="_blank" rel="noopener">${ICON.list}Meeting dates and agendas</a></div>`;
  if (!evs.length) h += suggestBox(g.id, /facebook\.com/i.test(g.social || '') ? 'Saw an upcoming event on their Facebook page? Send it in, with the link, and it can go on the calendar.' : 'Know when they meet next?');
  if (editing()) h += `<button class="btn acc" data-act="new-event" data-group="${esc(g.id)}">${ICON.plus}Add a meeting</button>`;
  h += '</section></div><div>';
  if (g.tip) h += `<section class="sec"><h3>First time?</h3><p class="tip">${esc(g.tip)}</p></section>`;
  if (g.about) h += `<section class="sec"><h3>About</h3><p>${esc(g.about)}</p></section>`;
  if (g.membership) h += `<section class="sec"><h3>Membership</h3><p>${esc(g.membership)}</p></section>`;
  h += leadBlock(g);
  if (g.contact || mail) h += `<section class="sec"><h3>Contact</h3>${g.contact ? `<p>${esc(g.contact)}</p>` : ''}${mail ? `<p>${ICON.mail.replace('<svg ', '<svg style="vertical-align:-6px;margin-right:8px" ')}<a href="mailto:${esc(mail)}">${esc(mail)}</a></p>` : ''}</section>`;
  h += `<div class="srcs">${okUrl(g.src) ? `<a class="srcl" href="${esc(okUrl(g.src))}" target="_blank" rel="noopener">${ICON.link}Source: ${esc(host(okUrl(g.src)))}</a>` : ''}${reportBtn('group', g.id)}</div>`;
  return h + '</div></div>';
}
/* Who runs a group: its Leaders rows, or for a government body the officers on the Officials list. */
const GOV_OF = {council: ['city-council'], commission: ['county-commission'], schoolboard: ['school-board', 'superintendent']};
const rankOf = t => /^(chair|chairman|chairwoman|president)$/i.test(t) ? 0 : /vice|pro tem/i.test(t) ? 1 : 2;
function leadersOf(g) {
  const own = (D.leaders || []).filter(l => l.group === g.id).sort((a, b) => a.order - b.order);
  if (own.length) return own;
  const offs = GOV_OF[g.id];
  if (!offs || typeof C === 'undefined' || !C.officials) return [];
  return offs.flatMap(k => C.officials.filter(x => x.office === k && isCurrent(x) && (x.title || offOf(x).seat === 'none')).map(x => ({name: x.name, role: x.title || offOf(x).label, off: x.id, rank: x.title ? rankOf(x.title) : 3})))
    .sort((a, b) => a.rank - b.rank);
}
function leadBlock(g) {
  const L = leadersOf(g), gov = GOV_OF[g.id];
  if (!L.length && !g.lead) return '';
  let h = '<section class="sec"><h3>Who runs it</h3>';
  if (g.lead) h += `<p class="muted">${esc(g.lead)}</p>`;
  if (L.length) h += '<ul class="leaders">' + L.map(l => `<li>${l.off ? `<button class="lnk" data-act="off" data-id="${esc(l.off)}">${esc(l.name)}</button>` : `<b>${esc(l.name)}</b>`}<span>${esc(l.role)}</span></li>`).join('') + '</ul>';
  const src = (L.find(l => l.src) || {}).src, chk = L.map(l => l.checked).filter(Boolean).sort().pop();
  if (src || chk) h += `<p class="small muted">${src ? `As listed on <a href="${esc(src)}" target="_blank" rel="noopener">${esc(host(src))}</a>` : 'Checked'}${chk ? (src ? ', checked ' : ' ') + esc(fShort(chk) + ', ' + chk.slice(0, 4)) : ''}. Something changed? Use \u201cReport a mistake\u201d below.</p>`;
  if (gov) h += `<div class="btns"><button class="btn ghost" data-act="offq" data-q="${esc((C.offices[gov[0]] || {}).label || '')}">${ICON.gov}See every member</button></div>`;
  return h + '</section>';
}
function matches() {
  if (!S.picks.length) return '<p class="muted mt">Choose one or more to see the groups that fit.</p>';
  const list = D.groups.map(g => ({g, n: g.tags.filter(t => S.picks.includes(t)).length, o: D.events.filter(e => e.group === g.id && e.first).map(nextOf).filter(Boolean).sort((a, b) => a.s - b.s)[0] || groupNext(g)})).filter(x => x.n).sort((a, b) => b.n - a.n || (a.o ? a.o.s : 9e15) - (b.o ? b.o.s : 9e15));
  if (!list.length) return '<p class="muted mt">No group lists that yet. Browse all groups or try another choice.</p>';
  return '<div class="grid mt">' + list.map(({g, o}) => `<div class="gcard">${gBadge(g)}<div class="gbody"><h3>${esc(g.name)}</h3><p class="muted">Good for: ${esc(g.tags.filter(t => S.picks.includes(t)).map(tagLabel).join(', '))}</p>${o ? `<p>${o.ev.first ? 'Good first event' : 'Next'}: <b>${esc(o.ev.title)}</b>, ${esc(fDate(dayIn(o.s, hubTz())))} \u00b7 ${esc(whenText(o))}</p>` : ''}<div class="btns">${o ? `<button class="btn pri" data-act="occ" ${occAttrs(o)}>See event</button>` : ''}<a class="btn ghost" href="#group-${esc(g.id)}">About the group</a></div></div></div>`).join('') + '</div>';
}
function vStart() {
  let h = `<a class="back" href="#groups">${ICON.left}All groups</a>` + editBar() + `<div class="hd"><h2>New here? Start here.</h2>${editing() ? `<button class="btn" data-act="settings">${ICON.edit}Edit this guide</button>` : ''}</div>`;
  if (D.hub.welcome) h += `<p class="lede">${esc(D.hub.welcome)}</p>`;
  h += '<div class="steps"><div class="step"><h3>Pick a group</h3><p>Choose what you are after below to see the groups that fit.</p></div><div class="step"><h3>Go to a good first event</h3><p>Look for the <span class="pill first">Good first event</span> tag on socials, trainings and open meetings where newcomers are expected.</p></div><div class="step"><h3>Say hello</h3><p>Introduce yourself to the contact on the group\u2019s page. Bringing a friend makes the first time easier.</p></div></div>';
  h += `<section class="sec"><h3>What are you looking for?</h3><div class="chips wrapr" role="group" aria-label="Interests">${TAGS.map(t => `<button class="chip" data-act="pick" data-tag="${t[0]}" aria-pressed="${S.picks.includes(t[0])}">${esc(t[2])}</button>`).join('')}</div>${matches()}</section>`;
  h += `<a class="newhere" href="#learn">${ICON.book}<span><b>How does local government work?</b><small>Who does what in the city, the county and the state, who chooses whom, and the words you\u2019ll hear at meetings.</small></span>${ICON.right}</a>`;
  if (D.hub.faq.length) h += '<section class="sec"><h3>Questions people ask</h3>' + D.hub.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('') + '</section>';
  if (D.hub.links.length) h += '<section class="sec"><h3>Useful links</h3>' + D.hub.links.map(l => `<a class="lrow" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span>${esc(host(l.url))}</span></a>`).join('') + '</section>';
  return h;
}

/* ---------- my plan, reminders, sharing, directions ---------- */
const planKey = o => o.ev.id + '@' + o.key;
let PLAN = get(LS, 'hub.plan', []);
if (!Array.isArray(PLAN)) PLAN = [];
PLAN = PLAN.filter(k => typeof k === 'string' && /@\d{4}-\d{2}-\d{2}$/.test(k) && k.slice(-10) >= addDays(today(), -30));
const going = o => PLAN.includes(planKey(o));
const planCount = () => upcoming(400).filter(o => !o.cx && going(o)).length;
function toggleGoing(o) {
  const k = planKey(o), i = PLAN.indexOf(k);
  if (i < 0) PLAN.push(k); else PLAN.splice(i, 1);
  put(LS, 'hub.plan', PLAN);
  return i < 0;
}
const isApple = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const mapUrl = q => isApple() ? 'https://maps.apple.com/?daddr=' + encodeURIComponent(q) : 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q);
const mapQuery = o => o.place && !o.ev.address ? o.place + ', ' + (D.hub.place || '') : o.ev.address || '';
/* Calendar alerts: 1 day and 1 hour before. Repeating meetings get their next 6 months of dates, so changes and cancellations stay right. */
const ALERTS = [1440, 60];
function remindList(ev, key, all) {
  const t = today(), now = Date.now();
  if (!all) { const o = occAt(ev, key); return o && !o.cx && o.e > now ? [o] : []; }
  return occs(ev, addDays(t, -1), addDays(t, 183)).filter(o => !o.cx && o.e > now).slice(0, 30);
}
function shareText(o) {
  const d = dayIn(o.s, hubTz());
  return `Want to come with me? ${o.ev.title} (${grp(o.ev.group).name}), ${fDate(d)} at ${fTime(o.s, hubTz())}, ${placeText(o)}.`;
}
const shareUrl = o => { try { const u = new URL(location.href); u.hash = 'e-' + o.key.replace(/-/g, '') + '-' + o.ev.id; return u.href; } catch (e) { return ''; } };

/* ---------- civic data: officials, elections, districts ---------- */
/* When someone leaves office and no one is listed after them, the seat shows as Vacant instead of disappearing. */
function vacantSeats(list) {
  const t = today(), out = [];
  for (const x of list) {
    if (!x.until || x.until > t) continue;
    const same = y => y !== x && y.office === x.office && y.district === x.district && (y.area || '') === (x.area || '');
    if (list.some(y => same(y) && (!y.until || y.until > t) && (!y.from || y.from <= addDays(t, 400)))) continue;
    if (list.some(y => same(y) && y.until && y.until > x.until)) continue;
    if (out.some(v => v.office === x.office && v.district === x.district && v.area === x.area)) continue;
    out.push({id: 'vacant-' + x.id, name: 'Vacant', vacant: true, office: x.office, district: x.district, party: '', title: '', since: '', term: '', last: '', from: x.until, until: '',
      phone: '', email: '', web: '', address: '', area: x.area, note: 'This seat has been empty since ' + fDateLong(x.until) + ', ' + x.until.slice(0, 4) + ', when ' + x.name + ' left. It stays empty until someone is appointed or elected.', src: x.src, row: 0});
  }
  return out;
}
function normCivic(r) {
  r = r && typeof r === 'object' ? r : {};
  const offices = r.offices && typeof r.offices === 'object' ? r.offices : {};
  const s = v => v == null ? '' : String(v), d8 = v => isYmd(v) ? v : '';
  const officials = (Array.isArray(r.officials) ? r.officials : []).filter(x => x && x.name && offices[x.office]).map((x, i) => ({
    id: okId(x.id) ? String(x.id) : 'o' + i, name: s(x.name), office: s(x.office), district: s(x.district).replace(/^(district|dist\.?)\s*/i, ''),
    party: ['R', 'D', 'I', 'N'].includes(x.party) ? x.party : '', title: s(x.title), since: s(x.since), term: s(x.term), last: s(x.last),
    from: d8(x.from), until: d8(x.until), phone: s(x.phone), email: okEmail(x.email), web: okUrl(x.web), address: s(x.address), area: s(x.area),
    note: s(x.note), src: okUrl(x.src), appt: ['R', 'D', 'I'].includes(x.appt) ? x.appt : '', appointer: s(x.appointer).slice(0, 80),
    conf: ['R', 'D', 'I'].includes(x.conf) ? x.conf : '', won: s(x.won).slice(0, 20), row: +x.row || 0
  }));
  const elections = (Array.isArray(r.elections) ? r.elections : []).filter(e => e && e.name && isYmd(e.date)).map((e, i) => ({
    id: okId(e.id) ? String(e.id) : 'e' + i, name: s(e.name), date: e.date, kind: s(e.kind), status: e.status === 'law' ? 'law' : 'official',
    ballot: s(e.ballot || e.races), seats: s(e.seats), who: s(e.who),
    register: d8(e.register), early: d8(e.early), earlyEnd: d8(e.earlyEnd), absentee: d8(e.absentee), results: okUrl(e.results), src: okUrl(e.src), note: s(e.note), row: +e.row || 0
  })).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const z = r.zips && typeof r.zips === 'object' ? r.zips : {};
  const dist = r.districts && typeof r.districts === 'object' ? r.districts : {};
  const facts = {};
  if (r.facts && typeof r.facts === 'object') for (const [k, v] of Object.entries(r.facts)) if (typeof v === 'string' && v.trim()) facts[k] = v.trim().slice(0, 160);
  const loc = r.locale && typeof r.locale === 'object' ? r.locale : {}, pw = r.pollwork && typeof r.pollwork === 'object' ? r.pollwork : {};
  const candidates = (Array.isArray(r.candidates) ? r.candidates : []).filter(c => c && c.name && c.election && offices[c.office]).map((c, i) => ({
    id: okId(c.id) ? String(c.id) : 'c' + i, election: s(c.election), office: s(c.office), district: s(c.district).replace(/^(district|dist\.?)\s*/i, ''),
    name: s(c.name), party: ['R', 'D', 'I', 'N'].includes(c.party) ? c.party : '', incumbent: !!c.incumbent, web: okUrl(c.web), src: okUrl(c.src), row: +c.row || 0}));
  return {asOf: isYmd(r.asOf) ? r.asOf : '', offices, officials: officials.concat(vacantSeats(officials)), elections, facts, candidates,
    locale: Object.fromEntries(Object.entries(loc).filter(([k, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, 200)])),
    pollwork: {title: s(pw.title) || 'Work the polls', text: s(pw.text), url: okUrl(pw.url)}, gov: r.gov && typeof r.gov === 'object' && Array.isArray(r.gov.levels) ? r.gov : null,
    rules: (Array.isArray(r.rules) ? r.rules : []).filter(x => x && x.t).map(x => ({t: s(x.t), b: s(x.b), u: okUrl(x.u)})),
    links: (Array.isArray(r.links) ? r.links : []).filter(x => x && x.label && okUrl(x.url)).map(x => ({label: s(x.label), url: okUrl(x.url)})),
    zips: {whole: Array.isArray(z.whole) ? z.whole.map(String) : [], part: Array.isArray(z.part) ? z.part.map(String) : []},
    districts: {cc: +dist.cc || 9, comm: +dist.comm || 11, hd: Array.isArray(dist.hd) ? dist.hd.map(String) : [], sd: Array.isArray(dist.sd) ? dist.sd.map(String) : [], cd: Array.isArray(dist.cd) ? dist.cd.map(String) : []}};
}
let CIVIC_RAW = {};
try { CIVIC_RAW = JSON.parse($('civic-data').textContent); } catch (e) {}
let C = normCivic(CIVIC_RAW);
const PARTY = {R: 'Republican', D: 'Democrat', I: 'Independent', N: 'Nonpartisan seat'};
const LOC = Object.assign({state: 'TN', stateName: 'Tennessee', county: 'Hamilton', countyName: 'Hamilton County', city: 'Chattanooga', cityName: 'City of Chattanooga',
  office: 'Hamilton County Election Commission', officeUrl: 'https://elect.hamiltontn.gov/', officePhone: '', example: '1000 Lindsay St, Chattanooga, TN 37402',
  credits: 'official state and county election offices', partyNote: ''}, C.locale);
const LEVELS = [['city', LOC.cityName], ['town', 'Other towns'], ['county', LOC.countyName], ['school', 'School board'], ['courts', 'Local courts'], ['state', 'State of ' + LOC.stateName], ['federal', 'Federal']];
/* When someone at the data source last checked the data (Settings: "Data last checked"), or when it was gathered. */
const checkedOn = () => { const d = isYmd((C.facts || {}).checked) ? C.facts.checked : C.asOf; return d ? fx('UTC', {month: 'long', day: 'numeric', year: 'numeric'}).format(pd(d)) : ''; };
/* Officeholders come and go on set dates: someone elected shows as incoming until their start date, and drops off after their end date. */
const isCurrent = x => (!x.from || x.from <= today()) && (!x.until || x.until > today());
const isIncoming = x => !!x.from && x.from > today();
const shown = x => isCurrent(x) || isIncoming(x);
/* When someone took their seat: the month and year from "In office since" (Sept 2022, March 2006, 2010-01, 1/15/2019,
   or a year alone), or else the day they took office. Month -1 means only the year is known. */
const MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function startYm(x) {
  const s = String(x.since || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})\b/);
  if (m && +m[2] >= 1 && +m[2] <= 12) return [+m[1], +m[2] - 1];
  m = s.match(/^(\d{1,2})\/(?:\d{1,2}\/)?(\d{4})\b/);
  if (m && +m[1] >= 1 && +m[1] <= 12) return [+m[2], +m[1] - 1];
  m = s.match(/^([A-Za-z]{3,})\.?\s+(?:\d{1,2},?\s+)?(\d{4})\b/);
  if (m && MON3.includes(m[1].slice(0, 3).toLowerCase())) return [+m[2], MON3.indexOf(m[1].slice(0, 3).toLowerCase())];
  m = s.match(/^(\d{4})\b/);
  if (m) return [+m[1], -1];
  return isYmd(x.from) ? [+x.from.slice(0, 4), +x.from.slice(5, 7) - 1] : null;
}
/* How someone got their seat when it wasn't by election. A justice is "named by" a president or governor, and a body may
   have to confirm the pick: conf is the party that led it then. An elected seat someone was first appointed to says
   "first appointed by". A person shows their party, a body (the County Commission) the party that held its majority. */
const PWORD = {R: 'Republican', D: 'Democratic', I: 'independent'};
function apptInfo(x) {
  const who = String((x && x.appointer) || '').trim();
  if (!who) return null;
  const of = offOf(x), named = !!of.apptBy, person = /^(President|Gov\.|Governor)\s/.test(who), p = PWORD[x.appt];
  const name = person ? who : 'the ' + who, bare = person && named ? who.replace(/^President\s+/, '') : name;
  const tag = p ? (person ? `\u00a0(${x.appt})` : ` (${p} majority)`) : '';
  const c = PWORD[x.conf] && of.confBy ? (x.conf === 'I' ? 'an ' : 'a ') + PWORD[x.conf] + '-led ' + of.confBy : '';
  return {named, label: named ? 'Named by' : 'First appointed by', raw: who, name, who: name + tag, short: bare + tag, conf: c};
}
/* Tennessee's appellate judges named before November 2014 took office without a legislative vote (the office's confFrom,
   YYYY-MM, is when the vote began): true for one of them, who shows that instead of the party that led the legislature. */
function preConf(x) {
  const of = offOf(x), m = String(of.confFrom || '').match(/^(\d{4})-(\d{2})$/), st = x.appointer && !x.conf ? startYm(x) : null;
  return !!(m && st && (st[0] < +m[1] || st[0] === +m[1] && st[1] < +m[2] - 1));
}
/* The lines under a name in a member list, short enough to fit a phone's width: "Named by George W. Bush (R)" and
   "Confirmed by an R-led Senate"; "First appointed by Gov. Bill Haslam (R)"; or, for someone whose first way into an
   elected seat was an election, "First elected by voters". */
const apptLines = x => {
  const a = apptInfo(x), of = offOf(x);
  if (!a) return x.won ? ['First elected by voters'] : [];
  return [a.label + ' ' + a.short, PWORD[x.conf] && of.confBy ? 'Confirmed by ' + (x.conf === 'D' ? 'a ' : 'an ') + x.conf + '-led ' + of.confBy : preConf(x) ? of.preConf || '' : ''];
};
/* How long someone has held their seat, counted to today: [short ("7 yrs", "4 mo", "New"), in words ("7 years")].
   Whole years; under a year, months. An earlier stint in the same seat isn't counted. */
function tenure(x) {
  const st = x && !x.vacant && isCurrent(x) ? startYm(x) : null;
  if (!st || st[0] < 1900) return null;
  const t = today(), ny = +t.slice(0, 4), nm = +t.slice(5, 7) - 1;
  const months = st[1] < 0 ? (ny - st[0]) * 12 : (ny - st[0]) * 12 + nm - st[1];
  if (months < 0) return null;
  if (st[1] < 0 && months < 12) return ['<1 yr', 'under a year'];
  if (months < 1) return ['New', 'under a month'];
  if (months < 12) return [months + ' mo', months + (months === 1 ? ' month' : ' months')];
  const y = Math.floor(months / 12);
  return [y + (y === 1 ? ' yr' : ' yrs'), y + (y === 1 ? ' year' : ' years')];
}
/* "Seats" on a ballot, written like "school-board 1,2,4,7; state-senate even; us-senate class 1". */
function parseSeats(str) {
  return String(str || '').split(/;|\n/).map(t => t.trim().toLowerCase()).filter(Boolean).map(t => {
    const m = t.match(/^([a-z-]+)\s*(.*)$/) || [t, t, ''];
    const rest = m[2].trim(), cls = (rest.match(/class\s*(\d)/) || [])[1] || '';
    return {key: m[1], parity: /\beven\b/.test(rest) ? 'even' : /\bodd\b/.test(rest) ? 'odd' : '', cls, nums: !cls && /\d/.test(rest) ? nums(rest) : null};
  });
}
function seatHas(seat, district) {
  const d = String(district || '').toLowerCase();
  if (seat.cls) return d.replace(/\D/g, '') === seat.cls;
  if (seat.parity) return /^\d+$/.test(d) && (+d % 2 === 0) === (seat.parity === 'even');
  if (seat.nums) return seat.nums.has(String(+d.replace(/\D/g, '') || ''));
  return true;
}
const SEATS_CACHE = new Map();
const seatsOf = e => { if (!SEATS_CACHE.has(e.seats)) SEATS_CACHE.set(e.seats, parseSeats(e.seats)); return SEATS_CACHE.get(e.seats); };
/* Every election, past or future, that puts this official's seat on the ballot, oldest first. */
const raceDates = x => C.elections.filter(e => seatsOf(e).some(s => s.key === x.office && seatHas(s, x.district))).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const sameRace = (a, b) => pd(b.date) - pd(a.date) < 270 * 864e5;
/* The seat's next race: a primary and the general it feeds come within months of each other, so both show.
   A later election for the same seat (the President in 2028 and 2032) is a different race and stays out. */
const nextElections = x => {
  const all = raceDates(x), i = all.findIndex(e => e.date >= today());
  if (i < 0) return [];
  const L = [all[i]];
  if (all[i + 1] && sameRace(all[i], all[i + 1])) L.push(all[i + 1]);
  else if ((i > 0 && sameRace(all[i - 1], all[i])) || x.party === 'N' || offOf(x).noParty) L.general = true; /* nonpartisan seats have no primary */
  return L;
};
/* With two matches, the first is the primary and the second the general. A lone match that follows a primary
   months earlier is that race's general (August county generals sit on rows named for the state primary). */
const kindWord = (e, i, n, L) => e.kind === 'city' ? 'city election' : n > 1 ? (i ? 'general' : 'primary') : L && L.general ? 'general' : e.kind === 'primary' ? 'primary' : e.kind === 'special' ? 'special election' : 'general';
function nextText(x, short) {
  if (x.until && !isIncoming(x)) return short ? '' : 'Leaving office ' + fDateLong(x.until) + ', ' + x.until.slice(0, 4) + '.';
  const L = nextElections(x);
  if (!L.length) return short ? '' : 'Not scheduled yet. New dates show up here once they\u2019re added.';
  return L.map((e, i) => (short ? fShort(e.date) + ', ' + e.date.slice(0, 4) : fDate(e.date) + ', ' + e.date.slice(0, 4)) + ' (' + kindWord(e, i, L.length, L) + ')').join(short ? ' \u00b7 ' : '; then ');
}
function cleanMy(m) {
  if (!m || typeof m !== 'object') return null;
  const s = (v, n) => typeof v === 'string' ? v.slice(0, n || 12) : '';
  const out = {county: s(m.county, 40), state: s(m.state, 4), place: s(m.place, 60), cc: s(m.cc), comm: s(m.comm), hd: s(m.hd), sd: s(m.sd), cd: s(m.cd), label: s(m.label, 140), via: s(m.via), part: !!m.part, at: +m.at || 0};
  return out.county || out.place || out.comm || out.hd || out.sd ? out : null;
}
let MY = cleanMy(get(LS, 'hub.my', null));
const saveMy = m => { MY = cleanMy(m); put(LS, 'hub.my', MY); };
const inCity = () => !!MY && MY.place === LOC.city;
const inCounty = () => !!MY && MY.county === LOC.county;
const dLabel = x => !x.district ? '' : /^(class|division|part|seat|ward|eastern|middle|western)\b/i.test(x.district) ? x.district : 'District ' + x.district;
const offOf = x => C.offices[x.office] || {label: x.office, level: 'other', seat: '', term: 0, role: '', who: ''};
function mineOff(x) {
  if (!MY || !isCurrent(x) && !isIncoming(x)) return false;
  const seat = offOf(x).seat;
  if (seat === 'state') return !MY.state || MY.state === LOC.state;
  if (seat === 'county') return inCounty();
  if (seat === 'city') return inCity();
  if (seat === 'cc') return inCity() && MY.cc === x.district;
  if (seat === 'comm') return inCounty() && MY.comm === x.district;
  if (seat === 'hd') return MY.hd === x.district;
  if (seat === 'sd') return MY.sd === x.district;
  if (seat === 'cd') return MY.cd === x.district;
  if (seat === 'town') return !!MY.place && !!x.area && MY.place.toLowerCase() === x.area.toLowerCase();
  return false;
}
function nums(t) {
  const out = new Set();
  for (const m of String(t).matchAll(/(\d+)\s*(?:-|\u2013|to|through)\s*(\d+)|(\d+)/g)) {
    if (m[3]) out.add(String(+m[3]));
    else for (let n = +m[1]; n <= +m[2] && n - m[1] < 60; n++) out.add(String(n));
  }
  return out;
}
/* Whether an election is on this person's ballot: true, false, or null when their districts aren't known well enough. */
function onBallot(e) {
  if (!MY) return null;
  if (MY.state && MY.state !== LOC.state) return false;
  const seats = seatsOf(e);
  if (!seats.length) return whoOnBallot(e.who);
  let unknown = false;
  for (const s of seats) {
    const seat = (C.offices[s.key] || {seat: 'state'}).seat;
    const mine = seat === 'cc' ? (inCity() ? MY.cc : 'x') : seat === 'comm' ? (inCounty() ? MY.comm : 'x') : seat === 'hd' ? MY.hd : seat === 'sd' ? MY.sd : seat === 'cd' ? MY.cd : null;
    if (seat === 'state') return true;
    if (seat === 'county') { if (inCounty()) return true; continue; }
    if (seat === 'city') { if (inCity()) return true; if (!MY.place) unknown = true; continue; }
    if (mine === 'x') continue;
    if (!s.nums && !s.parity && !s.cls) { if (seat === 'cc' && !MY.place) { unknown = true; continue; } return true; }
    if (!mine) { unknown = true; continue; }
    if (seatHas(s, mine)) return true;
  }
  return unknown ? null : false;
}
function whoOnBallot(who) {
  const parts = String(who || '').toLowerCase().split(/;|\n/).map(x => x.trim()).filter(Boolean);
  if (!parts.length) return null;
  let unknown = false;
  for (const t of parts) {
    if (/statewide|all tennessee/.test(t)) return true;
    if (/council/.test(t)) { if (!inCity()) continue; if (!MY.cc) { unknown = true; continue; } if (nums(t).has(MY.cc)) return true; continue; }
    if (/commission|school board/.test(t)) { if (!inCounty()) continue; if (!MY.comm) { unknown = true; continue; } if (nums(t).has(MY.comm)) return true; continue; }
    if (/senate/.test(t)) { if (!MY.sd) { unknown = true; continue; } if (nums(t).has(MY.sd)) return true; continue; }
    if (/house/.test(t)) { if (!MY.hd) { unknown = true; continue; } if (nums(t).has(MY.hd)) return true; continue; }
    if (/county/.test(t)) { if (inCounty()) return true; continue; }
    if (t.includes(LOC.city.toLowerCase())) { if (inCity()) return true; if (!MY.place) unknown = true; continue; }
    if (MY.place && MY.place !== 'unincorporated' && t.includes(MY.place.toLowerCase())) return true;
    if (!MY.place) unknown = true;
  }
  return unknown ? null : false;
}
function myLines() {
  if (!MY) return [];
  const L = [];
  if (MY.place === LOC.city) L.push(['City', LOC.city + (MY.cc ? ', Council District ' + MY.cc : '')]);
  else if (MY.place === 'unincorporated') L.push(['City', 'Not inside a city']);
  else if (MY.place) L.push(['Town', MY.place]);
  if (MY.county) L.push(['County', MY.county + ' County']);
  if (MY.comm) L.push(['County Commission and school board', 'District ' + MY.comm]);
  if (MY.hd) L.push(['State House', 'District ' + MY.hd]);
  if (MY.sd) L.push(['State Senate', 'District ' + MY.sd]);
  if (MY.cd) L.push(['U.S. House', 'District ' + MY.cd]);
  return L;
}
const myLabel = () => !MY ? '' : MY.via === 'address' ? prettyAddr(MY.label) : MY.via === 'zip' ? 'zip code ' + MY.label : 'the districts you chose';

/* ---------- address and zip lookup ---------- */
const LK = Object.assign({census: 'https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress',
  cityCouncil: 'https://pwgis.chattanooga.gov/arcgis/rest/services/AdminBoundaries/COUNCILMAP/MapServer/0', cityField: 'CITYDST', mcd: true,
  gis: 'https://mapsdev.hamiltontn.gov/hcwa03/rest/services/Live_HamCo/MapServer', commission: 16, council: 15}, (window.HUB_CONFIG || {}).lookup || {});
const PREVIEW = !!(window.HUB_CONFIG || {}).preview;
/* The one-file test copy: everything in one page, no install or offline worker. */
const SINGLE = !!(window.HUB_CONFIG || {}).single;
let jsonpN = 0;
function jsonp(url, ms) {
  return new Promise((res, rej) => {
    const cb = '__hubLookup' + (++jsonpN) + Date.now().toString(36), s = document.createElement('script');
    let t = 0;
    const done = (err, v) => { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); if (err) rej(err); else res(v); };
    t = setTimeout(() => done(new Error('timeout')), ms);
    window[cb] = v => done(null, v);
    s.onerror = () => done(new Error('unreachable'));
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(s);
  });
}
/* Point-in-district checks on ArcGIS map services, by JSONP, so they work from any web address. */
async function gisQuery(url, x, y, max, field, ms) {
  const r = await jsonp(url + '/query?' + new URLSearchParams({geometry: x + ',' + y, geometryType: 'esriGeometryPoint', inSR: '4326', spatialRel: 'esriSpatialRelIntersects', outFields: field || '*', returnGeometry: 'false', f: 'json'}), ms || 12000);
  const a = r && Array.isArray(r.features) && r.features[0] && r.features[0].attributes;
  if (!a) return '';
  const keys = Object.keys(a), order = (field && field !== '*' ? [field] : []).concat(keys.filter(k => /dist/i.test(k)), keys.filter(k => /^(name|label|number|num|council)$/i.test(k)));
  for (const k of order) { const n = String(a[k] == null ? '' : a[k]).match(/\d+/); if (n && +n[0] >= 1 && +n[0] <= max) return String(+n[0]); }
  return '';
}
const gisDistrict = (layer, x, y, max) => gisQuery(LK.gis + '/' + layer, x, y, max, '*', 12000);
/* City Council district: the city's own map first, then the county's copy if the city's doesn't answer. */
async function councilDistrict(x, y) {
  const max = C.districts.cc;
  if (LK.cityCouncil) { try { const d = await gisQuery(LK.cityCouncil, x, y, max, LK.cityField || '*', 10000); if (d) return d; } catch (e) {} }
  if (LK.gis && LK.council != null && LK.council !== '') { try { return await gisDistrict(LK.council, x, y, max); } catch (e) {} }
  return '';
}
async function lookupAddress(q) {
  const r = await jsonp(LK.census + '?' + new URLSearchParams({address: q, benchmark: 'Public_AR_Current', vintage: 'Current_Current', layers: 'all', format: 'jsonp'}), 20000);
  const m = r && r.result && Array.isArray(r.result.addressMatches) ? r.result.addressMatches[0] : null;
  if (!m) return null;
  const g = m.geographies || {};
  const layer = re => { for (const k of Object.keys(g)) if (re.test(k) && Array.isArray(g[k]) && g[k][0]) return g[k][0]; return null; };
  const num = f => { if (!f) return ''; const b = String(f.BASENAME || '').match(/\d+/) || String(f.NAME || '').match(/\d+/); return b ? String(+b[0]) : ''; };
  const county = layer(/^counties$/i), place = layer(/incorporated places/i), st = layer(/^states$/i);
  const out = {county: county ? String(county.BASENAME || county.NAME || '').replace(/\s+county$/i, '') : '',
    state: String((m.addressComponents || {}).state || (st && st.STUSAB) || '').toUpperCase(),
    place: place ? String(place.BASENAME || place.NAME || '').replace(/\s+(city|town)$/i, '') : 'unincorporated',
    sd: num(layer(/legislative districts\s*-\s*upper/i)), hd: num(layer(/legislative districts\s*-\s*lower/i)), cd: num(layer(/congressional districts/i)),
    cc: '', comm: '', label: m.matchedAddress || q, via: 'address', at: Date.now(), local: 'skip'};
  const x = m.coordinates ? +m.coordinates.x : NaN, y = m.coordinates ? +m.coordinates.y : NaN;
  if (out.county === LOC.county) {
    /* In Hamilton County the Census Bureau's county subdivisions, "District 1" to "District 11", are the County Commission
       districts, which the school board shares. Checked against the Election Commission's precinct list in December 2026. */
    const sub = LK.mcd ? layer(/^county subdivisions$/i) : null, subN = sub && /^district\s+\d+$/i.test(String(sub.NAME || '').trim()) ? num(sub) : '';
    if (subN && +subN >= 1 && +subN <= C.districts.comm) out.comm = subN;
    if (isFinite(x) && isFinite(y)) {
      const [comm, cc] = await Promise.all([out.comm ? Promise.resolve(out.comm) : gisDistrict(LK.commission, x, y, C.districts.comm).catch(() => ''), out.place === LOC.city ? councilDistrict(x, y) : Promise.resolve('')]);
      out.comm = comm; out.cc = cc;
    }
    out.local = out.comm && (out.cc || out.place !== LOC.city) ? 'ok' : out.comm ? 'nocouncil' : 'missing';
  }
  return out;
}
function zipLookup(z) {
  if (C.zips.whole.includes(z)) return {county: LOC.county, state: LOC.state, place: '', label: z, via: 'zip', at: Date.now()};
  if (C.zips.part.includes(z)) return {county: LOC.county, state: LOC.state, place: '', label: z, via: 'zip', part: true, at: Date.now()};
  return null;
}
let LOOK = {busy: false, msg: '', bad: false, pick: false};
async function runLookup(q) {
  q = tv(q);
  if (!q) { LOOK = {busy: false, msg: 'Type your street address, or a 5-digit zip code.', bad: true, pick: LOOK.pick}; return render(); }
  if (/^\d{5}(-\d{4})?$/.test(q)) {
    const z = zipLookup(q.slice(0, 5));
    if (!z) { LOOK = {busy: false, msg: `That zip code isn\u2019t in ${LOC.countyName}. This app covers ${LOC.countyName}, ${LOC.stateName}.`, bad: true, pick: false}; return render(); }
    saveMy(z);
    LOOK = {busy: false, msg: z.part ? `That zip code is partly in ${LOC.countyName}. Add your street address to be sure.` : `Showing everything for ${LOC.countyName} voters. Add your street address to see your exact districts.`, bad: false, pick: false};
    return render();
  }
  if (PREVIEW) { LOOK = {busy: false, msg: 'Address lookup works in the online version of the app. In this preview, choose your districts instead.', bad: true, pick: true}; return render(); }
  LOOK = {busy: true, msg: '', bad: false, pick: false};
  render();
  try {
    const r = await lookupAddress(q);
    if (!r) LOOK = {busy: false, msg: `We couldn\u2019t find that address. Add the city and zip, like \u201c${LOC.example}\u201d.`, bad: true, pick: false};
    else if (r.state && r.state !== LOC.state) LOOK = {busy: false, msg: `That address isn\u2019t in ${LOC.stateName}. This app covers ${LOC.countyName}, ${LOC.stateName}.`, bad: true, pick: false};
    else {
      saveMy(r);
      if (r.county && r.county !== LOC.county) LOOK = {busy: false, msg: `That address is in ${r.county} County. Local offices here are for ${LOC.countyName}, so only the state ones apply to you.`, bad: true, pick: false};
      else if (r.local === 'missing') LOOK = {busy: false, msg: 'We found your state districts but couldn\u2019t reach the county map for your local ones. Pick them below.', bad: true, pick: true};
      else if (r.local === 'nocouncil') LOOK = {busy: false, msg: 'We found your districts, but the city\u2019s map didn\u2019t answer for your City Council district. Pick it below, or try again later.', bad: true, pick: true};
      else LOOK = {busy: false, msg: 'Found your districts. They\u2019re saved on this phone only.', bad: false, pick: false};
    }
  } catch (e) {
    LOOK = {busy: false, msg: navigator.onLine === false ? 'You\u2019re offline, so the address lookup can\u2019t run. Choose your districts below, or try again when you\u2019re back online.' : 'Couldn\u2019t reach the address lookup. Downloaded copies and previews of the app can\u2019t reach it even when you\u2019re online; the online version can. Choose your districts below for now.', bad: true, pick: true};
  }
  render();
}

/* ---------- elections ---------- */
function keyDates(e) {
  const L = [];
  if (e.register) L.push({k: 'register', label: 'Last day to register', d: e.register});
  if (e.early) L.push({k: 'early', label: 'Early voting', d: e.early, d2: e.earlyEnd});
  if (e.absentee) L.push({k: 'absentee', label: 'Last day to ask for a mail ballot', d: e.absentee});
  L.push({k: 'day', label: 'Election Day', d: e.date});
  return L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
const ballotPill = e => { const b = onBallot(e); return b === true ? '<span class="pill going">On your ballot</span>' : b === false ? '<span class="pill">Not in your area</span>' : ''; };
const statusPill = e => e.status === 'law' ? '<span class="pill rep">Date set by state law</span>' : '<span class="pill">Date posted</span>';
const gcalDay = (title, d, d2, details) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: title, dates: d.replace(/-/g, '') + '/' + addDays(d2 || d, 1).replace(/-/g, ''), details: details || ''});
const upcomingElections = () => C.elections.filter(e => e.date >= today());
const pastElections = () => C.elections.filter(e => e.date < today()).reverse();

/* ---------- views: Vote ---------- */
function myBlock() {
  const L = myLines();
  let h = '<section class="sec mybox" aria-label="Your districts">';
  if (MY) {
    h += `<h3>Your districts</h3><p class="muted">From ${esc(myLabel())}.</p><dl class="myd">${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    if (MY.via === 'zip') h += '<p class="muted">A zip code can cross district lines, so district races aren\u2019t filtered yet.</p>';
  } else h += '<h3>Find your districts</h3><p class="muted">See what\u2019s on your ballot and who represents you. Enter your address, or a zip code for a quick look.</p>';
  h += `<form class="look" id="lookf" autocomplete="on"><label class="fld" for="addr">${MY ? 'Look up another address' : 'Street address or zip code'}<input id="addr" name="addr" type="text" inputmode="text" autocomplete="street-address" placeholder="${esc(LOC.example)}" value="${esc(S.addr || '')}"></label>`;
  h += `<div class="btns"><button class="btn pri" type="submit"${LOOK.busy ? ' disabled' : ''}>${LOOK.busy ? 'Looking up\u2026' : ICON.search + 'Find my districts'}</button><button class="btn ghost" type="button" data-act="pickmy" aria-expanded="${!!(LOOK.pick || S.pick)}">Choose them myself</button>${MY ? '<button class="btn ghost" type="button" data-act="clearmy">Forget my districts</button>' : ''}</div></form>`;
  if (LOOK.msg) h += `<p class="${LOOK.bad ? 'chg' : 'note'}" role="status">${esc(LOOK.msg)}</p>` + (LOOK.bad ? siteBtn() : '');
  if (LOOK.pick || S.pick) h += pickForm();
  h += '<p class="note">Your address goes to the U.S. Census Bureau\u2019s address finder, and the map point it finds goes to the city\u2019s or county\u2019s map, to work out your districts. The result stays on this phone.</p>';
  return h + '</section>';
}
function pickForm() {
  const m = MY || {}, opt = (v, cur, label) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label || v)}</option>`;
  const range = n => Array.from({length: n}, (_, i) => String(i + 1));
  const place = m.place === LOC.city ? LOC.city : m.place === 'unincorporated' ? 'unincorporated' : m.place ? 'town' : '';
  let h = '<div class="pick" id="pickf"><h3>Choose your districts</h3>';
  h += `<label class="fld" for="my-place">Do you live in the ${esc(LOC.cityName)}?<select id="my-place">${opt('', place, 'Not sure')}${opt(LOC.city, place, 'Yes, in ' + LOC.city)}${opt('town', place, 'No, in another town')}${opt('unincorporated', place, 'No, not inside a city')}</select></label>`;
  h += `<label class="fld" for="my-cc">City Council district<select id="my-cc">${opt('', m.cc, 'Not sure')}${range(C.districts.cc).map(d => opt(d, m.cc, 'District ' + d)).join('')}</select><small>Only if you live in ${esc(LOC.city)}.</small></label>`;
  h += `<label class="fld" for="my-comm">County Commission and school board district<select id="my-comm">${opt('', m.comm, 'Not sure')}${range(C.districts.comm).map(d => opt(d, m.comm, 'District ' + d)).join('')}</select></label>`;
  h += `<label class="fld" for="my-hd">State House district<select id="my-hd">${opt('', m.hd, 'Not sure')}${C.districts.hd.map(d => opt(d, m.hd, 'District ' + d)).join('')}</select></label>`;
  h += `<label class="fld" for="my-sd">State Senate district<select id="my-sd">${opt('', m.sd, 'Not sure')}${C.districts.sd.map(d => opt(d, m.sd, 'District ' + d)).join('')}</select></label>`;
  h += `<div class="btns"><button class="btn pri" type="button" data-act="savemy">Save my districts</button></div>`;
  const maps = C.links.filter(l => /map|lookup|precinct/i.test(l.label));
  if (maps.length) h += '<p class="muted mt">Not sure? These official maps show the lines:</p>' + maps.map(l => `<a class="lrow" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span>${esc(host(l.url))}</span></a>`).join('');
  return h + '</div>';
}
function seatRows() {
  if (!MY) return '';
  const mine = C.officials.filter(x => isCurrent(x) && mineOff(x));
  if (!mine.length) return '';
  const rows = LEVELS.map(([lv, name]) => {
    const list = mine.filter(x => offOf(x).level === lv);
    if (!list.length) return '';
    return `<h4 class="lvl">${esc(name)}</h4>` + list.map(x => { const nx = nextText(x, true); return `<button class="seat" data-act="off" data-id="${esc(x.id)}"><span><b>${esc(offOf(x).label)}${x.district ? ' ' + esc(dLabel(x)) : ''}</b><small>${esc(x.name)}${x.party ? ' \u00b7 ' + esc(PARTY[x.party]) : ''}</small>${nx ? `<small>Next election: ${esc(nx.split(' \u00b7 ')[0])}</small>` : ''}</span>${ICON.right}</button>`; }).join('');
  }).join('');
  return `<section class="sec"><h3>What you vote for</h3><p class="muted">The seats on your ballot, who holds each one now, and when it\u2019s next up for election. Tap one for details.</p>${rows}</section>`;
}
function elecRow(e) {
  const b = ballotPill(e);
  return `<tr data-act="elec" data-id="${esc(e.id)}" tabindex="0"><td><b>${esc(fDate(e.date))}, ${esc(e.date.slice(0, 4))}</b></td><td>${esc(e.name)}${b ? '<br>' + b : ''}</td><td>${esc(e.ballot)}</td></tr>`;
}
function elecCard(e) {
  return `<article class="elec past"><div class="eh"><span class="edate"><b>${esc(fShort(e.date))}</b><small>${esc(e.date.slice(0, 4))}</small></span><div><h4>${esc(e.name)}</h4></div></div>${e.ballot ? `<p>${esc(e.ballot)}</p>` : ''}${e.results || e.src ? `<div class="srcs">${e.results ? `<a class="srcl" href="${esc(e.results)}" target="_blank" rel="noopener">${ICON.link}Results</a>` : ''}${e.src && e.src !== e.results ? `<a class="srcl" href="${esc(e.src)}" target="_blank" rel="noopener">${ICON.link}Source: ${esc(host(e.src))}</a>` : ''}</div>` : ''}</article>`;
}
function nextUpCard(e) {
  const d = rel(e.date);
  return `<button class="nextel" data-act="elec" data-id="${esc(e.id)}"><span class="kick">Next election${d ? ' \u00b7 ' + esc(d) : ''}</span><b class="big">${esc(fDateLong(e.date))}, ${esc(e.date.slice(0, 4))}</b><span>${esc(e.name)}</span><span class="badges">${ballotPill(e)}${statusPill(e)}</span><span class="muted">${esc(e.ballot)}</span><span class="lnk">${C.candidates.some(c => c.election === e.id) ? 'Who\u2019s running, reminders and details' : 'Reminders and details'}${ICON.right}</span></button>`;
}
/* People in the county's other towns get a pointer to their own council, until its members are in the Officials tab. */
function townCard() {
  if (!MY || !MY.place || MY.place === LOC.city || MY.place === 'unincorporated' || MY.place === 'another town' || !inCounty()) return '';
  if (C.officials.some(x => offOf(x).seat === 'town' && mineOff(x))) return '';
  const slug = MY.place.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  return `<section class="sec town"><h3>Your town: ${esc(MY.place)}</h3><p>${esc(MY.place)} has its own elected council or commission. It passes the town\u2019s budget and local laws, separate from the county.</p><div class="btns"><a class="btn" href="https://www.mtas.tennessee.edu/directories/cities/${esc(slug)}" target="_blank" rel="noopener">${ICON.link}See who\u2019s on it</a></div><p class="muted small">From the University of Tennessee\u2019s town directory (MTAS).</p></section>`;
}
function soonCard(e) {
  const d = rel(e.date);
  return `<button class="nextel sm" data-act="elec" data-id="${esc(e.id)}"><span class="kick">Then${d ? ' \u00b7 ' + esc(d) : ''}</span><b>${esc(fDateLong(e.date))}, ${esc(e.date.slice(0, 4))}</b><span>${esc(e.name)}</span><span class="badges">${ballotPill(e)}${statusPill(e)}</span></button>`;
}
function myMini() {
  /* A zip code is only a rough match, so the full address box stays until there's a street address. */
  if (!MY || MY.via !== 'address' || LOOK.msg || LOOK.pick || S.pick) return myBlock();
  return `<section class="sec mini2" aria-label="Your districts"><h3>Your districts</h3><p class="dline">${myLines().map(([k, v]) => `<span><small>${esc(k)}</small>${esc(v)}</span>`).join('')}</p><p class="small"><a href="#me">Change your address in your profile</a></p></section>`;
}
/* The seats of yours on the next ballot that has any, with who holds each now. */
function upNext() {
  if (!MY) return '';
  const mine = C.officials.filter(x => (isCurrent(x) || x.vacant) && mineOff(x)), firsts = mine.map(x => [x, nextElections(x)[0]]).filter(p => p[1]);
  if (!firsts.length) return '';
  const d0 = firsts.reduce((m, p) => p[1].date < m ? p[1].date : m, '9999-12-31'), e0 = firsts.find(p => p[1].date === d0)[1];
  const rows = firsts.filter(p => p[1].date === d0).map(([x]) => `<button class="seat" data-act="off" data-id="${esc(x.id)}"><span><b>${esc(offOf(x).label)}${x.district ? ' ' + esc(dLabel(x)) : ''}</b><small>${esc(x.name)}${x.party ? ' \u00b7 ' + esc(PARTY[x.party]) : ''}</small></span>${ICON.right}</button>`).join('');
  return `<section class="sec"><h3>Your seats up next</h3><p class="muted">On the ${esc(fDate(e0.date))}, ${esc(e0.date.slice(0, 4))} ballot (${esc(e0.name)}). Tap one for details.</p>${rows}<p class="small mt"><a href="#officials">All your officials (${mine.filter(x => !x.vacant).length})</a></p></section>`;
}
function vVote() {
  const next = upcomingElections(), past = pastElections();
  let h = '<div class="hd"><h2>Your vote</h2></div>';
  if (next.length) h += nextUpCard(next[0]) + (next[1] ? soonCard(next[1]) : '');
  h += myMini() + townCard() + upNext();
  if (next.length) {
    const last = next[next.length - 1].date.slice(0, 4);
    h += `<section class="sec"><details class="pastbox"><summary>All elections through ${esc(last)} (${next.length})</summary><div class="scroll"><table class="etable"><thead><tr><th>Date</th><th>Election</th><th>On the ballot for ${esc(D.hub.place || 'local')} voters</th></tr></thead><tbody>${next.map(elecRow).join('')}</tbody></table></div>`;
    h += `<p class="note">Tap an election for reminders${C.candidates.length ? ' and who\u2019s running' : ''}. Dates marked \u201cset by state law\u201d follow ${esc(LOC.stateName)}\u2019s fixed schedule; the Election Commission posts registration and early-voting deadlines closer to each one.</p></details></section>`;
  } else h += `<section class="sec"><h3>Upcoming elections</h3><div class="empty"><h3>No new election dates yet</h3><p class="muted">They\u2019ll show up here with reminders as soon as they\u2019re added.</p><a class="btn" href="https://elect.hamiltontn.gov/" target="_blank" rel="noopener">${ICON.link}Election Commission</a></div></section>`;
  h += pollCard();
  h += `<section class="sec"><h3>Voting rules in ${esc(LOC.stateName)}</h3>` + C.rules.map(r => `<details><summary>${esc(r.t)}</summary><p>${esc(r.b)}</p>${r.u ? `<p class="srcs"><a class="srcl" href="${esc(r.u)}" target="_blank" rel="noopener">${ICON.link}Source: ${esc(host(r.u))}</a></p>` : ''}</details>`).join('') + '</section>';
  if (past.length) h += `<section class="sec"><details class="pastbox"><summary>Past elections (${past.length})</summary>${past.map(elecCard).join('')}</details></section>`;
  if (C.links.length) h += '<section class="sec"><h3>Official links</h3>' + C.links.map(l => `<a class="lrow" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span>${esc(host(l.url))}</span></a>`).join('') + '</section>';
  return h + civicFoot();
}
function civicFoot() {
  const ck = checkedOn();
  return `<p class="note">Election rules and dates come from ${esc(LOC.credits)}. Always confirm with the official source.</p>${ck ? `<p class="checked">${ICON.check}Data last checked ${esc(ck)}</p>` : ''}`;
}
function pollCard() {
  const p = C.pollwork;
  if (!p || !p.url) return '';
  return `<section class="sec pollw"><h3>${esc(p.title)}</h3>${p.text ? `<p>${esc(p.text)}</p>` : ''}<div class="btns"><a class="btn acc" href="${esc(p.url)}" target="_blank" rel="noopener">${ICON.check}Sign up to work the polls</a></div></section>`;
}
/* Who's running: candidates for one election, grouped by seat, with the voter's own races first. */
function candList(e) {
  const list = C.candidates.filter(c => c.election === e.id);
  if (!list.length) return '';
  const seats = new Map();
  for (const c of list) { const k = c.office + '|' + c.district; if (!seats.has(k)) seats.set(k, []); seats.get(k).push(c); }
  const mine = k => { const [office, district] = k.split('|'); return mineOff({office, district, from: '', until: ''}); };
  const rows = [...seats].sort((a, b) => (mine(b[0]) - mine(a[0])) || (a[0] < b[0] ? -1 : 1)).map(([k, cs]) => {
    const [office, district] = k.split('|'), of = C.offices[office] || {label: office};
    return `<div class="crace"><p class="ttl">${esc(of.label)}${district ? ', ' + esc(dLabel({district})) : ''}${mine(k) ? ' <span class="pill going">On your ballot</span>' : ''}</p>${cs.map(c => `<p class="cand"><span class="pty p${esc(c.party || 'X')}" aria-hidden="true">${esc(c.party === 'N' ? 'NP' : c.party || '\u2013')}</span><span><b>${esc(c.name)}</b><small>${esc((c.party ? PARTY[c.party] : of.noParty ? 'Nonpartisan race' : 'Party not listed') + (c.incumbent ? ' \u00b7 incumbent' : ''))}</small>${c.web ? `<a class="lnk" href="${esc(c.web)}" target="_blank" rel="noopener">Website</a>` : ''}</span></p>`).join('')}</div>`;
  }).join('');
  return rows;
}

/* ---------- views: Officials ---------- */
function offCard(x, inMine) {
  const of = offOf(x), m = mineOff(x) && !inMine, nl = x.vacant ? null : nextLine(x);
  return `<button class="ocard" data-act="off" data-id="${esc(x.id)}"><span class="pty p${esc(x.party || 'X')}" aria-hidden="true">${esc(x.party === 'N' ? 'NP' : x.party || '\u2013')}</span><span class="ob"><b>${esc(x.name)}</b><span>${esc(of.label)}${x.district ? ', ' + esc(dLabel(x)) : ''}${x.title ? ' \u00b7 ' + esc(x.title) : ''}</span><small>${esc(of.noParty ? (of.chosen || '').split(/[,;]/)[0] : x.party ? PARTY[x.party] : 'Party not listed')}${x.area ? ' \u00b7 ' + esc(x.area) : ''}</small>${nl ? `<small>${esc(nl[0])}: ${esc(nl[1])}</small>` : ''}<span class="badges">${isIncoming(x) ? `<span class="pill first">Takes office ${esc(fShort(x.from))}</span>` : ''}${x.until && isCurrent(x) ? `<span class="pill">Leaves ${esc(fShort(x.until))}</span>` : ''}${m ? '<span class="pill going">Yours</span>' : ''}</span></span></button>`;
}
function vOfficials() {
  const f = S.of === 'mine' && !MY ? 'all' : S.of || (MY ? 'mine' : 'all'), q = tv(S.oq).toLowerCase();
  let h = `<a class="back" href="#learn">${ICON.left}Learn</a><div class="hd"><h2>Who\u2019s who</h2></div>`;
  h += MY ? `<p class="muted">Using ${esc(myLabel())}. <a href="#me">Change</a></p>` : `<p class="note">Add your address in <a href="#me">your profile</a> to see just your officials.</p>`;
  const fl = (MY ? [['mine', 'Yours']] : []).concat([['all', 'Everyone']], LEVELS.map(l => [l[0], l[1].replace('City of ', '').replace('State of ', '')]));
  h += `<div class="chips" role="group" aria-label="Show">${fl.map(([k, l]) => `<button class="chip" data-act="ofil" data-id="${k}" aria-pressed="${f === k}">${esc(l)}</button>`).join('')}</div>`;
  h += `<label class="search">${ICON.search}<input id="oq" type="search" placeholder="Search names, offices or areas" autocomplete="off" value="${esc(S.oq || '')}" aria-label="Search officials"></label>`;
  const ck = checkedOn();
  return h + (f === 'mine' ? townCard() : '') + `<div id="olist">${offList(f, q)}</div>` + `<p class="note">Party is shown for partisan offices.${LOC.partyNote ? ' ' + esc(LOC.partyNote) : ''} Some state offices are filled by the legislature or the courts instead of by voters. Each person\u2019s next election comes from the elections on the Vote tab. <a href="#learn">How it all fits together</a>.</p>${ck ? `<p class="checked">${ICON.check}Data last checked ${esc(ck)}</p>` : ''}`;
}
function offList(f, q) {
  const list = C.officials.filter(x => shown(x) && (f === 'mine' ? mineOff(x) : f === 'all' || offOf(x).level === f) && (!q || textHas([x.name, offOf(x).label, x.area, x.title, dLabel(x), PARTY[x.party] || '', offOf(x).role || ''].join(' '), q)));
  if (!list.length) return `<div class="empty"><h3>No one matches</h3><p class="muted">${f === 'mine' ? 'Add your address in your profile, or show everyone.' : 'Try another search.'}</p></div>`;
  const fold = f === 'all' && !q;
  return (fold ? '<p class="muted small">Tap a level to see its officials.</p>' : '') + LEVELS.map(([lv, name]) => {
    const part = list.filter(x => offOf(x).level === lv);
    if (!part.length) return '';
    if (fold) return `<details class="olv lv-${esc(lv)}" data-lv="${esc(lv)}"${OOPEN.has(lv) ? ' open' : ''}><summary><span>${esc(name)}</span><small>${part.length} ${part.length === 1 ? 'person' : 'people'}</small></summary><div class="grid">${part.map(x => offCard(x)).join('')}</div></details>`;
    return `<h3 class="day">${esc(name)} <small>${part.length}</small></h3><div class="grid">${part.map(x => offCard(x, f === 'mine')).join('')}</div>`;
  }).join('');
}
const OOPEN = new Set();

/* ---------- Learn: how each level of government works ----------
   The content comes from C.gov (one state's data), and names, party splits and dates are filled in from the live
   officials, elections and Settings, so this page stays current without anyone editing it. */
const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const monYear = d => MS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
const GOVL = () => (C.gov && Array.isArray(C.gov.levels) ? C.gov.levels : []);
const LEARN_OF = {city: 'city', county: 'county', school: 'county', state: 'state', federal: 'federal'};
const LVNAME = {city: 'city', county: 'county', state: 'state', federal: 'federal'};
const nowHolders = k => C.officials.filter(x => x.office === k && isCurrent(x));
function whoText(k) {
  const of = C.offices[k] || {}, inc = C.officials.filter(x => x.office === k && isIncoming(x));
  const nm = x => (x.title && !/chair|vice/i.test(x.title) ? x.title + ' ' : '') + x.name + (!of.noParty && x.party && x.party !== 'N' ? ' (' + x.party + ')' : '');
  let t = nowHolders(k).map(nm).join(', ');
  if (inc.length) t += (t ? '. ' : '') + inc.map(x => nm(x) + ' takes office ' + fDateLong(x.from) + ', ' + x.from.slice(0, 4)).join('; ');
  return t || 'not listed';
}
function partyText(k) {
  const n = {R: 0, D: 0, I: 0, o: 0};
  nowHolders(k).forEach(x => { if (n[x.party] != null) n[x.party]++; else n.o++; });
  return [[n.R, 'Republican'], [n.D, 'Democrat'], [n.I, 'independent'], [n.o, 'other']].filter(p => p[0]).map(([c, w]) => c + ' ' + w + (c === 1 ? '' : 's')).join(', ') || 'not listed';
}
const titlesText = k => nowHolders(k).filter(x => x.title).map(x => x.title + ': ' + x.name + (x.district ? ' (District ' + x.district + ')' : '')).join('. ');
/* The next general election for a seat. A primary and the general it feeds come within months of each other, so the second one counts. */
function nextFor(key) {
  const groups = new Map();
  for (const e of C.elections) if (e.date >= today()) for (const s of seatsOf(e)) if (s.key === key) {
    const v = s.parity ? s.parity + '-numbered districts' : s.cls ? 'Class ' + s.cls + ' seat' : s.nums ? 'Districts ' + [...s.nums].sort((a, b) => a - b).join(', ') : '';
    if (!groups.has(v)) groups.set(v, []);
    groups.get(v).push(e);
  }
  const out = [...groups].map(([v, l]) => [l[1] && pd(l[1].date) - pd(l[0].date) < 270 * 864e5 ? l[1] : l[0], v]).sort((a, b) => a[0].date < b[0].date ? -1 : 1);
  return out.map(([e, v]) => monYear(e.date) + (v && out.length > 1 ? ' (' + v + ')' : '')).join('; ');
}
/* Offices that voters don't fill: the next pick comes from when the current term began plus the term length. */
function nextSel(x) {
  const of = offOf(x);
  if (of.nextText) return of.nextText;
  const m = String(x.term || '').match(/([A-Za-z]{3})[a-z.]*\s+(\d{4})/), y = m ? +m[2] : +(String(x.term || '').match(/^\d{4}$/) || [0])[0];
  if (!of.term || !y) return '';
  const mi = m ? MS.findIndex(s => s.slice(0, 3).toLowerCase() === m[1].toLowerCase()) : -1;
  return (mi >= 0 ? MS[mi] + ' ' : '') + (y + of.term);
}
function nextLine(x) {
  if (x.until && !isIncoming(x)) return null;
  if (offOf(x).chosen) { const n = nextSel(x); return n ? ['Next selection', n] : null; }
  const nx = nextText(x, true);
  return nx ? ['Next election', nx.split(' \u00b7 ')[0]] : null;
}
function nextElectionText() {
  const up = upcomingElections();
  if (!up.length) return 'no dates posted yet';
  const e = up[0], y = +today().slice(0, 4), ey = +e.date.slice(0, 4);
  const gap = ey - y > 1 ? ' There are no regular elections in ' + (ey - y > 2 ? (y + 1) + '\u2013' + (ey - 1) : y + 1) + '.' : '';
  return fDateLong(e.date) + ', ' + ey + ', ' + e.name.charAt(0).toLowerCase() + e.name.slice(1) + '.' + gap;
}
function fill(t) {
  return esc(String(t || '')).replace(/\{(who|party|titles|next|fact):([a-zA-Z0-9-]+)\}|\{nextelection\}/g, (m, k, a) =>
    !k ? esc(nextElectionText()) : k === 'who' ? esc(whoText(a)) : k === 'party' ? esc(partyText(a)) : k === 'titles' ? esc(titlesText(a))
      : k === 'next' ? esc(nextFor(a) || 'not scheduled yet') : esc((C.facts || {})[a] || 'not listed'));
}
const glanceName = k => { const of = C.offices[k] || {label: k}; return of.label + (of.seats > 1 ? ' (' + of.seats + ' seats)' : ''); };
function howChosen(k) {
  const of = C.offices[k] || {};
  if (of.how) return of.how;
  if (of.chosen) return of.chosen.split(/[,;]/)[0];
  return {state: 'Statewide vote', county: 'Countywide vote', city: 'Citywide vote', cc: 'District vote', comm: 'District vote', hd: 'District vote', sd: 'District vote', cd: 'District vote'}[of.seat] || '';
}
const termText = k => { const of = C.offices[k] || {}; return of.term ? of.term + '-year terms' + (of.limit ? ', ' + of.limit : '') : ''; };
function nextSelFor(k) {
  const of = C.offices[k] || {};
  if (of.nextText) return of.nextText;
  if (of.chosen) { const x = nowHolders(k)[0]; return x ? nextSel(x) : ''; }
  return nextFor(k);
}
const one = k => { const l = k ? nowHolders(k) : []; return l.length === 1 ? l[0] : null; };

function bLayers(b) {
  let h = '<div class="layers">';
  for (const [lv, name, what, offs] of b.rows || []) h += `<div class="layer lv-${esc(lv)}"><h4>${esc(name)}</h4><p class="small">${esc(what)}</p><p class="muted small">${offs.map(k => esc(glanceName(k))).join(' \u00b7 ')}</p></div>`;
  return h + '</div>' + (MY ? `<div class="btns"><a class="btn" href="#officials">${ICON.gov}See who represents you</a></div>` : `<div class="btns"><a class="btn" href="#me">${ICON.search}Find the people who represent you</a></div>`);
}
function bGlance(b) {
  return (b.groups || []).map(([lv, name, keys]) => `<details class="glg lv-${esc(lv)}"><summary><span>${esc(name)} <small>${keys.filter(k => C.offices[k]).length} offices</small></span></summary><div class="glist">` + keys.filter(k => C.offices[k]).map(k => {
    const nx = nextSelFor(k), meta = [termText(k), howChosen(k)].filter(Boolean).join(' \u00b7 '), x = one(k);
    const inner = `<b>${esc(glanceName(k))}</b>${meta ? `<span>${esc(meta)}</span>` : ''}${nx ? `<span class="gnext">Next: ${esc(nx)}</span>` : ''}`;
    return x ? `<button class="gl-row" data-act="off" data-id="${esc(x.id)}">${inner}</button>` : `<div class="gl-row">${inner}</div>`;
  }).join('') + '</div></details>').join('') + (b.note ? `<p class="note">${fill(b.note)}</p>` : '');
}
const bWho = b => `<div class="wlist">${(b.rows || []).map(([t, lv, d]) => `<div class="wrow"><div><b>${esc(t)}</b><span class="pill">${esc(lv)}</span></div><p>${fill(d)}</p></div>`).join('')}</div>`;
const bList = b => `<ul class="llist">${(b.items || []).map(it => Array.isArray(it) ? `<li><b>${esc(it[0])}.</b> ${fill(it[1])}</li>` : `<li>${fill(it)}</li>`).join('')}</ul>`;
const bSteps = b => `<ol class="lsteps">${(b.items || []).map(t => `<li><span>${fill(t)}</span></li>`).join('')}</ol>` + (b.after ? `<p class="after">${fill(b.after)}</p>` : '');
const bFacts = b => `<dl class="facts">${(b.rows || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${fill(v)}</dd></div>`).join('')}</dl>`;
const bTable = b => `<div class="ck">${(b.rows || []).map(r => `<div class="ckrow"><b>${esc(r[0])}</b>${r.slice(1).map((c, i) => `<span><small>${esc((b.head || [])[i + 1] || '')}</small>${fill(c)}</span>`).join('')}</div>`).join('')}</div>`;
function bBranches(b) {
  return `<div class="branches">${(b.items || []).map(it => {
    const k = it.office, x = one(k), lv = k && C.offices[k] ? C.offices[k].level : '';
    const link = !k ? '' : x ? `<button class="lnk" data-act="off" data-id="${esc(x.id)}">More about ${esc(x.name)}</button>` : lv ? `<button class="lnk" data-act="golevel" data-id="${esc(lv)}">See who holds these seats</button>` : '';
    return `<article class="branch"><p class="kick">${esc(it.kind || '')}</p><h4>${esc(it.name)}</h4><p>${fill(it.text)}</p>${it.extra ? `<p class="who">${fill(it.extra)}</p>` : ''}${link}</article>`;
  }).join('')}</div>`;
}
function bFlow(b) {
  return `<div class="flow">${(b.rows || []).map(r => `<div class="frow"><p class="fby">${esc(r.by)}${ICON.down}</p><div class="fpicks">${(r.picks || []).map(([k, label, note]) => {
    const x = one(k), inner = `<b>${esc(label)}</b>${note ? `<small>${esc(note)}</small>` : ''}${x ? `<small class="nm">${esc(x.name)}</small>` : ''}`;
    return x ? `<button class="fpick" data-act="off" data-id="${esc(x.id)}">${inner}</button>` : `<span class="fpick">${inner}</span>`;
  }).join('')}</div></div>`).join('')}</div>`;
}
function bRoster(b) {
  return '<div>' + (b.offices || []).map(k => {
    const of = C.offices[k], nx = nextFor(k);
    return of ? nowHolders(k).map(x => `<button class="seat" data-act="off" data-id="${esc(x.id)}"><span><b>${esc(of.label)}</b><small>${esc(x.name)}${x.party && !of.noParty ? ' \u00b7 ' + esc(PARTY[x.party]) : ''}</small>${nx ? `<small>Next election: ${esc(nx)}</small>` : ''}</span>${ICON.right}</button>`).join('') : '';
  }).join('') + '</div>';
}
const GLOSS = () => GOVL().flatMap(l => (l.blocks || []).filter(b => b && b.type === 'glossary').flatMap(b => (b.items || []).map(([t, d]) => ({t, d, lv: l.id}))));
const bGloss = b => (b.items || []).map(([t, d]) => `<details class="gl"><summary>${esc(t)}</summary><p>${fill(d)}</p></details>`).join('');
const BLOCKS = {layers: bLayers, glance: bGlance, who: bWho, list: bList, steps: bSteps, facts: bFacts, table: bTable, branches: bBranches, flow: bFlow, roster: bRoster, glossary: bGloss};
function srcBox(lists) {
  const seen = new Set(), out = [];
  for (const list of lists) for (const x of list || []) if (Array.isArray(x) && okUrl(x[1]) && !seen.has(okUrl(x[1]))) { seen.add(okUrl(x[1])); out.push(x); }
  return out.length ? `<section class="sec lb"><h3>Sources</h3><div class="srcs">${out.map(x => `<a class="srcl" href="${esc(okUrl(x[1]))}" target="_blank" rel="noopener">${ICON.link}${esc(x[0])}</a>`).join('')}</div></section>` : '';
}
const blockId = (lv, i) => 'lb-' + lv + '-' + i;
function learnBlock(b, i, lv) {
  const f = b && BLOCKS[b.type];
  return f ? `<section class="sec lb" id="${esc(blockId(lv, i))}" tabindex="-1">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${f(b)}</section>` : '';
}
function jumpMenu(cur) {
  const L = (cur.blocks || []).map((b, i) => [b, i]).filter(([b]) => b && b.title && BLOCKS[b.type]);
  if (L.length < 3) return '';
  return `<nav class="jump" aria-label="On this page"><p class="kick">On this page</p><div class="jlinks">${L.map(([b, i]) => `<button class="jl" data-act="jump" data-id="${esc(blockId(cur.id, i))}">${esc(b.title)}</button>`).join('')}</div></nav>`;
}

/* ---------- Learn: quiz ---------- */
const QUIZ = () => (C.gov && Array.isArray(C.gov.quiz) ? C.gov.quiz : []).filter(q => q && q.q && q.a && Array.isArray(q.wrong) && q.wrong.length);
let QZ = {i: 0, pick: -1, score: 0, round: 0};
/* Answer order is shuffled the same way every time a question is drawn, and differently each round. */
function qzOpts(q, i) {
  const o = [{t: q.a, ok: true}].concat(q.wrong.slice(0, 3).map(t => ({t, ok: false})));
  let seed = (i + 1) * 7919 + QZ.round * 104729;
  for (let j = o.length - 1; j > 0; j--) { seed = (seed * 1103515245 + 12345) % 2147483648; const k = seed % (j + 1); [o[j], o[k]] = [o[k], o[j]]; }
  return o;
}
function vQuiz() {
  const Q = QUIZ();
  if (!Q.length) return '';
  if (QZ.i >= Q.length) {
    const n = QZ.score, all = Q.length;
    return `<section class="sec quiz" id="quiz" tabindex="-1"><p class="kick">Quiz done</p><h3 class="qq">You got ${n} of ${all} right</h3><p>${n === all ? 'Every one. You know who chooses whom.' : n >= all * .7 ? 'Nicely done. The pages above cover the ones you missed.' : 'Most people get some of these wrong. Each level\u2019s page explains who chooses whom.'}</p><div class="btns"><button class="btn pri" data-act="qzagain">${ICON.repeat}Try again</button><button class="btn ghost" data-act="lv" data-id="${esc(GOVL()[0].id)}">Back to the start</button></div></section>`;
  }
  const q = Q[QZ.i], opts = qzOpts(q, QZ.i), done = QZ.pick >= 0, right = done && opts[QZ.pick] && opts[QZ.pick].ok;
  let h = `<section class="sec quiz" id="quiz" tabindex="-1"><div class="qtop"><p class="kick">Question ${QZ.i + 1} of ${Q.length}</p><p class="kick">Score ${QZ.score}</p></div><h3 class="qq">${esc(q.q)}</h3><div class="qopts">`;
  h += opts.map((o, j) => {
    const cls = done ? (o.ok ? ' right' : j === QZ.pick ? ' wrong' : ' dim') : '';
    return `<button class="qopt${cls}" data-act="qz" data-id="${j}"${done ? ' aria-disabled="true"' : ''}>${done && o.ok ? ICON.check : done && j === QZ.pick ? ICON.x : ''}<span>${esc(o.t)}</span>${done && o.ok ? '<small>Right answer</small>' : done && j === QZ.pick ? '<small>Your answer</small>' : ''}</button>`;
  }).join('') + '</div>';
  if (done) h += `<div class="qwhy" role="status"><p><b>${right ? 'Right.' : 'Not quite.'}</b> ${fill(q.why)}</p><div class="btns"><button class="btn pri" data-act="qznext">${QZ.i + 1 < Q.length ? 'Next question' : 'See your score'}${ICON.right}</button></div></div>`;
  return h + '</section>';
}
function vLearn() {
  const L = GOVL();
  if (!L.length) return '<div class="empty"><h3>Nothing here yet</h3><p class="muted">This app doesn\u2019t have a guide for this state yet.</p></div>';
  const cur = L.find(l => l.id === S.lv) || L[0], i = L.indexOf(cur), nx = L[i + 1];
  let h = `<a class="newhere who" href="#officials">${ICON.gov}<span><b>Who’s who</b><small>Every city, county, state and federal official, with how to reach them.${MY ? ' Yours come first.' : ''}</small></span>${ICON.right}</a>`;
  h += `<div class="hd"><h2>${esc(C.gov.title || 'How government works')}</h2></div>${C.gov.sub ? `<p class="muted">${esc(C.gov.sub)}</p>` : ''}`;
  const quiz = QUIZ().length > 0, inQuiz = quiz && S.lv === 'quiz';
  h += `<div class="chips lvchips" role="group" aria-label="Level of government">${L.map(l => `<button class="chip" data-act="lv" data-id="${esc(l.id)}" aria-pressed="${!inQuiz && l === cur}">${esc(l.tab)}</button>`).join('')}${quiz ? `<button class="chip" data-act="lv" data-id="quiz" aria-pressed="${inQuiz}">${ICON.check}Quiz</button>` : ''}</div>`;
  if (inQuiz) return h + `<div class="lvhead lv-overview"><h3 class="big">Who chooses whom?</h3><p class="lede">${QUIZ().length} quick questions about who elects, appoints or hires each office. Tap an answer to see if you\u2019re right.</p></div>` + vQuiz();
  h += `<div class="lvhead lv-${esc(cur.id)}"><h3 class="big">${esc(cur.title)}</h3>${cur.intro ? `<p class="lede">${fill(cur.intro)}</p>` : ''}</div>`;
  h += mapBlock(cur.id);
  h += (cur.blocks || []).map((b, j) => learnBlock(b, j, cur.id)).join('');
  h += '<div class="btns">' + (LVNAME[cur.id] ? `<button class="btn" data-act="golevel" data-id="${esc(cur.id)}">${ICON.gov}See the ${esc(LVNAME[cur.id])} officials</button>` : '')
    + (nx ? `<button class="btn ghost" data-act="lv" data-id="${esc(nx.id)}">Next: ${esc(nx.tab)}${ICON.right}</button>` : quiz ? `<button class="btn ghost" data-act="lv" data-id="quiz">${ICON.check}Take the quiz</button>` : `<button class="btn ghost" data-act="lv" data-id="${esc(L[0].id)}">Back to the start</button>`) + '</div>';
  h += srcBox((cur.blocks || []).map(b => b && b.src).concat([cur.src]));
  const ck = checkedOn();
  return h + `<p class="note">Names, party counts and next elections come from the Officials and Vote tabs, so they change when those do. The rules come from the state constitution, the city charter and official sources.</p>${ck ? `<p class="checked">${ICON.check}Data last checked ${esc(ck)}</p>` : ''}`;
}

/* ---------- Home, profile, first-run setup and search ---------- */
/* Reminders the person added, so the profile can list them (the alerts themselves live in the phone's calendar). */
let REMS = get(LS, 'hub.rems', []);
if (!Array.isArray(REMS)) REMS = [];
REMS = REMS.filter(r => r && typeof r.ev === 'string' && isYmd(r.key)).slice(-40);
function noteRem(ev, key, all) {
  REMS = REMS.filter(r => !(r.ev === ev && r.key === key && !!r.all === !!all)).concat([{ev, key, all: !!all}]).slice(-40);
  put(LS, 'hub.rems', REMS);
}
/* Civic passport: a stamp for each kind of meeting you went to, plus a few things you can do. All on this phone, all self-reported. */
const PASS_KINDS = [
  ['council', 'City Council'], ['commission', 'County Commission'], ['schoolboard', 'School board'], ['elections', 'Election Commission'],
  ['party', 'A party or political club'], ['civic', 'A civic or campus group'], ['wrote', 'Wrote to an official'], ['polls', 'Worked the polls'], ['voted', 'Voted']
];
const PASS_DO = {wrote: 'Send a message to one of your officials from Who\u2019s who.', polls: 'Sign up on the Vote tab, then work an election.', voted: 'Vote in any election: early, by mail or on Election Day.'};
let PASS = get(LS, 'hub.pass', null);
if (!PASS || typeof PASS !== 'object') PASS = {};
PASS.n = PASS.n && typeof PASS.n === 'object' ? PASS.n : {};
PASS.done = Array.isArray(PASS.done) ? PASS.done.filter(k => typeof k === 'string').slice(-200) : [];
const savePass = () => put(LS, 'hub.pass', PASS);
function passKind(g) {
  if (!g) return 'civic';
  if (['council', 'commission', 'schoolboard', 'elections'].includes(g.id)) return g.id;
  return /republican|democrat|\bparty\b|pachyderm|\bgop\b|libertarian/i.test(g.name + ' ' + g.about + ' ' + (g.focus || '')) ? 'party' : 'civic';
}
const passLabel = k => (PASS_KINDS.find(p => p[0] === k) || [k, k])[1];
function addStamp(k, occ) {
  PASS.n[k] = (+PASS.n[k] || 0) + 1;
  if (occ) PASS.done.push(occ);
  savePass();
}
/* Meetings you said you'd go to that have ended in the last two weeks and haven't been answered yet. */
function didYouGo() {
  const t = today(), now = Date.now(), out = [];
  for (const k of PLAN) {
    if (PASS.done.includes(k)) continue;
    const at = k.lastIndexOf('@'), ev = evById(k.slice(0, at)), key = k.slice(at + 1);
    if (!ev || key < addDays(t, -14)) continue;
    const o = occAt(ev, key);
    if (o && !o.cx && o.e < now) out.push(o);
  }
  return out.sort((a, b) => b.s - a.s).slice(0, 3);
}
function wentRows() {
  return didYouGo().map(o => `<div class="went"><p><b>Did you go?</b> ${esc(o.ev.title)}, ${esc(fDate(dayIn(o.s, hubTz())))}</p><div class="btns"><button class="btn acc" data-act="went" ${occAttrs(o)}>${ICON.stamp}I went</button><button class="btn ghost" data-act="notwent" ${occAttrs(o)}>Not this time</button></div></div>`).join('');
}
function passGrid() {
  const n = PASS_KINDS.filter(([k]) => +PASS.n[k] > 0).length;
  return `<p class="muted">${n ? `${n} of ${PASS_KINDS.length} stamps so far.` : 'Go to different kinds of meetings and collect a stamp for each.'} Tap one to see how to get it.</p><div class="pass">${PASS_KINDS.map(([k, l]) => { const c = +PASS.n[k] || 0; return `<button class="stampb${c ? ' got' : ''}" data-act="stamp" data-id="${esc(k)}" aria-label="${esc(l + (c ? ', stamped ' + c + (c === 1 ? ' time' : ' times') : ', not yet'))}">${c ? ICON.stamp : ''}<span>${esc(l)}</span>${c > 1 ? `<small>\u00d7${c}</small>` : ''}</button>`; }).join('')}</div>`;
}
function sStamp(sh) {
  const k = sh.id, c = +PASS.n[k] || 0, meet = !PASS_DO[k];
  const g = meet && ['council', 'commission', 'schoolboard', 'elections'].includes(k) ? grp(k) : null;
  let h = `<div class="shead"><div><p class="kick">Civic passport</p><h2 id="sh-t">${esc(passLabel(k))}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += `<p>${c ? `Stamped ${c} ${c === 1 ? 'time' : 'times'}.` : 'Not stamped yet.'} ${esc(meet ? 'Tap \u201cI\u2019m going\u201d on one of these meetings, and the app asks afterward if you went. Or add a stamp yourself.' : PASS_DO[k])}</p>`;
  h += `<div class="btns col"><button class="btn acc" data-act="stampadd" data-id="${esc(k)}">${ICON.stamp}${meet ? 'I went to one' : 'I did this'}</button>${g ? `<a class="btn" href="#group-${esc(g.id)}">${ICON.cal}When ${esc(g.name)} meets</a>` : ''}${c ? `<button class="btn ghost" data-act="stampdel" data-id="${esc(k)}">Remove a stamp</button>` : ''}</div>`;
  return h;
}

/* What changed: cancelled or moved meetings coming up, and officeholders arriving or leaving. */
function changes() {
  const t = today(), out = [];
  for (const o of upcoming(56).filter(x => x.cx || x.mv).slice(0, 6)) {
    const d = fDate(dayIn(o.s, hubTz()));
    out.push(`<button class="chgrow" data-act="occ" ${occAttrs(o)}>${o.cx ? `<b>Cancelled:</b> ${esc(o.ev.title)}, ${esc(fDate(o.key))}` : `<b>${o.date !== o.key ? 'Moved' : 'New time'}:</b> ${esc(o.ev.title)}, now ${esc(d)} at ${esc(whenText(o))}`}${ICON.right}</button>`);
  }
  for (const x of C.officials) {
    const of = offOf(x), seat = of.label + (x.district ? ', ' + dLabel(x) : '');
    if (x.vacant && x.from >= addDays(t, -60)) out.push(`<button class="chgrow" data-act="off" data-id="${esc(x.id)}"><b>Vacant:</b> ${esc(seat)}, since ${esc(fDate(x.from))}${ICON.right}</button>`);
    else if (!x.vacant && x.from && x.from >= addDays(t, -30) && x.from <= addDays(t, 60)) out.push(`<button class="chgrow" data-act="off" data-id="${esc(x.id)}"><b>${x.from > t ? 'Taking office' : 'New'}:</b> ${esc(x.name)}, ${esc(seat)}${x.from > t ? ', ' + esc(fDate(x.from)) : ''}${ICON.right}</button>`);
  }
  return out;
}
const DEADLINES = [['register', 'Register to vote by'], ['absentee', 'Ask for a mail ballot by'], ['early', 'Early voting starts'], ['earlyEnd', 'Early voting ends']];
function homeElection() {
  const e = upcomingElections()[0];
  if (!e) return '';
  const t = today(), dl = DEADLINES.map(([k, l]) => [e[k], l]).filter(([d]) => d && d >= t).sort((a, b) => a[0] < b[0] ? -1 : 1)[0];
  const d = rel(e.date);
  return `<section class="sec"><h3>Next election</h3><button class="nextel" data-act="elec" data-id="${esc(e.id)}"><span class="kick">${esc(d || 'Coming up')}</span><b class="big">${esc(fDateLong(e.date))}, ${esc(e.date.slice(0, 4))}</b><span>${esc(e.name)}</span><span class="badges">${ballotPill(e)}${statusPill(e)}</span><span class="muted">${dl ? esc(dl[1] + ' ' + fDateLong(dl[0])) + '.' : 'The Election Commission posts the deadlines closer to the date.'}</span></button><div class="btns"><a class="btn" href="#vote">${ICON.ballot}Your ballot</a></div></section>`;
}
function vHome() {
  if (!D.groups.length) return emptyHub();
  let h = `<label class="search home">${ICON.search}<input id="hq" type="search" placeholder="Search groups, officials, events, words" autocomplete="off" value="${esc(S.hq || '')}" aria-label="Search everything"></label><div id="hres">${S.hq ? searchResults(S.hq) : ''}</div><div id="hbody"${S.hq ? ' hidden' : ''}>`;
  if (!get(LS, 'hub.setup', 0) && !MY && !FOLLOW.length) h += `<button class="newhere setup" data-act="setup">${ICON.flag}<span><b>New here? Set up in 3 quick steps</b><small>Where you live, what you\u2019re after, and which groups to follow.</small></span>${ICON.right}</button>`;
  const went = wentRows();
  if (went) h += `<section class="sec">${went}</section>`;
  const week = upcoming(7).filter(o => !o.cx).slice(0, 5);
  h += `<section class="sec"><div class="hd2"><h3>This week</h3><a href="#upcoming">See all</a></div>${week.length ? week.map(evRow).join('') : '<p class="muted">Nothing on the calendar this week.</p>'}</section>`;
  h += homeElection();
  const mine = FOLLOW.map(grp).filter(Boolean);
  h += `<section class="sec"><div class="hd2"><h3>Your groups</h3><a href="#groups">All groups</a></div>${mine.length ? mine.map(g => { const nx = groupNext(g); return `<a class="mini" href="#group-${esc(g.id)}">${gBadge(g, 'sm')}<span><b>${esc(g.name)}</b><small>${nx ? 'Next: ' + esc(fDate(dayIn(nx.s, hubTz()))) + ' \u00b7 ' + esc(whenText(nx)) : 'No dates yet'}</small></span></a>`; }).join('') : `<p class="muted">Tap the star on a group to see its next meeting here.</p><div class="btns"><a class="btn" href="#start">${ICON.people}Find a group</a></div>`}</section>`;
  const ch = changes();
  if (ch.length) h += `<section class="sec"><h3>What changed</h3>${ch.join('')}</section>`;
  h += `<section class="sec"><h3>Shortcuts</h3><div class="shorts"><a href="#me">${ICON.pin}<span>Find my districts</span></a><a href="#officials">${ICON.mail}<span>Write to my officials</span></a><a href="#learn">${ICON.book}<span>How government works</span></a><a href="#start">${ICON.flag}<span>New here? Start here</span></a></div></section>`;
  return h + '</div>' + statusLine();
}

/* One search for everything: groups, officials, upcoming events and the words in Learn. */
function searchResults(q) {
  q = tv(q);
  if (!q) return '';
  const gs = D.groups.filter(g => textHas(gText(g), q)).slice(0, 6);
  const os = C.officials.filter(x => shown(x) && textHas([x.name, offOf(x).label, x.area, x.title, dLabel(x), PARTY[x.party] || '', offOf(x).role || ''].join(' '), q)).slice(0, 8);
  const seen = new Set(), es = upcoming(56).filter(o => !o.cx && textHas([o.ev.title, (grp(o.ev.group) || {}).name, o.ev.place, o.ev.notes].join(' '), q) && !seen.has(o.ev.id) && seen.add(o.ev.id)).slice(0, 6);
  const ws = GLOSS().filter(w => textHas(w.t + ' ' + w.d, q)).slice(0, 6);
  if (!gs.length && !os.length && !es.length && !ws.length) return `<div class="empty"><h3>Nothing matches \u201c${esc(q)}\u201d</h3><p class="muted">Try a name, an office like \u201cmayor\u201d, or a group like \u201cYR\u201d.</p></div>`;
  let h = '';
  if (gs.length) h += `<h3 class="day">Groups</h3>` + gs.map(g => `<a class="mini" href="#group-${esc(g.id)}">${gBadge(g, 'sm')}<span><b>${esc(g.name)}</b><small>${esc(g.focus || '')}</small></span></a>`).join('');
  if (os.length) h += `<h3 class="day">Officials</h3><div class="grid">${os.map(x => offCard(x)).join('')}</div>`;
  if (es.length) h += `<h3 class="day">Events</h3>` + es.map(evRow).join('');
  if (ws.length) h += `<h3 class="day">Words</h3>` + ws.map(w => `<details class="gl"><summary>${esc(w.t)}</summary><p>${fill(w.d)}</p></details>`).join('');
  return h;
}

/* First-run setup: where you live, what you're after, groups to follow. */
function fitGroups() {
  const p = S.picks || [];
  return D.groups.filter(g => !p.length || g.tags.some(t => p.includes(t)));
}
function sSetup(sh) {
  const st = sh.step || 1;
  let h = `<div class="shead"><div><p class="kick">Step ${st} of 3</p><h2 id="sh-t">${st === 1 ? 'Where do you live?' : st === 2 ? 'What are you after?' : 'Groups that fit'}</h2></div><button class="x" data-act="setskip" aria-label="Close">${ICON.x}</button></div>`;
  if (st === 1) {
    h += `<p class="muted">Your address shows your districts, your ballot and who represents you. A zip code works for a quick look. It stays on this phone.</p><label class="fld" for="su-addr">Street address or zip code<input id="su-addr" type="text" autocomplete="street-address" value="${esc(S.addr || '')}" placeholder="${esc(LOC.example || '101 E 11th St, Chattanooga, TN')}"></label>`;
    h += `<div class="btns col"><button class="btn pri" data-act="setnext" data-id="look">${ICON.search}Find my districts</button><button class="btn ghost" data-act="setnext">Skip this step</button></div>`;
  } else if (st === 2) {
    h += `<p class="muted">Pick as many as you like.</p><div class="chips wrap">${TAGS.map(([k, , l]) => `<button class="chip" data-act="supick" data-tag="${esc(k)}" aria-pressed="${(S.picks || []).includes(k)}">${esc(l)}</button>`).join('')}</div>`;
    h += `<div class="btns col"><button class="btn pri" data-act="setnext">Next${ICON.right}</button></div>`;
  } else {
    const list = fitGroups();
    h += `<p class="muted">Tap the star to follow a group. Its meetings show on your Home screen.</p>${list.map(g => `<div class="gpick">${gBadge(g, 'sm')}<span><b>${esc(g.name)}</b><small>${esc(g.focus || '')}</small></span>${followBtn(g)}</div>`).join('') || '<p class="muted">No groups match those picks yet.</p>'}`;
    h += `<div class="btns col"><button class="btn pri" data-act="setdone">${ICON.check}Done</button></div>`;
  }
  return h;
}

/* Profile: you, your districts, your groups and plans, your passport, and the app itself. Nothing leaves the phone. */
function vMe() {
  const mine = FOLLOW.map(grp).filter(Boolean), plan = upcoming(400).filter(o => !o.cx && going(o)).slice(0, 8);
  const rems = REMS.map(r => { const ev = evById(r.ev); return ev && (r.all || r.key >= today()) ? [r, ev] : null; }).filter(Boolean).reverse().slice(0, 8);
  let h = `<div class="hd"><h2>Your profile</h2></div><p class="muted">Everything here stays on this phone. There\u2019s no account to make.</p>`;
  h += `<section class="sec"><h3>About you</h3>${meBox(true)}</section>`;
  h += myBlock() + townCard();
  h += `<section class="sec"><h3>Groups you follow</h3>${mine.length ? mine.map(g => `<div class="gpick">${gBadge(g, 'sm')}<a href="#group-${esc(g.id)}"><b>${esc(g.name)}</b></a>${followBtn(g)}</div>`).join('') : `<p class="muted">None yet.</p><div class="btns"><a class="btn" href="#start">${ICON.people}Find a group</a></div>`}</section>`;
  h += `<section class="sec"><h3>Your plan</h3>${plan.length ? plan.map(evRow).join('') : '<p class="muted">Tap \u201cI\u2019m going\u201d on an event to add it here.</p>'}</section>`;
  if (rems.length) h += `<section class="sec"><h3>Reminders you added</h3><p class="muted small">They\u2019re in your phone\u2019s calendar, with alerts.</p>${rems.map(([r, ev]) => `<p class="remrow">${ICON.bell}<span><b>${esc(ev.title)}</b><small>${r.all ? 'Every time it meets' : esc(fDateLong(r.key))}</small></span></p>`).join('')}</section>`;
  h += `<section class="sec"><h3>Civic passport</h3>${wentRows()}${passGrid()}</section>`;
  h += `<section class="sec"><h3>Suggest or report</h3><p class="muted">It goes to the people who keep this app up to date.</p><div class="btns col"><button class="btn" data-act="report" data-kind="event">${ICON.calPlus}Suggest an event</button><button class="btn" data-act="report" data-kind="problem" data-id="me">${ICON.flag}Report a problem</button><button class="btn" data-act="report" data-kind="idea" data-id="me">${ICON.edit}Suggest a change</button></div></section>`;
  const inst = typeof installBtn === 'function' ? installBtn() : '';
  h += `<section class="sec"><h3>This app</h3><div class="btns col">${inst ? `<button class="btn" data-act="install">${ICON.dl}Install the app</button>` : ''}<button class="btn" data-act="refresh">${ICON.repeat}Check for updates</button><button class="btn" data-act="setup">${ICON.flag}Run the setup again</button><button class="btn ghost" data-act="forget">Forget everything on this phone</button></div>${typeof statusLine === 'function' ? statusLine() : ''}</section>`;
  const org = !!get(LS, 'hub.orgtools', false);
  h += `<section class="sec"><button class="btn ghost wide" data-act="orgtools" aria-pressed="${org}">${ICON.gear}${org ? 'Hide organizer tools' : 'I help run this app'}</button>${org && typeof organizerSection === 'function' ? organizerSection() : ''}</section>`;
  return h;
}

/* ---------- Learn: interactive "how it works" maps ----------
   One structure map per layer, drawn like the guide's chart of state government: boxes for each player, solid arrows
   for who chooses whom, and each box's checks as dashed arrows when you tap it. The big picture shows every layer's
   leader, lawmakers and courts; tap one to see how it fits, or a layer's magnifier to open its own map. Facts come from the government guide and
   official sources; people and party splits come from the live Officials tab and Settings. */
const V = (who, short, text) => [who, short, text];
/* The federal map's courts and chambers, so a line to a whole branch also lights when one of its parts is tapped. */
const FED_COURTS = ['scotus', 'appeals', 'district'], FED_CHAMBERS = ['senate', 'house'];
const MAPS = {
  overview: {
    title: 'How the layers fit together',
    sub: 'Each layer splits power between a leader who runs it, a body that writes its laws, and courts. Tap a piece to see how it fits into the whole.',
    cols: [290, 110, 260, 110, 290], gap: 96, padB: 30,
    place: {federal: [1, 1, 5], state: [2, 1, 5], county: [3, 1], school: [3, 3], city: [3, 5]},
    /* Federal law outranks state law as a whole. The rest start at the branch that holds the power: state lawmakers set
       what counties, schools and cities may do, and the County Commission sets the school board's local money.
       who: pieces that light a line when tapped. only: lines drawn just while one of those pieces is tapped. */
    edges: [['federal', 'state', 'U.S. law comes first', {lab: 'r', who: ['federal.pres', 'federal.leg', 'state.ga']}],
      ['state.ga', 'county', 'state law sets its powers', {f: .1, t: .5, y: .38, ls: 2, lab: 'r', w: 96, who: ['county.mayor', 'county.comm']}],
      ['state.ga', 'school', 'sets school law', {f: .5, lab: 'r', who: ['school.school', 'school.supt']}],
      ['state.ga', 'city', 'charter under state law', {f: .9, t: .5, y: .38, ls: 2, lab: 'r', w: 105, who: ['city.mayor', 'city.council', 'city.court']}],
      ['county.comm', 'school.school', 'funds', {k: 'c', fs: 'r', ts: 'l', x: .6, ls: 2, lab: 'a', lt: 0}], ['federal.scotus', 'state.courts', 'can review state rulings on federal law', {k: 'c', lab: 'r', w: 136, lt: .3}],
      ['state.gov', 'federal.senate', 'fills a vacancy', {only: ['state.gov', 'federal.senate'], fs: 't', ts: 'b', f: .78, t: .3, via: [['mid', ['b', 'federal'], ['t', 'state'], .4]], ls: 1, lab: 'a'}],
      ['state.ga', 'federal.house', 'draws the districts', {only: ['state.ga', 'federal.house'], fs: 't', ts: 'b', via: [], fp: ['x', 'state.ga', .9], tp: ['x', 'state.ga', .9], lab: 'r', w: 110}],
      ['county.comm', 'state.ga', 'fills a vacant seat', {only: ['county.comm', 'state.ga'], fs: 'r', ts: 'b', fy: .22, t: .42, via: [['r', 'county', 16], ['mid', ['b', 'state'], ['t', 'county'], .74]], ls: 2, lab: 'a'}],
      /* State appeals courts hear appeals from the county's trial courts: under the schools box, clear of the funds line. */
      ['state.courts', 'county.courts', 'hear appeals', {only: ['state.courts', 'county.courts'], k: 'c', fs: 'b', ts: 'b', f: .2, t: .5, via: [['mid', ['b', 'state'], ['t', 'city'], .7], ['mid', ['r', 'school'], ['l', 'city'], .5], ['b', 'county', 22]], ls: 1, lab: 'b'}]],
    /* Each piece's place in the big picture, shown when it's tapped: in = what others do to it, out = what it does to them. */
    pieces: {
      'federal.pres': {name: 'President', role: 'Leads the federal executive branch. Federal laws the president signs come before state law, and the president nominates every federal judge.',
        in: [V('federal.leg', 'can override, impeach', 'Two-thirds of both chambers can override a veto; the House can impeach and the Senate can remove a president.'), V('federal.scotus', 'can rule against', 'Federal courts can rule a president\u2019s actions unconstitutional or illegal.')],
        out: [V('federal.leg', 'can veto', 'Can veto bills Congress passes.'), V('federal.scotus', 'nominates', 'Nominates Supreme Court justices; the Senate confirms them.'), V('state', 'federal law comes first', 'Federal laws the president signs come before state law when the two conflict.')]},
      'federal.leg': {name: 'Congress', role: 'Writes federal laws, which come before state law. Tennessee voters elect two senators statewide and nine representatives by district.',
        in: [V('federal.pres', 'can veto', 'The president can veto its bills.'), V('federal.scotus', 'can strike down', 'Federal courts can strike down laws that break the Constitution.')],
        out: [V('federal.pres', 'can override, impeach', 'Can override a veto with two-thirds of both chambers, and can impeach and remove a president.'), V('state', 'federal law comes first', 'Federal law comes before state law when the two conflict.')]},
      'federal.senate': {name: 'U.S. Senate', role: 'Tennessee elects two senators statewide for six-year terms. The Senate confirms federal judges and holds impeachment trials.',
        in: [V('state.gov', 'fills a vacancy', 'When a Tennessee seat opens, the governor appoints a senator who serves until the next regular November election.')],
        out: [V('federal.scotus', 'confirms justices', 'Confirms or rejects the president\u2019s Supreme Court nominees.'), V('federal.pres', 'tries impeachments', 'Holds the trial when the House impeaches a president.')]},
      'federal.house': {name: 'U.S. House', role: 'Tennessee elects nine representatives, one per district, every two years.',
        in: [V('state.ga', 'draws the districts', 'The General Assembly draws Tennessee\u2019s nine U.S. House districts.')],
        out: [V('federal.pres', 'can impeach', 'Can impeach a president or other federal officials; the Senate holds the trial.')]},
      'federal.scotus': {name: 'U.S. Supreme Court', role: 'The nation\u2019s highest court. It can review state court rulings that turn on federal law or the U.S. Constitution.',
        in: [V('federal.pres', 'nominates', 'The president nominates every justice.'), V('federal.senate', 'confirms', 'The Senate confirms or rejects them.')],
        out: [V('state.courts', 'can review', 'Can review state court rulings that turn on federal law, and overturn them.'), V('federal.leg', 'can strike down', 'Can strike down federal laws that break the Constitution.')]},
      'state.gov': {name: 'Governor', role: 'Runs the state\u2019s executive branch and signs or vetoes state laws. The governor also fills a vacant U.S. Senate seat until the next regular election.',
        in: [V('state.ga', 'overrides veto, impeaches', 'A majority of each chamber, 17 of 33 senators and 50 of 99 representatives, overrides a veto; the House can impeach and the Senate tries.'), V('state.courts', 'can rule against', 'Courts can strike down the governor\u2019s actions that break the law or the constitution.')],
        out: [V('state.ga', 'can veto', 'Can veto bills the General Assembly passes.'), V('state.courts', 'appoints judges', 'Appoints Supreme Court and appeals court judges.'), V('federal.senate', 'fills a vacancy', 'Appoints a U.S. senator when a Tennessee seat opens, until the next regular November election.')]},
      'state.ga': {name: 'General Assembly', role: 'Writes the laws counties, schools and cities run under, and draws Tennessee\u2019s U.S. House districts.',
        in: [V('federal.leg', 'federal law comes first', 'Federal law comes before state law when the two conflict.'), V('state.gov', 'can veto', 'The governor can veto its bills.'), V('state.courts', 'can strike down', 'State courts can strike down state laws that break the constitution.'), V('county.comm', 'fills a vacant seat', 'The County Commission appoints a stand-in legislator when a Hamilton County seat opens, until an election.')],
        out: [V('county', 'sets its powers', 'Decides what the county may do.'), V('school', 'sets school law', 'Writes the laws school districts run under.'), V('city', 'charter under state law', 'The city\u2019s charter works under state law.'), V('federal.house', 'draws the districts', 'Draws Tennessee\u2019s nine U.S. House districts.'), V('county.courts', 'can remove judges', 'Can remove a judge or district attorney with two-thirds of each chamber.')]},
      'state.courts': {name: 'State courts', role: 'The Tennessee Supreme Court and appeals courts decide what state law means, and hear appeals from Hamilton County\u2019s trial courts.',
        in: [V('federal.scotus', 'can review', 'The U.S. Supreme Court can review their rulings on federal questions.'), V('state.gov', 'appoints', 'The governor appoints the judges; voters keep or remove them.')],
        out: [V('county.courts', 'hear appeals', 'Hear appeals from the circuit, chancery and criminal courts in Hamilton County, and can overturn them.'), V('state.ga', 'can strike down', 'Can strike down state laws that break the constitution.')]},
      'county.mayor': {name: 'County Mayor', role: 'Runs county services for everyone in Hamilton County, inside and outside Chattanooga, and proposes the county budget.',
        in: [V('county.comm', 'overrides veto, adopts budget', 'Six of the 11 commissioners override a veto, and the commission adopts the budget.'), V('state.ga', 'sets its powers', 'State law decides what the county may do.')],
        out: [V('county.comm', 'can veto', 'Can veto commission resolutions.')]},
      'county.comm': {name: 'County Commission', role: 'The county\u2019s lawmakers: adopt the budget that pays for the schools, the sheriff and jail, the courts and the election commission, and fill a vacant Hamilton County seat in the General Assembly.',
        in: [V('county.mayor', 'can veto', 'The mayor can veto its resolutions.'), V('state.ga', 'sets its powers', 'State law decides what the county may do.')],
        out: [V('school.school', 'funds', 'Decides how much local money the schools get, and fills school board vacancies.'), V('county.courts', 'funds', 'Pays for the courts and the jail.'), V('state.ga', 'fills a vacant seat', 'Appoints a stand-in state legislator when a Hamilton County seat opens, until an election.')]},
      'county.courts': {name: 'County courts', role: 'Local judges, the district attorney and the public defender, elected by county voters. They belong to the state court system.',
        in: [V('county.comm', 'funds', 'The county pays for the courts.'), V('state.courts', 'hear appeals', 'State appeals courts hear appeals from the circuit, chancery and criminal courts.'), V('state.ga', 'can remove', 'The General Assembly can remove a judge or district attorney with two-thirds of each chamber.')],
        out: []},
      'school.school': {name: 'School board', role: 'Sets policy for Hamilton County Schools, which serve city and county students alike, and hires the superintendent.',
        in: [V('county.comm', 'funds', 'The County Commission decides how much local money the schools get.'), V('state.ga', 'sets school law', 'State law sets the rules school districts run under.')],
        out: [V('school.supt', 'hires', 'Hires the superintendent and sets policy.')]},
      'school.supt': {name: 'Superintendent', role: 'Runs Hamilton County Schools day to day and carries out the board\u2019s policies.',
        in: [V('school.school', 'hires', 'The school board hires the superintendent.')], out: []},
      'city.mayor': {name: 'Mayor of Chattanooga', role: 'Runs city government inside Chattanooga\u2019s limits: police, fire and public works.',
        in: [V('city.council', 'overrides veto', 'Five of the 9 council members override a veto, and the council passes the budget.'), V('state.ga', 'charter under state law', 'The city\u2019s charter works under state law.')],
        out: [V('city.council', 'can veto', 'Can veto ordinances.')]},
      'city.council': {name: 'City Council', role: 'Passes city laws and the budget, votes on zoning inside the city, and funds the City Court.',
        in: [V('city.mayor', 'can veto', 'The mayor can veto ordinances.'), V('state.ga', 'charter under state law', 'The city\u2019s charter works under state law; city voters approve charter changes.')],
        out: [V('city.mayor', 'overrides veto', 'Overrides a veto with 5 of 9 votes.'), V('city.court', 'funds', 'Funds the City Court and decides how many divisions it has.')]},
      'city.court': {name: 'City Court', role: 'Hears cases under city law, mostly traffic and city-code cases. City voters elect its judge.',
        in: [V('city.council', 'funds', 'The council funds the court and decides how many divisions it has.'), V('state.ga', 'charter under state law', 'The court works under the city charter, which works under state law.')], out: []}
    },
    nodes: {
      federal: {t: 'Federal government', ab: 'Federal', s: 'Laws for the whole country', offices: ['president', 'vice-president', 'us-senate', 'us-house', 'us-supreme-court'], open: 'federal',
        chips: [{id: 'pres', t: 'President', k: 'Executive'}, {id: 'leg', t: 'Congress', k: 'Legislative', parts: [['senate', 'Senate'], ['house', 'House']]}, {id: 'scotus', t: 'Supreme Court', k: 'Judicial'}],
        role: 'Handles national matters: defense, foreign policy, Social Security and federal taxes. The U.S. Constitution and federal law come before state law.',
        powers: [V('state', 'law comes first', 'Federal law and the U.S. Constitution come before state law when they conflict.')]},
      state: {t: 'State of Tennessee', ab: 'State', s: 'State laws, the state budget and courts', offices: ['governor', 'state-senate', 'state-house', 'tn-supreme-court'], open: 'state',
        chips: [{id: 'gov', t: 'Governor', k: 'Executive'}, {id: 'ga', t: 'General Assembly', k: 'Legislative', wide: 1}, {id: 'courts', t: 'Courts', k: 'Judicial'}],
        role: 'Writes the laws counties and cities live under, runs state services, and draws the maps for legislative and congressional districts.',
        checks: [V('federal', 'law comes first', 'Federal law and the U.S. Constitution come first. The U.S. Supreme Court can review state court rulings that turn on federal law.')],
        powers: [V('county', 'sets its powers', 'Counties are arms of the state, and the General Assembly decides what they may do. Hamilton County needed state lawmakers\u2019 special legislation even to try a mayoral term limit.'), V('school', 'sets school law', 'The General Assembly writes the laws every school district runs under.'), V('city', 'sets charter rules', 'Cities get their charters under laws the General Assembly passes. Chattanooga amends its charter by council vote and referendum.')]},
      county: {t: 'Hamilton County', ab: 'County', s: 'County services, the jail and courts', offices: ['county-mayor', 'county-commission'], open: 'county',
        chips: [{id: 'mayor', t: 'Mayor', k: 'Executive'}, {id: 'comm', t: 'Commission', k: 'Legislative'}, {id: 'courts', t: 'Courts', k: 'Judicial'}],
        role: 'Funds the schools, the jail and the courts, and runs county services for everyone in the county, inside and outside cities.',
        checks: [V('state', 'sets its powers', 'State law decides what the county may do.')],
        powers: [V('school', 'funds', 'The County Commission decides how much local money the schools get.')]},
      school: {t: 'Schools', ab: 'Schools', s: 'Hamilton County Schools', offices: ['school-board', 'superintendent'], open: 'county',
        chips: [{id: 'school', t: 'School board', k: 'Sets policy'}, {id: 'supt', t: 'Superintendent', k: 'Runs the schools'}],
        role: 'The school board sets policy, approves the school budget and hires the superintendent. City schools merged into the county system in 1997, so city residents vote here too.',
        checks: [V('county', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies on the board.'), V('state', 'sets school law', 'The General Assembly writes the laws every school district runs under.')]},
      city: {t: 'City of Chattanooga', ab: 'City', s: 'Police, fire and city streets', offices: ['city-mayor', 'city-council', 'city-judge'], open: 'city',
        chips: [{id: 'mayor', t: 'Mayor', k: 'Executive'}, {id: 'council', t: 'Council', k: 'Legislative'}, {id: 'court', t: 'City Court', k: 'Judicial'}],
        role: 'Runs police, fire and public works inside city limits. City residents pay both city and county property taxes.',
        checks: [V('state', 'charter rules', 'The city\u2019s charter works under state law.')]}
    }
  },
  city: {
    title: 'A strong mayor runs the city; the council writes its laws',
    sub: 'City races are nonpartisan, and it takes a majority to win. The council confirms the mayor\u2019s department heads and board members.',
    cols: [60, 118, 118, 170, 118, 118, 130, 236], gap: 100,
    place: {voters: [1, 1, 8], mayor: [2, 2, 2], council: [2, 5, 2], court: [2, 8], team: [3, 3, 3], atty: [4, 3, 3]},
    edges: [['voters', 'court', 'elect, 8-year term', {lab: 'r'}], ['voters', 'mayor', 'elect citywide', {lab: 'r'}], ['voters', 'council', 'elect by district', {lab: 'r'}],
      ['mayor', 'team', 'appoints', {f: .8, lab: 'l'}], ['council', 'team', 'confirms', {f: .2, lab: 'r'}], ['mayor', 'atty', 'picks with the council', {f: .3, ts: 'l', lab: 'l', w: 110}], ['council', 'atty', 'picks with the mayor', {f: .95, ts: 'r', lab: 'l', w: 78}],
      ['mayor', 'council', 'can veto, proposes budget', {k: 'c', fs: 'r', ts: 'l', fy: .32, lab: 'a', w: 160, pair: 'veto'}], ['council', 'mayor', 'overrides veto, passes budget', {k: 'c', fs: 'l', ts: 'r', fy: .68, lab: 'b', w: 160, pair: 'veto', thr: 'majority: 5 of 9'}],
      ['council', 'court', 'funds', {k: 'c', fs: 'r', ts: 'l', lab: 'a'}]],
    nodes: {
      voters: {t: 'City voters', s: ['Only residents inside city limits vote', 'Runoff if no one wins a majority'], kind: 'voters',
        role: 'City voters elect the mayor, the nine council members and the City Court judge. Charter amendments also go to city voters, as in March 2025.',
        powers: [V('mayor', 'elect', 'Elect the mayor citywide every four years.'), V('council', 'elect', 'Elect a council member in each of nine districts.'), V('court', 'elect', 'Elect the City Court judge every eight years.')]},
      mayor: {t: 'Mayor', s: ['Citywide vote, 4 years', 'Two terms in a row max'], offices: ['city-mayor'],
        role: 'Runs city government, proposes the budget, can veto ordinances, and appoints department heads, the police and fire chiefs, and many board members. The charter has each new mayor reorganize the departments within 60 days of taking office.',
        chosen: 'Citywide nonpartisan vote for a four-year term, no more than two in a row.',
        checks: [V('council', 'overrides veto', 'Five of the nine council members, a majority of the whole council, override the mayor\u2019s veto. It\u2019s the same five votes it takes to pass an ordinance.'), V('council', 'confirms picks', 'The council must confirm department heads, the police and fire chiefs, and board members.'), V('voters', 'elect', 'City voters elect the mayor every four years.')],
        powers: [V('council', 'can veto', 'Can veto ordinances. Mayor Kelly vetoed a towing-rate increase in December 2022.'), V('team', 'appoints', 'Appoints department heads, the police and fire chiefs, and board members, subject to council confirmation.'), V('atty', 'picks with council', 'Picks the city attorney jointly with the council.')]},
      council: {t: 'City Council', ab: 'Council', s: ['9 districts, 4 years', 'Picks its chair each year'], offices: ['city-council'],
        role: 'Passes ordinances, the budget and the city tax rate, votes on zoning inside the city, and confirms the mayor\u2019s appointees. Five of nine votes pass a measure.',
        chosen: 'Nine single-member districts, nonpartisan, four-year terms that run alongside the mayor\u2019s, with no term limits.',
        checks: [V('mayor', 'can veto', 'The mayor can veto ordinances; 5 of the 9 members override.'), V('voters', 'elect', 'Voters in each district elect their member.')],
        powers: [V('mayor', 'overrides veto', 'Overrides a veto with 5 of 9 votes, a majority of the whole council, and passes the budget and tax rate the mayor proposes.'), V('court', 'funds', 'Funds the City Court and decides how many divisions it has.'), V('team', 'confirms', 'Confirms or rejects department heads, the police and fire chiefs, and board members, and funds every department.'), V('atty', 'picks with mayor', 'Picks the city attorney jointly with the mayor.')]},
      team: {t: 'Mayor\u2019s appointees', s: ['Department heads, police and fire chiefs', 'EPB and other boards', 'Council confirms them'], kind: 'staff',
        role: 'Department heads run city services such as public works, parks and community development. The police and fire chiefs lead those departments, and boards such as the five-member EPB board oversee city agencies.',
        chosen: 'The mayor appoints them and the City Council confirms them. EPB board members serve five-year terms.',
        checks: [V('mayor', 'appoints', 'The mayor appoints them and runs the departments.'), V('council', 'confirms', 'The council confirms them and funds the departments.')]},
      court: {t: 'City Court', s: ['One judge, 8-year term', 'Traffic and city-code cases'], offices: ['city-judge'], kind: 'court',
        role: 'Hears cases under city law, mostly traffic, animal and environmental (code) cases. The council suspended the court\u2019s second division in 2022, so one judge now hears them all.',
        chosen: 'City voters elect the judge to an eight-year term in a nonpartisan race.',
        checks: [V('voters', 'elect', 'City voters elect the judge every eight years.'), V('council', 'funds', 'The council funds the court and decides how many divisions it has.')]},
      atty: {t: 'City Attorney', s: ['The city\u2019s lawyer', 'Joint pick of mayor and council'], kind: 'staff',
        role: 'Gives the mayor and council legal advice, prepares ordinances and resolutions, and represents the city in court.',
        chosen: 'Appointed jointly by the mayor and the City Council.',
        checks: [V('mayor', 'picks with council', 'The mayor and the council appoint the city attorney together.'), V('council', 'picks with mayor', 'The council and the mayor appoint the city attorney together.')]}
    }
  },
  county: {
    title: 'The mayor runs the county; the commission holds the purse',
    sub: 'Voters elect the mayor, the commission, the school board, the county officers and the judges. The commission funds them all, and the state picks who runs elections.',
    cols: [70, 236, 170, 236, 110, 236, 130], gap: 100,
    place: {voters: [1, 1, 7], mayor: [2, 2], comm: [2, 4], school: [2, 6], depts: [3, 2], officers: [3, 4], supt: [3, 6], courts: [4, 4], ecomm: [4, 6], clerk: [5, 4], stateec: [5, 6]},
    edges: [['voters', 'mayor', 'elect countywide', {lab: 'r'}], ['voters', 'comm', 'elect by district', {lab: 'r'}], ['voters', 'school', 'elect by district', {lab: 'r'}], ['mayor', 'depts', 'appoints', {f: .3, lab: 'r', ly: .72}], ['comm', 'depts', 'confirms', {f: .15, t: .8, y: .62}], ['comm', 'officers', 'fills vacancies', {f: .6, lab: 'r', w: 80}], ['school', 'supt', 'hires', {lab: 'r'}], ['courts', 'clerk', 'chancellors appoint', {lab: 'r'}],
      /* Voters elect the officers and the judges too: their lines come down the corridor beside the commission and the left margin. */
      ['voters', 'officers', 'elect countywide', {fp: ['r', 'comm', 26], ts: 'r', via: [], tp: ['y', 'officers', .36], ls: 0, lab: 'r', ly: .12}],
      ['voters', 'courts', 'elect, 8-year terms', {fp: ['l', 'mayor', 36], ts: 'l', via: [], tp: ['y', 'courts', .3], ls: 1, lab: 'a', lt: .45}],
      /* The State Election Commission, chosen by the General Assembly, appoints the county's; it runs every election for the voters. */
      ['stateec', 'ecomm', 'appoints all 5', {fs: 't', ts: 'b', lab: 'r'}],
      ['ecomm', 'voters', 'runs every election', {k: 's', fs: 'r', ts: 'b', via: [], tp: ['r', 'school', 24], ls: 1, lab: 'r', w: 92}],
      /* The sheriff and the court clerks work for the courts below them. */
      ['officers.sheriff', 'courts', 'guards the courts, runs the jail', {k: 's', fs: 'b', ts: 't', via: [], tp: ['x', 'officers.sheriff', .5], lab: 'l', w: 132}],
      ['officers.clerks', 'courts', 'keep court records', {k: 's', fs: 'b', ts: 't', via: [], tp: ['x', 'officers.clerks', .5], lab: 'r', w: 88}],
      ['mayor', 'comm', 'can veto, proposes budget', {k: 'c', fs: 'r', ts: 'l', fy: .32, lab: 'a', w: 160, pair: 'veto'}], ['comm', 'mayor', 'overrides veto, adopts budget', {k: 'c', fs: 'l', ts: 'r', fy: .68, lab: 'b', w: 160, pair: 'veto', thr: 'majority: 6 of 11'}], 
      /* One budget: a single line leaves the commission and branches to the schools, the county officers, the courts and the
         election commission, all of which it funds. */
      ['comm', 'school', 'funds', {k: 'c', fs: 'r', ts: 'l', fy: .55, ty: .55, lab: 'a', lt: .64, bus: 'funds'}],
      ['comm', 'officers', 'funds', {k: 'c', fs: 'r', ts: 'r', fy: .55, ty: .84, via: [['r', 'comm', 70]], nolab: 1, bus: 'funds'}],
      ['comm', 'courts', 'funds', {k: 'c', fs: 'r', ts: 'r', fy: .55, ty: .5, via: [['r', 'comm', 70]], nolab: 1, bus: 'funds'}],
      ['comm', 'ecomm', 'funds', {k: 'c', fs: 'r', ts: 'l', fy: .55, ty: .5, via: [['r', 'comm', 70]], nolab: 1, bus: 'funds'}]],
    nodes: {
      voters: {t: 'County voters', s: 'Everyone in the county, inside the cities or out', kind: 'voters',
        role: 'County voters, inside and outside the cities, elect the county mayor, eleven commissioners, eleven school board members, the county officers, and the judges, district attorney and public defender.',
        powers: [V('mayor', 'elect', 'Elect the county mayor every four years.'), V('comm', 'elect', 'Elect a commissioner in each of eleven districts.'), V('school', 'elect', 'Elect a school board member in each of eleven districts.'), V('officers', 'elect', 'Elect the sheriff and other county officers.'), V('courts', 'elect', 'Elect judges, the district attorney and the public defender to eight-year terms.')]},
      mayor: {t: 'County Mayor', ab: 'Mayor', s: ['Countywide vote, 4 years', 'No term limit'], offices: ['county-mayor'],
        role: 'Runs county government and its departments, proposes the budget, and can veto commission resolutions.',
        chosen: 'Countywide partisan election for four years, with no term limit. In February 2025 the commission voted 7\u20134 to shelve the mayor\u2019s request for a two-term cap.',
        checks: [V('comm', 'overrides veto', 'A majority of all 11 commissioners, 6 votes, overrides the mayor\u2019s veto. It overrode Wamp unanimously in November 2022 in a fight over the county attorney.'), V('comm', 'adopts the budget', 'The commission adopts the budget, sets the property tax rate and approves major contracts and appointments.'), V('voters', 'elect', 'Voters elect the mayor every four years.')],
        powers: [V('comm', 'can veto', 'Can veto commission resolutions.'), V('depts', 'appoints', 'Appoints department administrators and the county attorney; the commission confirms them.')]},
      comm: {t: 'County Commission', ab: 'Commission', s: ['11 districts, 4 years', 'Picks its own chair'], offices: ['county-commission'], noun: 'commissioners',
        role: 'The county\u2019s legislative body: adopts the budget, sets the property tax rate, funds the schools, the jail and the courts, and approves major contracts and appointments.',
        chosen: 'Eleven members elected by district in partisan races for four-year terms. The commission elects its own chair.',
        checks: [V('mayor', 'can veto', 'The mayor can veto its resolutions; 6 of the 11 commissioners override.'), V('voters', 'elect', 'Voters in each district elect their commissioner.')],
        powers: [V('mayor', 'overrides veto', 'Overrides a veto with 6 of 11 votes, a majority of all members, and adopts the budget the mayor proposes.'), V('depts', 'confirms', 'Confirms the mayor\u2019s department administrators and county attorney, and funds every department.'), V('school', 'funds', 'Decides how much local money the schools get, and fills school board vacancies.'), V('officers', 'funds', 'Sets the budgets of the sheriff and the other county offices; state law requires it to fund the sheriff\u2019s office.'), V('officers', 'fills vacancies', 'Fills a vacancy in any of these offices until the next election.'), V('courts', 'funds', 'Pays for the courts and the jail.'), V('ecomm', 'funds', 'Pays for the election commission, as state law requires of every county.'), V('', 'fills state seats', 'Appoints an interim state legislator when a Hamilton County seat opens.')]},
      school: {t: 'School Board', ab: 'School board', s: ['11 districts, 4 years', 'Partisan races'], offices: ['school-board'],
        role: 'Sets school policy, approves the school budget and hires the superintendent. The district serves over 44,000 students in 79 schools.',
        chosen: 'Eleven members elected by district to staggered four-year terms in partisan races. City residents vote too.',
        checks: [V('comm', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies.'), V('voters', 'elect', 'Voters elect each member by district.')],
        powers: [V('supt', 'hires', 'Hires the superintendent and sets policy.')]},
      depts: {t: 'Departments', s: ['Heads and the county attorney', 'Commission confirms them'], kind: 'staff',
        role: 'Run county services such as public works, parks, and health and social services. The county attorney gives the county legal advice.',
        chosen: 'The mayor appoints department administrators and the county attorney, and the commission votes to confirm them.',
        checks: [V('mayor', 'appoints', 'The mayor appoints department heads and runs the departments.'), V('comm', 'confirms', 'The commission confirms the appointments and funds the departments.')]},
      officers: {t: 'Elected officers', s: 'Elected countywide for 4 years', parts: ['trustee', 'assessor', 'sheriff', 'clerks'], partsGrid: 2,
        offices: ['sheriff', 'trustee', 'register', 'county-clerk', 'assessor', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk'],
        role: 'The state constitution gives every county a sheriff, trustee, register, county clerk and assessor; Hamilton County also elects its court clerks. Each runs its own office, on a budget the commission sets.',
        chosen: 'Each is elected countywide in a partisan race for four years.',
        checks: [V('voters', 'elect', 'Voters elect each one countywide for four years.'), V('comm', 'funds', 'The commission sets their budgets and fills a vacancy until the next election.'), V('', 'can be removed', 'A court can remove any county official for willful misconduct or neglect, in an ouster suit brought by the district attorney, the county attorney or ten citizens.')],
        powers: [V('courts', 'serve the courts', 'The sheriff guards the courts and serves their orders; the court clerks keep their records.')]},
      sheriff: {t: 'Sheriff', s: 'Jail and patrols', offices: ['sheriff'],
        role: 'Runs the sheriff\u2019s office and the county jail, keeps the peace outside city police areas, guards the courts and serves their orders and warrants.',
        chosen: 'Elected countywide for four years in a partisan race.',
        checks: [V('voters', 'elect', 'Voters elect the sheriff every four years.'), V('comm', 'funds', 'The commission sets the sheriff\u2019s budget, and state law requires it to fund the office.'), V('', 'can be removed', 'A court can remove the sheriff for willful misconduct or neglect, in an ouster suit.')],
        powers: [V('courts', 'guards the courts, runs the jail', 'Attends every court in the county, keeps order, serves its process and orders, and holds the people it sends to jail.')]},
      trustee: {t: 'Trustee', s: 'Collects taxes', offices: ['trustee'],
        role: 'The county\u2019s banker: collects property taxes, and receives and pays out county money, the schools\u2019 share included.',
        chosen: 'Elected countywide for four years in a partisan race.',
        checks: [V('voters', 'elect', 'Voters elect the trustee every four years.'), V('comm', 'funds', 'The commission sets the office\u2019s budget, and sets the tax rate the trustee collects.')],
        powers: [V('comm', 'collects its taxes', 'Collects the property tax at the rate the commission sets, and pays out the money it budgets.')]},
      assessor: {t: 'Assessor', s: 'Values property', offices: ['assessor'],
        role: 'Sets the value of every property in the county. Each tax bill is that value times the tax rate the commission sets.',
        chosen: 'Elected countywide for four years in a partisan race.',
        checks: [V('voters', 'elect', 'Voters elect the assessor every four years.'), V('comm', 'funds', 'The commission sets the office\u2019s budget.')]},
      clerks: {t: 'Clerks and register', ab: 'Clerks', s: 'Records, licenses', offices: ['county-clerk', 'register', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk'],
        role: 'The county clerk handles car tags, marriage licenses and business taxes, and keeps the County Commission\u2019s minutes. The register of deeds records deeds. The circuit, criminal and juvenile court clerks keep court records.',
        chosen: 'Each is elected countywide for four years in a partisan race.',
        checks: [V('voters', 'elect', 'Voters elect each clerk and the register every four years.'), V('comm', 'funds', 'The commission sets their budgets.')],
        powers: [V('courts', 'keep court records', 'The court clerks keep the records of the circuit, criminal and juvenile courts and collect their fines and fees.'), V('comm', 'keeps its minutes', 'The county clerk is the commission\u2019s clerk and keeps its minutes and records.')]},
      supt: {t: 'Superintendent', s: 'Runs the schools day to day', offices: ['superintendent'],
        role: 'Runs Hamilton County Schools day to day and carries out the board\u2019s policies.',
        chosen: 'Hired by the school board.',
        checks: [V('school', 'hires', 'The school board hires the superintendent and sets policy.')]},
      courts: {t: 'Courts', ab: 'Chancellors', s: ['Judges, DA and public defender', '8-year terms'], offices: ['circuit-judge', 'criminal-judge', 'chancellor', 'sessions-judge', 'juvenile-judge', 'district-attorney'], kind: 'court',
        allSeats: {'circuit-judge': 4, 'criminal-judge': 3, 'chancellor': 2, 'sessions-judge': 5, 'juvenile-judge': 1, 'district-attorney': 1},
        listNote: 'The letter by each name is the party label the person ran under. General Sessions races carry no party label, so those judges show NP.',
        role: 'Judges hear cases; the district attorney prosecutes crimes and the public defender represents people who can\u2019t afford a lawyer. Hamilton County is Tennessee\u2019s 11th Judicial District.',
        chosen: 'Voters elect the circuit, chancery, criminal, General Sessions and juvenile judges, the district attorney and the public defender to eight-year terms. General Sessions races carry no party label. When a judge leaves before the term is up, someone is appointed to serve until the next August election, when voters choose who finishes the term. The governor fills circuit, criminal and chancery seats, picking from nominees a state commission chooses; the County Commission fills General Sessions and juvenile seats. When a judge steps aside because of illness or disability, the governor can name a stand-in.',
        checks: [V('voters', 'elect', 'Voters elect them every eight years.'), V('comm', 'funds', 'The county pays for the courts.'), V('', 'can remove', 'The General Assembly can remove a judge or district attorney with two-thirds of each chamber.')],
        powers: [V('clerk', 'appoint', 'The chancellors appoint the clerk and master for six years.')]},
      ecomm: {t: 'Election Commission', s: ['5 members, 2-year terms', 'Runs every election here'], kind: 'staff',
        role: 'Runs every election in the county, federal, state and city races included: registration, polling places, early voting and the count. It certifies the results and hires the administrator of elections, who runs the office day to day.',
        chosen: 'Appointed by the State Election Commission for two-year terms: three from the majority party in the General Assembly and two from the minority party.',
        checks: [V('stateec', 'appoints', 'The State Election Commission appoints all five, and can remove one for cause.'), V('comm', 'funds', 'State law makes the county pay for its election commission; the County Commission sets its budget.')],
        powers: [V('voters', 'runs every election', 'Runs registration, polling places, early voting and the count, and certifies the results.')]},
      stateec: {t: 'State Election Commission', s: ['Chosen by the General Assembly', '7 members, 4-year terms'], kind: 'ext', tag: 'State',
        role: 'Seven members elected by the General Assembly, four from the majority party and three from the minority. It appoints the five members of every county election commission.',
        chosen: 'Elected by the General Assembly for four-year terms.',
        powers: [V('ecomm', 'appoints', 'Appoints all five members of the county election commission every odd-numbered year.')]},
      clerk: {t: 'Clerk and Master', s: ['Chancery Court\u2019s clerk', '6-year term'], kind: 'staff',
        role: 'Keeps the records and runs the clerk\u2019s office for Chancery Court.',
        chosen: 'Appointed by the chancellors, the Chancery Court judges, for six years.',
        checks: [V('courts', 'appoints', 'The chancellors appoint the clerk and master for six years.')]}
    }
  },
  state: {
    title: 'Voters elect few officials; other branches pick the rest', sub: 'Voters choose the governor, legislators and trial judges directly. The governor, the legislature and the Supreme Court pick nearly everyone else.',
    cols: [236, 110, 236, 170, 236], gap: 110,
    place: {voters: [1, 1, 5], gov: [2, 1], ga: [2, 5], cabinet: [3, 1], courts: [3, 3], officers: [3, 5], ag: [4, 3]},
    edges: [['voters', 'gov', 'elect', {lab: 'r'}], ['voters', 'courts', 'keep or remove (retention vote)', {lab: 'r', ly: .12}], ['voters', 'ga', 'elect by district', {lab: 'r'}], ['gov', 'cabinet', 'appoints', {f: .36, lab: 'l'}], ['gov', 'courts', 'appoints', {f: .86, t: .27, y: .35}], ['ga', 'courts', 'confirms', {f: .14, t: .73, y: .35}], ['ga', 'officers', 'elects', {f: .64, lab: 'r'}], ['courts.tnsc', 'ag', 'Supreme Court appoints', {lab: 'r'}],
      /* Veto and override run between the governor and the whole General Assembly; impeachment starts in the House and the trial in the Senate. */
      ['gov', 'ga', 'can veto, calls special sessions', {k: 'c', fs: 'r', ts: 'l', via: [], fp: ['t', 'ga.senate', 66], tp: ['t', 'ga.senate', 66], lab: 'a', lt: .2, w: 120, pair: 'veto'}],
      ['ga', 'gov', 'overrides veto: a majority of both chambers', {k: 'c', fs: 'l', ts: 'r', via: [], fp: ['t', 'ga.senate', 30], tp: ['t', 'ga.senate', 30], lab: 'b', lt: .26, w: 190, pair: 'veto', thr: 'Senate 17 of 33 and House 50 of 99', pt: .721}],
      ['ga.senate', 'gov', 'tries impeachments', {k: 'c', fs: 'l', ts: 'r', yref: 'ga.senate', fy: .66, lab: 'a', lt: .75}],
      ['ga.house', 'gov', 'can impeach', {k: 'c', fs: 'l', ts: 'r', yref: 'ga.house', fy: .5, lab: 'a', lt: .7}], ['courts', 'ga', 'can strike down laws', {k: 'c', fs: 't', ts: 'b', f: .92, t: .38, y: .8}], ['courts', 'gov', 'can rule against', {k: 'c', fs: 't', ts: 'b', f: .08, t: .62, y: .8}], ['ga', 'voters', 'proposes amendments', {k: 'c', fs: 't', ts: 'b', f: .2, lab: 'l', w: 100}]],
    nodes: {
      voters: {t: 'Voters', s: 'Also elect trial judges, district attorneys and public defenders (8-year terms)', kind: 'voters',
        role: 'Tennessee voters elect only one statewide executive, the governor, plus their state senator and representative. They keep or remove appellate judges in retention votes.',
        powers: [V('gov', 'elect', 'Elect the governor every four years.'), V('ga', 'elect', 'Elect senators every four years and representatives every two.'), V('courts', 'retention vote', 'Vote yes or no to keep each appellate judge, at the next August election and every eight years.')]},
      gov: {t: 'Governor', s: ['Statewide vote, 4 years', 'Two terms in a row max'], offices: ['governor'],
        role: 'Runs the executive branch, proposes the state budget, signs or vetoes bills, and appoints department heads and appellate judges.',
        chosen: 'Statewide vote for four years, no more than two terms in a row.',
        checks: [V('ga', 'overrides veto', 'Both chambers have to vote to override, each with the same majority that passes a bill: 17 of 33 senators and 50 of 99 representatives. Tennessee\u2019s governor has one of the weakest vetoes in the country.'), V('house', 'can impeach', 'The House alone can impeach the governor; the Senate then holds the trial.'), V('senate', 'tries impeachments', 'The Senate tries every impeachment; two-thirds of the senators must vote to convict.'), V('courts', 'can rule against', 'Courts can strike down the governor\u2019s actions, and state laws, that break the law or the constitution.'), V('voters', 'elect', 'Voters elect the governor every four years.')],
        powers: [V('ga', 'can veto', 'Can veto a bill, or cut spending lines in a budget bill, within 10 days, Sundays excepted. A bill left unsigned becomes law.'), V('cabinet', 'appoints', 'Appoints department heads and can remove them.'), V('courts', 'appoints', 'Appoints Supreme Court and appeals court judges.'), V('ga', 'special session', 'Can call a special session and limit what it may pass.')]},
      ga: {t: 'General Assembly', ab: 'Legislature', s: ['33 senators, 99 reps', 'Senate picks Lt. Gov.'], parts: ['senate', 'house'], offices: ['state-senate', 'state-house', 'lt-governor', 'house-speaker'], split: [['Senate', 'senateSplit', 33], ['House', 'houseSplit', 99]],
        role: 'Writes state laws and the budget. A bill needs a majority of all members, 50 House votes and 17 Senate votes, after three readings in each chamber.',
        chosen: 'Voters elect senators to four-year terms and representatives to two-year terms, with no term limits; terms start on Election Day. The Senate elects the lieutenant governor, who is also Speaker of the Senate.',
        checks: [V('gov', 'can veto', 'The governor can veto bills; to override, both chambers vote again, each with a majority of all its members.'), V('courts', 'can strike down', 'Courts can strike down a state law. Constitutional challenges go to a three-judge panel (2021 law).'), V('voters', 'elect', 'Voters elect every member.')],
        powers: [V('gov', 'overrides veto', 'Overrides a veto when both chambers pass the bill again, each with a majority of all its members: 17 of 33 senators and 50 of 99 representatives.'), V('courts', 'confirms', 'Has 60 days to reject a governor\u2019s judicial appointee; if it doesn\u2019t, the judge is confirmed. It can remove a judge or district attorney with two-thirds of each chamber.'), V('officers', 'elects', 'Elects the Secretary of State, Treasurer and Comptroller, both chambers voting together.'), V('voters', 'proposes amendments', 'Proposes constitutional amendments: a majority in one General Assembly, two-thirds in the next, then voters decide.')]},
      senate: {t: 'State Senate', ab: 'Senate', s: '33 members, 4-year terms', offices: ['state-senate', 'lt-governor'], split: [['', 'senateSplit', 33]],
        role: 'Passes bills with the House, and holds the trial when the House impeaches an official; two-thirds of the senators must vote to convict. Senators elect the lieutenant governor, who is also Speaker of the Senate.',
        chosen: 'Voters in each of 33 districts elect a senator to a four-year term; about half the seats are up every two years. There are no term limits.',
        checks: [V('gov', 'can veto', 'The governor can veto bills; both chambers have to vote to override, each with a majority of all its members.'), V('house', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('courts', 'can strike down', 'Courts can strike down a state law that breaks the constitution.'), V('voters', 'elect', 'Voters in each district elect their senator.')],
        powers: [V('gov', 'tries impeachments', 'Holds the trial when the House impeaches the governor or another state official; two-thirds of the senators must vote to convict.')]},
      house: {t: 'State House', ab: 'House', s: '99 members, 2-year terms', offices: ['state-house', 'house-speaker'], split: [['', 'houseSplit', 99]],
        role: 'Passes bills with the Senate, and alone can impeach the governor, judges and other state officials. Representatives elect the Speaker of the House.',
        chosen: 'Voters in each of 99 districts elect a representative every two years. There are no term limits.',
        checks: [V('gov', 'can veto', 'The governor can veto bills; both chambers have to vote to override, each with a majority of all its members.'), V('senate', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('courts', 'can strike down', 'Courts can strike down a state law that breaks the constitution.'), V('voters', 'elect', 'Voters in each district elect their representative.')],
        powers: [V('gov', 'can impeach', 'Can impeach the governor or another state official; the Senate then holds the trial.')]},
      cabinet: {t: 'Cabinet', s: ['Department heads', 'Governor can remove them'], kind: 'staff',
        role: 'Run state departments such as health, education, transportation and safety. There are about two dozen commissioners.',
        chosen: 'Appointed by the governor, who can remove them.',
        checks: [V('gov', 'appoints', 'The governor appoints and can remove them.'), V('ga', 'funds', 'The General Assembly funds their departments and writes the laws they carry out.')]},
      courts: {t: 'Appellate courts', ab: 'Supreme Court', s: '8-year terms', parts: ['tnsc', 'tnapp'], partsRow: 1, offices: ['tn-supreme-court', 'tn-court-of-appeals', 'tn-court-of-criminal-appeals'], kind: 'court', by: 'governor', clab: 'Named by', noun: 'judges',
        listNote: 'Judges serve without a party label, so the letter by each name is the party of the governor who appointed them.',
        role: 'The Supreme Court and the two appeals courts hear appeals and decide what the state constitution and laws mean.',
        chosen: 'The governor appoints; the legislature has 60 days to reject; then voters keep or remove each judge in a yes/no retention vote at the next August election and every eight years. No more than two of the five justices may come from the same grand division of the state. The legislature began voting on appointees after a 2014 change to the state constitution; judges named before then took office without a vote.',
        checks: [V('gov', 'appoints', 'The governor appoints its judges.'), V('ga', 'confirms', 'The legislature confirms appointees and can remove a judge with two-thirds of each chamber.'), V('voters', 'retention vote', 'Voters keep or remove each judge in retention votes.')],
        powers: [V('gov', 'can rule against', 'Can strike down actions of the governor and state agencies that break the law or the constitution.'), V('ga', 'can strike down', 'Can strike down state laws that break the constitution.'), V('ag', 'appoints', 'The Supreme Court appoints the Attorney General for eight years.')]},
      tnsc: {t: 'Tennessee Supreme Court', ab: 'Supreme Court', s: '5 justices', offices: ['tn-supreme-court'], kind: 'court', by: 'governor', clab: 'Named by', noun: 'justices',
        listNote: 'Justices serve without a party label, so the letter by each name is the party of the governor who appointed them.',
        role: 'The state\u2019s highest court has the final word on what the state constitution and laws mean, and it alone appoints the Attorney General.',
        chosen: 'The governor appoints; the legislature has 60 days to reject; then voters keep or remove each justice in a yes/no retention vote at the next August election and every eight years. No more than two of the five may come from the same grand division of the state. The legislature began voting on appointees after a 2014 change to the state constitution; a justice named before then took office without a vote.',
        checks: [V('gov', 'appoints', 'The governor appoints the justices.'), V('ga', 'confirms', 'The legislature can reject an appointee within 60 days, and can remove a justice with two-thirds of each chamber.'), V('voters', 'retention vote', 'Voters keep or remove each justice in retention votes.')],
        powers: [V('ag', 'appoints', 'Appoints the Attorney General for eight years.'), V('tnapp', 'can overturn', 'Can review and overturn decisions of the two appeals courts.')]},
      tnapp: {t: 'Court of Appeals and Court of Criminal Appeals', ab: 'Appeals courts', s: '24 judges', offices: ['tn-court-of-appeals', 'tn-court-of-criminal-appeals'], kind: 'court', by: 'governor', clab: 'Named by', noun: 'judges',
        listNote: 'Judges serve without a party label, so the letter by each name is the party of the governor who appointed them.',
        role: 'The Court of Appeals hears civil appeals and the Court of Criminal Appeals hears criminal appeals. Each has 12 judges, four from each of the state\u2019s three grand divisions: East, Middle and West. Most cases end here.',
        chosen: 'Chosen the same way as the justices: the governor appoints, the legislature can reject, and voters keep or remove each judge in retention votes. The legislature began voting on appointees after a 2014 change to the state constitution; judges named before then took office without a vote.',
        checks: [V('gov', 'appoints', 'The governor appoints the judges.'), V('ga', 'confirms', 'The legislature can reject an appointee within 60 days.'), V('voters', 'retention vote', 'Voters keep or remove each judge in retention votes.'), V('tnsc', 'can overturn', 'The Supreme Court can review and overturn their decisions.')]},
      officers: {t: 'Three officers', s: ['Secretary of State: 4 yrs', 'Treasurer: 2 yrs', 'Comptroller: 2 yrs'], offices: ['secretary-of-state', 'treasurer', 'comptroller'],
        role: 'The Secretary of State oversees elections and business filings, the Treasurer manages the state\u2019s money, and the Comptroller audits state and local governments.',
        chosen: 'Elected by all 132 legislators voting together in a joint convention, where 67 votes wins. The majority party\u2019s caucus picks the nominees beforehand.',
        checks: [V('ga', 'elects', 'The General Assembly elects them, and chooses again when their terms end.')]},
      ag: {t: 'Attorney General', s: '8-year term', offices: ['attorney-general'],
        role: 'The state\u2019s lawyer: defends state laws in court and gives legal opinions.',
        chosen: 'Appointed by the Tennessee Supreme Court for eight years. Tennessee is the only state where the top court picks the attorney general.',
        checks: [V('tnsc', 'appoints', 'The Supreme Court appoints the Attorney General.')]}
    }
  },
  federal: {
    title: 'Three branches share power in Washington',
    sub: 'Congress makes the laws, the president carries them out, and the courts decide what they mean. Each line starts at the office that holds that power.',
    cols: [128, 16, 140, 112, 236, 170, 140, 16, 140],
    rows: ['auto', '124px', 'auto', '132px', 'auto', '76px', 'auto', '76px', 'auto'],
    place: {voters: [1, 1, 9], vp: [3, 1], pres: [3, 3], senate: [3, 7], house: [3, 9], cabinet: [5, 1], scotus: [5, 5], speaker: [5, 7, 3], appeals: [7, 5], district: [9, 5]},
    /* The president sits next to Congress so his lines run straight across. The House's lines pass under the Senate,
       and the courts' lines leave the whole judicial branch: any federal court can strike down a law. */
    edges: [['voters', 'pres', 'elect (Electoral College)', {lab: 'r', ly: .3}], ['voters', 'senate', 'elect, 2 per state', {lab: 'l', ly: .3}], ['voters', 'house', 'elect by district', {lab: 'l', ly: .3, w: 62}],
      ['pres', 'cabinet', 'appoints', {f: .1, ts: 'r', ty: .45, lab: 'l'}],
      ['pres', 'jud', 'nominates judges', {f: .5, ts: 'l', via: [], tp: ['y', 'scotus', .52], ls: 1, lab: 'a', lt: .62, who: FED_COURTS}],
      ['senate', 'jud', 'confirms judges', {fs: 'l', fy: .9, ts: 'r', via: [['mid', ['r', 'jud'], ['l', 'leg'], .3]], tp: ['y', 'scotus', .14], ls: 0, lab: 'b', w: 70, who: FED_COURTS}],
      ['house', 'speaker', 'elects', {f: .9, lab: 'l'}], ['scotus', 'appeals', 'can overturn', {lab: 'r'}], ['appeals', 'district', 'can overturn', {lab: 'r'}],
      ['pres', 'leg', 'can veto bills', {k: 'c', fs: 'r', ts: 'l', yref: 'pres', fy: .1, lab: 'a', lt: .25, who: FED_CHAMBERS, pair: 'veto'}],
      ['leg', 'pres', 'can override a veto', {k: 'c', fs: 'l', ts: 'r', yref: 'pres', fy: .27, lab: 'b', lt: .25, who: FED_CHAMBERS, pair: 'veto', thr: 'two-thirds of both chambers', pt: .6}],
      ['senate', 'pres', 'tries impeachments, approves treaties', {k: 'c', fs: 'l', ts: 'r', yref: 'pres', fy: .56, lab: 'a', lt: .72, w: 300}],
      ['leg', 'exec', 'controls funding', {k: 'c', fs: 'l', ts: 'r', yref: 'pres', fy: .76, lab: 'a', lt: .25, who: [...FED_CHAMBERS, 'pres', 'cabinet']}],
      ['house', 'pres', 'can impeach', {k: 'c', fs: 'b', ts: 'b', f: .12, t: .88, d: 44, ls: 1, lab: 'a', lt: .55}],
      ['house', 'jud', 'can impeach judges', {k: 'c', fs: 'b', f: .32, ts: 'r', via: [['b', 'house', 86], ['mid', ['r', 'jud'], ['l', 'leg'], .7]], tp: ['y', 'scotus', .46], ls: 1, lab: 'b', who: FED_COURTS}],
      ['vp', 'senate', 'presides, breaks ties', {k: 'c', fs: 't', ts: 't', f: .6, t: .18, d: 34, ls: 1, lab: 'a'}],
      ['pres', 'jud', 'can pardon', {k: 'c', f: .3, ts: 'l', via: [], tp: ['y', 'scotus', .86], ls: 1, lab: 'a', lt: .62, who: FED_COURTS}],
      ['jud', 'leg', 'can strike down laws', {k: 'c', fs: 'r', ts: 'l', yref: 'scotus', fy: .8, lab: 'b', who: [...FED_COURTS, ...FED_CHAMBERS]}],
      ['jud', 'pres', 'can rule against', {k: 'c', fs: 'l', ts: 'b', t: .7, via: [], fp: ['y', 'scotus', .2], ls: 0, lab: 'a', lt: .45, who: FED_COURTS}]],
    nodes: {
      voters: {t: 'Voters', s: ['Elect Congress and the president', 'Tennessee: 11 electoral votes, 2 senators, 9 representatives'], kind: 'voters',
        role: 'Tennessee voters choose 11 presidential electors, two U.S. senators for six-year terms and a U.S. representative every two years. The state legislature draws the congressional map. Federal judges are not elected.',
        powers: [V('pres', 'elect', 'Elect the president and vice president every four years through the Electoral College; it takes 270 of 538 electoral votes to win.'), V('senate', 'elect', 'Elect two senators statewide, each for a six-year term.'), V('house', 'elect', 'Elect a representative in each district every two years.')]},
      leg: {t: 'Legislative branch', ab: 'Congress', s: ['Makes the laws'], sub: ['senate', 'house', 'speaker'], kind: 'branch', offices: ['us-senate', 'us-house'], pad: {l: 34},
        role: 'Congress writes federal laws, sets taxes and the budget, declares war, and can impeach and remove federal officials. A bill becomes law only if the Senate and the House both pass it.',
        chosen: 'Voters elect every member: two senators per state for six-year terms, and 435 representatives in districts for two-year terms.',
        checks: [V('pres', 'can veto', 'The president can veto bills Congress passes; it takes two-thirds of both chambers to override.'), V('jud', 'can strike down', 'Federal courts can strike down laws that break the Constitution; the Supreme Court has the final word.'), V('voters', 'elect', 'Voters elect every member of Congress.')],
        powers: [V('pres', 'can override a veto', 'Two-thirds of the House and two-thirds of the Senate can override a veto.'), V('exec', 'controls funding', 'Congress decides how much money the president and every department can spend.'), V('jud', 'sets up the courts', 'Congress decides how many judges and lower courts there are. The Senate confirms judges and the House can impeach them.')]},
      exec: {t: 'Executive branch', ab: 'President', s: ['Carries out the laws'], sub: ['pres', 'vp', 'cabinet'], kind: 'branch', offices: ['president', 'vice-president'], pad: {r: 34},
        role: 'The president, the vice president and the federal departments carry out and enforce federal law, run the military and handle foreign policy.',
        chosen: 'The president and vice president are elected together every four years through the Electoral College. Department heads are appointed.',
        checks: [V('leg', 'controls funding', 'Congress decides how much money every department can spend.'), V('house', 'can impeach', 'The House can impeach the president, the vice president and other officials; the Senate holds the trial.'), V('jud', 'can rule against', 'Federal courts can rule the president\u2019s actions unconstitutional or illegal.'), V('voters', 'elect', 'Voters elect the president and vice president every four years.')],
        powers: [V('leg', 'can veto', 'The president can veto bills Congress passes.'), V('jud', 'nominates, pardons', 'The president nominates every federal judge and can pardon people for federal crimes.')]},
      jud: {t: 'Judicial branch', ab: 'Courts', s: ['Decides what laws mean', 'Appointed for life, not elected'], sub: ['scotus', 'appeals', 'district'], kind: 'branch', offices: ['us-supreme-court'], by: 'president', noun: 'justices', pad: {l: 22, r: 22},
        role: 'Federal courts decide cases under the Constitution and federal law. Any federal court can rule a law or a president\u2019s action unconstitutional; the Supreme Court has the last word.',
        chosen: 'The president nominates federal judges and the Senate confirms them. They serve for life during good behavior.',
        checks: [V('pres', 'nominates, pardons', 'The president nominates every federal judge and can pardon people for federal crimes.'), V('senate', 'confirms', 'The Senate confirms or rejects every judge.'), V('house', 'can impeach', 'The House can impeach a judge; the Senate holds the trial.'), V('leg', 'sets up the courts', 'Congress decides how many judges and lower courts there are.')],
        powers: [V('leg', 'can strike down', 'Courts can strike down laws Congress passes when they break the Constitution.'), V('pres', 'can rule against', 'Courts can rule a president\u2019s actions unconstitutional or illegal.')]},
      senate: {t: 'Senate', s: ['100 senators, 2 per state', '6-year terms'], offices: ['us-senate'], split: [['Tennessee\u2019s 2', '@holders', 2], ['All 100 senators', 'usSenateSplit', 100, 'sheet']],
        role: 'Passes laws with the House, confirms the president\u2019s nominees, approves treaties by a two-thirds vote, and holds impeachment trials.',
        chosen: 'Each state elects two senators to six-year terms; about a third of the seats are up every two years. The vice president presides. When a Tennessee seat opens, the governor appoints a senator who serves until the next regular November election.',
        checks: [V('pres', 'can veto', 'The president can veto its bills; two-thirds of both chambers override.'), V('house', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('jud', 'can strike down', 'Federal courts can strike down laws that break the Constitution.'), V('vp', 'breaks ties', 'The vice president presides over the Senate and casts the deciding vote in a tie.'), V('voters', 'elect', 'Tennessee voters elect both senators statewide.')],
        powers: [V('pres', 'tries impeachments, approves treaties', 'After a House impeachment, the Senate holds the trial; two-thirds of the senators present convicts and removes. Treaties the president makes need the same two-thirds.'), V('cabinet', 'confirms', 'Confirms or rejects department heads and other top officials.'), V('jud', 'confirms judges', 'Confirms or rejects every federal judge the president nominates.')]},
      house: {t: 'House', s: ['435 seats by population', '2-year terms'], offices: ['us-house'], split: [['Tennessee\u2019s 9', 'tnHouseSplit', 9], ['Your district', '@holders', 1], ['All 435 seats', 'usHouseSplit', 435, 'sheet']],
        role: 'Passes laws with the Senate, starts every tax bill, and alone can impeach federal officials, by a simple majority.',
        chosen: 'Seats are divided among the states by population; Tennessee has nine, in districts drawn by the legislature. Members serve two-year terms. An open seat is filled by special election, not appointment.',
        checks: [V('pres', 'can veto', 'The president can veto its bills; two-thirds of both chambers override.'), V('senate', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('jud', 'can strike down', 'Federal courts can strike down laws that break the Constitution.'), V('voters', 'elect', 'Voters in each district elect a representative every two years.')],
        powers: [V('pres', 'can impeach', 'Impeaches the president or other federal officials by a simple majority; the Senate then holds the trial.'), V('jud', 'can impeach judges', 'Can impeach a federal judge; the Senate holds the trial.'), V('speaker', 'elects', 'Elects the Speaker when each new Congress meets.')]},
      speaker: {t: 'Speaker of the House', s: ['Elected by the House', 'Second in line for president'],
        role: 'Presides over the House, sets its agenda and decides which bills come to a vote. The Speaker is second in line to become president, after the vice president.',
        chosen: 'Elected by the full House when each new Congress meets in January of odd-numbered years; the House can also vote to remove a Speaker.',
        checks: [V('house', 'elects', 'The House elects the Speaker and can vote to remove one.')]},
      pres: {t: 'President', s: ['4 years, two terms max', 'Commands the military'], offices: ['president'],
        role: 'Runs the executive branch, commands the military, signs or vetoes bills, makes treaties with the Senate\u2019s approval, and nominates judges, ambassadors and department heads.',
        chosen: 'Elected every four years through the Electoral College, on a ticket with the vice president. The 22nd Amendment allows no more than two terms.',
        checks: [V('leg', 'can override a veto', 'Two-thirds of the House and two-thirds of the Senate can override a veto.'), V('house', 'can impeach', 'The House can impeach the president with a simple majority.'), V('senate', 'tries impeachments', 'The Senate holds the trial; two-thirds of the senators present must vote to convict and remove. Treaties need the same two-thirds.'), V('jud', 'can rule against', 'Federal courts can rule a president\u2019s actions unconstitutional or illegal; the Supreme Court has the final word.'), V('voters', 'elect', 'Voters choose the president every four years, through the Electoral College.')],
        powers: [V('leg', 'can veto', 'Can veto any bill Congress passes; overriding takes two-thirds of the House and the Senate.'), V('cabinet', 'appoints', 'Appoints department heads, with the Senate\u2019s approval, and can remove them.'), V('jud', 'nominates judges', 'Nominates every federal judge, from the district courts to the Supreme Court.'), V('jud', 'can pardon', 'Can pardon people for federal crimes or shorten their sentences, except in impeachments.')]},
      vp: {t: 'Vice President', s: ['Elected with the president', 'Breaks Senate ties'], offices: ['vice-president'],
        role: 'Presides over the Senate and casts the deciding vote in a tie, and is first in line to become president.',
        chosen: 'Elected on the same ticket as the president, every four years.',
        checks: [V('voters', 'elect', 'Elected with the president every four years.')],
        powers: [V('senate', 'breaks ties', 'Presides over the Senate and casts the deciding vote in a tie.')]},
      cabinet: {t: 'Cabinet', s: ['Department heads', 'Senate confirms them'], kind: 'staff',
        role: 'Run the executive departments, from Defense to Agriculture, and carry out federal law.',
        chosen: 'Nominated by the president and confirmed by the Senate; they serve at the president\u2019s pleasure.',
        checks: [V('pres', 'appoints', 'The president appoints and can remove them.'), V('senate', 'confirms', 'The Senate must confirm them.'), V('leg', 'controls funding', 'Congress funds their departments; the House can impeach department heads and the Senate tries them.')]},
      scotus: {t: 'Supreme Court', s: ['9 justices, serve for life', 'Final word on the Constitution'], offices: ['us-supreme-court'], kind: 'court', by: 'president', clab: 'Named by', noun: 'justices',
        listNote: 'Justices serve without a party label, so the letter by each name is the party of the president who nominated them.',
        role: 'The nation\u2019s highest court. It takes appeals from the lower federal courts and from state supreme courts on federal questions. Its rulings on federal law bind every other court.',
        chosen: 'The president nominates and the Senate confirms. Justices serve for life during good behavior; Congress can remove one only by impeachment.',
        checks: [V('pres', 'nominates', 'The president nominates every justice.'), V('senate', 'confirms', 'The Senate confirms or rejects them.'), V('house', 'can impeach', 'The House can impeach a justice; the Senate holds the trial.')],
        powers: [V('leg', 'final word on laws', 'Has the final word when courts strike down laws Congress passes.'), V('pres', 'can rule against', 'Has the final word on whether a president\u2019s actions are unconstitutional or illegal.'), V('appeals', 'can overturn', 'Can review and overturn decisions of the courts of appeals.')]},
      appeals: {t: 'Courts of appeals', s: ['13 circuits', 'Tennessee is in the 6th'], kind: 'court',
        role: 'Hear appeals from the district courts. The Supreme Court takes only a small share of appeals, so these courts have the last word in most federal cases.',
        chosen: 'Judges are nominated by the president and confirmed by the Senate, and serve for life.',
        checks: [V('pres', 'nominates', 'The president nominates appeals court judges.'), V('senate', 'confirms', 'The Senate confirms or rejects them.'), V('scotus', 'can overturn', 'The Supreme Court can review and overturn their decisions.')],
        powers: [V('district', 'can overturn', 'Review district court decisions on appeal, and can overturn them.')]},
      district: {t: 'District courts', s: ['94 trial courts', 'Chattanooga: Eastern District'], kind: 'court',
        role: 'The federal trial courts, where most federal cases start. Juries hear many of them.',
        chosen: 'Judges are nominated by the president and confirmed by the Senate, and serve for life.',
        checks: [V('pres', 'nominates, pardons', 'The president nominates district judges and can pardon people for federal crimes.'), V('senate', 'confirms', 'The Senate confirms or rejects them.'), V('appeals', 'can overturn', 'The courts of appeals review their decisions.')]}
    }
  }
};
const MAPLV = {overview: 'overview', big: 'overview', city: 'city', county: 'county', state: 'state', federal: 'federal'};

/* Party makeup of a box: from Settings party splits when the app doesn't list every member, otherwise from the officials.
   Judges have no party, so courts boxes count the party of the president or governor who appointed each judge. */
const PKEYS = ['R', 'D', 'I', 'N', 'U', 'V'];
const PNAME = {R: 'Republican', D: 'Democrat', I: 'Independent', N: 'Nonpartisan', U: 'Party not listed', V: 'Vacant'};
const ADJ = {R: 'Republican', D: 'Democratic', I: 'independent'};
function parseSplit(v) {
  const out = {}, s = String(v || '');
  for (const m of s.matchAll(/(\d+)\s*([RDI])\b/g)) out[m[2]] = (out[m[2]] || 0) + +m[1];
  return Object.keys(out).length ? out : null;
}
function holdersOf(n) {
  return C.officials.filter(x => (n.offices || []).includes(x.office) && (isCurrent(x) || x.vacant));
}
const pkey = (x, n) => x.vacant ? 'V' : n && n.by ? (x.appt || 'U') : offOf(x).noParty || x.party === 'N' ? 'N' : x.party || 'U';
function holderCount(n) {
  const c = {};
  for (const x of holdersOf(n)) { const k = pkey(x, n); c[k] = (c[k] || 0) + 1; }
  return Object.keys(c).length ? c : null;
}
/* Rows of party bars. A row comes from a Settings total or, with '@holders', from the people the app lists.
   Rows marked 'sheet' (national totals) show only in the details. */
function comps(n, all) {
  if (n.split) {
    const rows = n.split.filter(r => all || !r[3]).map(([lab, key, total]) => [lab, key === '@holders' ? holderCount(n) : parseSplit((C.facts || {})[key]), key === '@holders' ? 0 : total]);
    if (rows.some(r => r[1])) return rows.filter(r => r[1]);
  }
  const c = holderCount(n);
  return c ? [[n.clab || '', c, 0]] : [];
}
const countText = c => PKEYS.filter(k => c[k]).map(k => k === 'N' ? `${c[k]} nonpartisan` : k === 'U' ? `${c[k]} not listed` : k === 'V' ? `${c[k]} vacant` : `${c[k]} ${k}`).join(' \u00b7 ');
/* Words after a number in a legend ("27 Republicans", "6 named by Republican presidents"), and over a group of members. */
const legendWord = (n, k, count) => n.by && ADJ[k] ? 'named by ' + (count > 1 ? ADJ[k] + ' ' + n.by + 's' : (k === 'I' ? 'an ' : 'a ') + ADJ[k] + ' ' + n.by) : PNAME[k] + (count > 1 && k !== 'N' && k !== 'U' && k !== 'V' ? 's' : '');
const groupWord = (n, k) => n.by && ADJ[k] ? 'Named by ' + (k === 'I' ? 'an ' : 'a ') + ADJ[k] + ' ' + n.by : PNAME[k];
function bar(c) {
  return `<span class="pbar" aria-hidden="true">${PKEYS.filter(k => c[k]).map(k => `<i class="pseg s${k}" style="flex:${c[k]}"></i>`).join('')}</span>`;
}
function compLine(n) {
  const cs = comps(n);
  if (!cs.length) return '';
  return `<span class="mcomps">${cs.map(([lab, c]) => c ? `<span class="mcomp">${lab ? `<small class="ml">${esc(lab)}</small>` : ''}${bar(c)}<small>${esc(countText(c))}</small></span>` : '').join('')}</span>`;
}
const lines = n => (Array.isArray(n.s) ? n.s : [n.s]).filter(Boolean).map(esc).join('<br>');
/* When a box is tapped, each related box gets a tag: orange for what it does to the tapped box (a check on it),
   purple for what the tapped box does to it. Tags sit inside their own box, so they never run into each other. */
function relTags(M, sel, nid) {
  const s = sel && sel !== nid && M.nodes[sel];
  if (!s) return '';
  const ins = (s.checks || []).filter(v => v[0] === nid).map(v => v[1]), outs = (s.powers || []).filter(v => v[0] === nid).map(v => v[1]);
  if (!ins.length && !outs.length) return '';
  return `<span class="rtags">${ins.length ? `<span class="rtag in">${esc(ins.join(' \u00b7 '))}</span>` : ''}${outs.length ? `<span class="rtag out">${esc((s.ab || s.t) + ': ' + outs.join(' \u00b7 '))}</span>` : ''}</span>`;
}
const kidsOf = n => n.sub || n.parts;
const parentOf = (M, nid) => Object.keys(M.nodes).find(k => (kidsOf(M.nodes[k]) || []).includes(nid));
/* Dim a box that has nothing to do with the tapped one. A branch and its own parts stay lit together. */
const dimmed = (M, sel, nid) => { if (!sel || sel === nid) return false; const p = parentOf(M, nid); return !related(M, sel, nid) && p !== sel && parentOf(M, sel) !== nid && !(p && related(M, sel, p)); };
/* A piece of a layer, shown inside the big picture: its name and party bar. In a sheet's list (close) tapping it opens
   that layer's map. On the big picture (fc: the layer's id, the tapped piece and what it works with) tapping it focuses it. */
function chipHtml(lv, ch, close, fc) {
  const M = MAPS[lv], n = M && M.nodes[ch.id];
  if (!n) return '';
  const go = id => fc ? `data-act="mnode" data-map="overview" data-id="${esc(fc.g + '.' + id)}" aria-pressed="${fc.sel === fc.g + '.' + id}"` : `data-act="mjump"${close ? ' data-close="1"' : ''} data-map="${esc(lv)}" data-lv="${esc(lv)}" data-id="${esc(id)}"`;
  const st = (id, up) => !fc ? '' : (fc.sel === fc.g + '.' + id ? ' on' : '') + (fc.dim && !fc.rel.has(fc.g) && !fc.rel.has(fc.g + '.' + id) && !(up && fc.rel.has(fc.g + '.' + up)) && !(up && fc.sel === fc.g + '.' + up) && !(!up && ch.parts && ch.parts.some(([pid]) => fc.rel.has(fc.g + '.' + pid))) ? ' dim' : '');
  const kick = ch.k ? `<span class="gkick">${esc(ch.k)}</span>` : '';
  if (ch.parts) return `<div class="gchip gcomp${st(ch.id)}" data-id="${esc(fc ? fc.g + '.' + ch.id : ch.id)}">${kick}<button class="gcomph" ${go(ch.id)}><b>${esc(ch.t)}</b></button><div class="gcomps">${ch.parts.map(([pid, pt]) => M.nodes[pid] ? `<button class="gsubc${st(pid, ch.id)}" ${go(pid)}><b>${esc(pt)}</b>${compLine(M.nodes[pid])}</button>` : '').join('')}</div></div>`;
  return `<button class="gchip${ch.wide ? ' wide' : ''}${st(ch.id)}" ${go(ch.id)}><span class="gname">${kick}<b>${esc(ch.t)}</b></span>${compLine(n)}</button>`;
}
/* Big picture: the pieces a tapped piece ("state.ga") works with. Its own lines, the pieces its panel names, and for
   Congress its two chambers. A layer's id in the set lights all of that layer. */
function focusRel(sel) {
  const M = MAPS.overview, P = (M.pieces || {})[sel], r = new Set([sel]);
  for (const v of P ? [...P.in, ...P.out] : []) r.add(v[0]);
  for (const k of compParts(sel)) r.add(k);
  for (const [a, b, , o0] of M.edges) {
    const o = o0 || {};
    if (o.only && !o.only.includes(sel)) continue;
    /* Its own lines bring in the far end; a line it only lights (U.S. law over state law) brings in just the pieces at
       either end, not whole layers, so Congress lights for the General Assembly but the President and Court don't. */
    if (a === sel || b === sel) { r.add(a); r.add(b); }
    else if ((o.who || []).includes(sel)) for (const e of [a, b]) if (e.includes('.')) r.add(e);
  }
  return r;
}
/* The chambers inside a two-part piece on the big picture ("federal.leg" holds "federal.senate" and "federal.house"). */
function compParts(fid) {
  const [g, c] = fid.split('.'), L = MAPS.overview.nodes[g], ch = L && c && (L.chips || []).find(x => x.id === c);
  return ch && ch.parts ? ch.parts.map(([pid]) => g + '.' + pid) : [];
}
const MAPNAME = {city: 'City', county: 'County', state: 'State', federal: 'Federal'};
/* Two arrows, one each way: marks a check and its answer (a veto and its override). */
const TWOWAY = '<svg viewBox="0 0 18 14" aria-hidden="true"><path d="M2 4h12M11 1l3 3-3 3M16 10H4M7 7l-3 3 3 3"/></svg>';
const lvOf = m => Object.keys(MAPLV).find(k => MAPLV[k] === m && k !== 'big') || m;
/* The magnifier on a big-picture layer: opens that layer's own map (the schools open the county map on the board). */
function magBtn(nid, n, lit) {
  const id = n.open === nid ? '' : ((n.chips || [])[0] || {}).id || '';
  return `<button class="gmag${lit ? ' lit' : ''}" data-act="mjump" data-map="${esc(n.open)}" data-lv="${esc(lvOf(n.open))}" data-id="${esc(id)}" aria-label="Open the ${esc(MAPNAME[n.open] || n.t)} map">${ICON.search}</button>`;
}

/* Zoom and position of each map, kept outside S so a reload starts with the whole map in view.
   MAPFS names the map open full screen. */
const MVIEW = {};
let MAPFS = null;

/* The map itself: a large drawing laid out like the guide's chart (wide boxes, tall gaps, arrows that leave each box
   from their own spot), shown in a frame that can be zoomed, dragged around and opened full screen. */
function mapBlock(lvId) {
  const id = MAPLV[lvId], M = MAPS[id];
  if (!M) return '';
  const sel = (S.msel || {})[id] || '', fs = MAPFS === id;
  /* On the big picture a tapped piece ("state.ga") is focused: pieces it doesn't work with fade back. */
  const pick = id === 'overview' && sel.includes('.') && (M.pieces || {})[sel] ? sel : '', rel = pick ? focusRel(pick) : null;
  const dimOf = nid => pick ? ![...rel].some(x => x === nid || x.startsWith(nid + '.')) : dimmed(M, sel, nid);
  let h = `<section class="sec gmapsec${fs ? ' fs' : ''}${S.mchk === false ? ' nochk' : ''}" aria-label="How it works"><p class="kick">How it works</p><h3 class="mtitle">${esc(M.title)}</h3><p class="muted">${esc(M.sub)}</p>`;
  const chk = S.mchk !== false;
  h += `<p class="small mlegend"><span><span class="lg solid"></span> Who chooses whom</span><span><span class="lg dash"></span> Checks and balances</span>${M.edges.some(e => (e[3] || {}).k === 's') ? '<span><span class="lg dot"></span> Who serves whom</span>' : ''}${M.edges.some(e => (e[3] || {}).pair) ? `<span><span class="lgpair">${TWOWAY}</span> Veto and override, with the votes it takes</span>` : ''}${id === 'overview' ? `<span>${ICON.search} opens a layer\u2019s own map</span>` : `<span>Tap a box to see <span class="rtag in">checks on it</span> and <span class="rtag out">what it does</span></span>`}</p>`;
  h += `<div class="gbar">${fs ? `<button class="gbtn gclose" data-act="mfs" aria-label="Close full screen">${ICON.x}<span>Close</span></button><b class="gfst">${esc(M.title)}</b>` : ''}<button class="gbtn gchk" data-act="mchk" aria-pressed="${chk}"><span class="lg dash"></span><span>Checks</span></button><span class="gzoom" role="group" aria-label="Zoom the map"><button class="gbtn" data-act="mzoom" data-z="out" aria-label="Zoom out">${ICON.minus}</button><button class="gbtn" data-act="mzoom" data-z="in" aria-label="Zoom in">${ICON.plus}</button><button class="gbtn" data-act="mzoom" data-z="fit" aria-label="Show the whole map">${ICON.fit}<span>Fit</span></button>${fs ? '' : `<button class="gbtn" data-act="mfs" aria-label="Open the map full screen">${ICON.expand}<span>Full screen</span></button>`}</span></div>`;
  h += `<div class="gview" data-map="${esc(id)}"><div class="gmap" data-map="${esc(id)}"><svg class="gwires" aria-hidden="true"></svg><div class="gframes">`;
  /* A branch with parts (the federal map) is a frame drawn around its boxes, with its name at the bottom. */
  for (const [gid, g] of Object.entries(M.nodes)) {
    if (!g.sub) continue;
    h += `<div class="gframe${sel === gid ? ' on' : ''}${dimmed(M, sel, gid) ? ' dim' : ''}" data-g="${esc(gid)}" data-parts="${esc(g.sub.join(' '))}"><button class="gflab" data-act="mnode" data-map="${esc(id)}" data-id="${esc(gid)}" aria-pressed="${sel === gid}">${relTags(M, sel, gid)}<b>${esc(g.t)}</b><span class="gs">${lines(g)}</span></button></div>`;
  }
  /* rows sets each row's height (gap rows included), for maps that need more room between some rows than others. */
  h += `</div><div class="glabels" aria-hidden="true"></div><div class="ggrid" style="grid-template-columns:${M.cols.map(w => w + 'px').join(' ')};${M.rows ? `grid-template-rows:${M.rows.join(' ')};row-gap:0` : `row-gap:${M.gap || 90}px`}">`;
  for (const [nid, [r, c, span]] of Object.entries(M.place)) {
    const n = M.nodes[nid], pos = `grid-row:${r};grid-column:${c} / span ${span || 1}`;
    if (!n) continue;
    const dn = dimOf(nid), cls = `gnode k-${esc(n.kind || 'body')}${sel === nid ? ' on' : ''}${dn ? ' dim' : ''}`;
    const title = `<b>${esc(n.t)}</b><span class="gs">${lines(n)}</span>`;
    if (n.chips) h += `<div class="${cls} gnode-grp" data-n="${esc(nid)}" style="${pos}"><button class="gtitle" data-act="mnode" data-map="${esc(id)}" data-id="${esc(nid)}" aria-pressed="${sel === nid}">${relTags(M, sel, nid)}${title}</button>${magBtn(nid, n, pick.startsWith(nid + '.'))}<div class="gchips ${(span || 1) > 1 ? 'b3' : 'rows'}">${n.chips.map(ch => chipHtml(n.open, ch, false, {g: nid, sel: pick, rel: rel || new Set(), dim: !!pick && !dn})).join('')}</div></div>`;
    /* A box made of parts (the General Assembly's two chambers): each part is its own button, so a line can start at it. */
    else if (n.parts) h += `<div class="${cls} gnode-grp gnode-cmp" data-n="${esc(nid)}" style="${pos}"><button class="gtitle" data-act="mnode" data-map="${esc(id)}" data-id="${esc(nid)}" aria-pressed="${sel === nid}">${relTags(M, sel, nid)}${title}</button><div class="gparts${n.partsRow ? ' row' : ''}${n.partsGrid ? ' grid2' : ''}">${n.parts.map(pid => { const q = M.nodes[pid]; return q ? `<button class="gpart${sel === pid ? ' on' : ''}${dimmed(M, sel, pid) ? ' dim' : ''}" data-act="mnode" data-map="${esc(id)}" data-id="${esc(pid)}" aria-pressed="${sel === pid}">${relTags(M, sel, pid)}<span class="gname"><b>${esc(q.ab || q.t)}</b><span class="gs">${lines(q)}</span></span>${compLine(q)}</button>` : ''; }).join('')}</div></div>`;
    else h += `<button class="${cls}" style="${pos}" data-act="mnode" data-map="${esc(id)}" data-id="${esc(nid)}" data-n="${esc(nid)}" aria-pressed="${sel === nid}">${n.tag ? `<span class="vtag">${esc(n.tag)}</span>` : ''}${relTags(M, sel, nid)}${title}${compLine(n)}</button>`;
  }
  h += `</div><svg class="gwires top" aria-hidden="true"></svg></div></div><p class="ghint small muted">Pinch or tap + to zoom in, then drag to move around. Full screen gives the map more room.</p><p class="gfstip small">Turn your phone sideways for a bigger map.</p>`;
  if (sel && M.nodes[sel]) h += mapPanel(id, sel);
  else if (pick) h += piecePanel(pick);
  else h += `<p class="note">${id === 'overview' ? 'Tap a piece to see how it connects to the other layers, or a layer\u2019s name to see what it does.' : 'Tap any box to see what it does, who checks it, and who holds it now.'}</p>`;
  return h + '</section>';
}
/* How everyone serving now got the seat, so the panel accounts for every member and the count adds up. On a court whose
   members are named: who named them, oldest first, with the party that led the body that confirmed them ("Campbell,
   Tarwater, Wagner, Hixson / Named by Gov. Bill Lee (R) / Confirmed by a Republican-led legislature"). On an elected box:
   who first won the seat at the polls and who was appointed to it first. Only boxes whose people carry that information
   get the list; a seat the box should have but no one is listed for is named underneath. */
const lastName = nm => String(nm).replace(/,?\s+(Jr|Sr|II|III|IV)\.?$/i, '').trim().split(/\s+/).pop();
function seatGaps(n, hs) {
  const miss = Object.entries(n.allSeats || {}).map(([k, want]) => [k, want - hs.filter(x => x.office === k).length]).filter(v => v[1] > 0);
  return miss.length ? 'Not listed yet: ' + miss.map(([k, m]) => (m === 1 ? 'one ' : m + ' ') + (C.offices[k] || {label: k}).label + (m === 1 ? ' seat' : ' seats')).join(', ') + '.' : '';
}
/* A box that holds more than one kind of court (the county's courts, the state's appellate courts) lists its people
   court by court, under each court's name, so it's clear which court each judge sits on. Null for any other box. Each
   entry: the office, its people, and how many of its seats the app doesn't list yet. */
function courtGroups(n, hs) {
  if (n.kind !== 'court' || (n.offices || []).length < 2) return null;
  /* Within a court: a chief or presiding judge first, then by seat (Division I, II, ...; Eastern, Middle, Western). */
  const ord = (a, b) => (b.title ? 1 : 0) - (a.title ? 1 : 0) || (a.district || '').localeCompare(b.district || '', undefined, {numeric: true}) || PKEYS.indexOf(pkey(a, n)) - PKEYS.indexOf(pkey(b, n));
  return n.offices.map(k => { const xs = hs.filter(x => x.office === k && !x.vacant).sort(ord), want = (n.allSeats || {})[k] || 0; return {k, of: C.offices[k] || {label: k}, xs, miss: Math.max(want - xs.length, 0), want}; })
    .filter(g => g.xs.length || g.miss);
}
const gapLine = g => !g.miss ? '' : g.miss === 1 ? `One of its ${g.want} seats isn\u2019t listed yet.` : `${g.miss} of its ${g.want} seats aren\u2019t listed yet.`;
/* How everyone serving now got the seat, so the panel accounts for every member and the count adds up. On a court whose
   members are named: who named them, oldest first, with the party that led the body that confirmed them ("Campbell,
   Tarwater, Wagner, Hixson / Named by Gov. Bill Lee (R) / Confirmed by a Republican-led legislature"). On an elected box:
   who first won the seat at the polls and who was appointed to it first. A box with several courts gets a list for each
   court, under its name. Only boxes whose people carry that information get the list. */
function whoSummary(n, hs) {
  const info = hs.map(x => [x, apptInfo(x)]);
  if (!info.some(([x, a]) => a || x.won)) return '';
  const ym = x => { const v = startYm(x); return v ? v[0] * 12 + Math.max(v[1], 0) : 1e9; };
  const ln = x => lastName(x.name), dup = new Set(hs.map(ln).filter((v, i, all) => all.indexOf(v) !== i));
  const nm = x => dup.has(ln(x)) ? x.name.trim()[0] + '. ' + ln(x) : ln(x);
  const named = info.every(v => v[1] && v[1].named), rank = {voters: 0, appt: 1, unknown: 2};
  /* One row per way in: the same appointer, the same party for them (or the body's majority) and the same confirmation. */
  const rowsFor = list => {
    const groups = new Map();
    for (const x of [...list].sort((u, v) => ym(u) - ym(v))) {
      const a = apptInfo(x), conf = a ? x.conf || (preConf(x) ? 'pre' : '') : '', kind = a ? 'appt' : x.won ? 'voters' : 'unknown';
      const key = kind === 'appt' ? [a.raw, x.appt, conf].join('|') : kind;
      if (!groups.has(key)) groups.set(key, {a, conf, kind, xs: []});
      groups.get(key).xs.push(x);
    }
    return [...groups.values()].sort((g, h) => rank[g.kind] - rank[h.kind]).map(g => {
      const p = g.kind === 'appt' && PWORD[g.xs[0].appt] ? g.xs[0].appt : '';
      const badge = g.kind === 'voters' ? `<span class="pty sm vote" aria-hidden="true">${ICON.ballot}</span>` : p ? `<span class="pty sm by p${p}" aria-hidden="true">${p}</span>` : '<span class="pty sm by blank" aria-hidden="true"></span>';
      let how = 'Elected by voters', conf = '';
      if (g.kind === 'unknown') how = 'How they got the seat isn\u2019t listed yet';
      if (g.kind === 'appt') {
        const person = /^(President|Gov\.|Governor)\s/.test(g.a.raw);
        how = (named ? 'Named by ' : 'Appointed by ') + g.a.name + (p ? (person ? `\u00a0(${p})` : ` (${PWORD[p]} majority)`) : '');
        conf = g.conf === 'pre' ? offOf(g.xs[0]).preConf || '' : g.a.conf ? 'Confirmed by ' + g.a.conf : '';
      }
      return `<li>${badge}<span><b>${esc(g.xs.map(nm).join(', '))}</b><small>${esc(how)}</small>${conf ? `<small>${esc(conf)}</small>` : ''}</span></li>`;
    }).join('');
  };
  const N = hs.length, noun = n.noun || 'people', cg = courtGroups(n, hs);
  const head = named ? `Who named the ${N} ${noun} serving now` : `How the ${N} ${noun} serving now first got their seats`;
  const body = cg ? cg.map(g => `<div class="aplg"><p class="aplc">${esc(g.of.court || g.of.label)} <small>\u00b7 ${g.xs.length}</small></p>${g.xs.length ? `<ul class="appl">${rowsFor(g.xs)}</ul>` : ''}${g.miss ? `<p class="muted small">${esc(gapLine(g))}</p>` : ''}</div>`).join('')
    : `<ul class="appl">${rowsFor(hs)}</ul>` + (seatGaps(n, hs) ? `<p class="muted small">${esc(seatGaps(n, hs))}</p>` : '');
  return `<p class="aplh">${esc(head)}</p>${body}`;
}
const related = (M, a, b) => [...(M.nodes[a].checks || []), ...(M.nodes[a].powers || [])].some(v => v[0] === b);
function mapPanel(id, nid) {
  const M = MAPS[id], n = M.nodes[nid], hs = holdersOf(n).filter(x => !x.vacant);
  const item = (v, out) => v[0] && M.nodes[v[0]] ? `<button class="chk" data-act="mnode" data-map="${esc(id)}" data-id="${esc(v[0])}">${out ? `${esc(v[1])} \u2192 <b>${esc(M.nodes[v[0]].t)}</b>` : `<b>${esc(M.nodes[v[0]].t)}</b> ${esc(v[1])}`}${ICON.right}<small>${esc(v[2])}</small></button>` : `<p class="chk plain"><small>${esc(v[2])}</small></p>`;
  const par = parentOf(M, nid);
  let h = `<div class="mpanel" aria-live="polite">${par ? `<p class="kick">${esc(M.nodes[par].t)}</p>` : ''}<div class="hd2"><h4>${esc(n.t)}</h4><button class="tbtn" data-act="mclear" data-map="${esc(id)}" aria-label="Close">${ICON.x}</button></div><p>${esc(n.role)}</p>`;
  const ap = whoSummary(n, hs);
  if (n.chosen || ap) h += `<h5>How it\u2019s chosen</h5>${n.chosen ? `<p>${esc(n.chosen)}</p>` : ''}${ap}`;
  if (n.checks && n.checks.length) h += `<h5>Checks on it</h5>` + n.checks.map(v => item(v)).join('');
  if (n.powers && n.powers.length) h += `<h5>What it does</h5>` + n.powers.map(v => item(v, true)).join('');
  if (kidsOf(n)) h += `<h5>What\u2019s in it</h5>` + kidsOf(n).map(k => `<button class="chk" data-act="mnode" data-map="${esc(id)}" data-id="${esc(k)}"><b>${esc(M.nodes[k].t)}</b>${ICON.right}<small>${lines(M.nodes[k]).replace(/<br>/g, ' \u00b7 ')}</small></button>`).join('');
  h += `<div class="btns col">`;
  if (n.offices) h += `<button class="btn pri" data-act="gnode" data-map="${esc(id)}" data-id="${esc(nid)}">${ICON.people}Who\u2019s in it${hs.length ? ' (' + hs.length + ')' : ''}</button>`;
  if (n.open && id === 'overview') h += `<button class="btn" data-act="lv" data-id="${esc(lvOf(n.open))}">${ICON.search}Open the ${esc(n.t)} map</button>`;
  if (n.kind === 'voters') h += `<a class="btn" href="#me">${ICON.pin}Find your districts</a>`;
  return h + '</div></div>';
}
/* Big picture: a tapped piece's place in the whole: what it is, what the other layers do to it and it to them, and the
   way into its own layer's map. */
function piecePanel(fid) {
  const M = MAPS.overview, P = M.pieces[fid], [g, cid] = fid.split('.'), L = M.nodes[g], lv = L.open, n = (MAPS[lv] || {nodes: {}}).nodes[cid];
  const nameOf = k => { const [a, b] = k.split('.'); return b ? (M.pieces[k] || {}).name || b : (M.nodes[a] || {}).t || a; };
  const item = (v, out) => `<button class="chk" data-act="mnode" data-map="overview" data-id="${esc(v[0])}">${out ? `${esc(v[1])} \u2192 <b>${esc(nameOf(v[0]))}</b>` : `<b>${esc(nameOf(v[0]))}</b> ${esc(v[1])}`}${ICON.right}<small>${esc(v[2])}</small></button>`;
  let h = `<div class="mpanel pfocus" aria-live="polite"><p class="kick">${esc(L.t)}</p><div class="hd2"><h4>${esc(P.name)}</h4><button class="tbtn" data-act="mclear" data-map="overview" aria-label="Close">${ICON.x}</button></div><p>${esc(P.role)}</p>`;
  if (P.in.length) h += `<h5>What others do to it</h5>` + P.in.map(v => item(v)).join('');
  if (P.out.length) h += `<h5>What it does to others</h5>` + P.out.map(v => item(v, true)).join('');
  h += `<div class="btns col"><button class="btn pri" data-act="mjump" data-map="${esc(lv)}" data-lv="${esc(lvOf(lv))}" data-id="${esc(cid)}">${ICON.search}Open it in the ${esc(MAPNAME[lv] || L.t)} map</button>`;
  const hs = n ? holdersOf(n).filter(x => !x.vacant) : [];
  if (n && n.offices) h += `<button class="btn" data-act="gnode" data-map="${esc(lv)}" data-id="${esc(cid)}">${ICON.people}Who\u2019s in it${hs.length ? ' (' + hs.length + ')' : ''}</button>`;
  return h + '</div></div>';
}

/* Lays out every map on the page: frames, arrows and labels in the drawing's own units, then the zoom. */
function drawMaps() {
  const fsSec = document.querySelector('.gmapsec.fs');
  if (MAPFS && !fsSec) {
    /* Another map took this one's place while full screen (a piece or a layer was opened): keep full screen on it. */
    const v = document.querySelector('.gview');
    MAPFS = v ? v.dataset.map : null;
    if (MAPFS) { render(); return; }
  }
  document.documentElement.classList.toggle('mapfs', !!fsSec);
  for (const view of document.querySelectorAll('.gview')) layoutMap(view);
}
function layoutMap(view) {
  const id = view.dataset.map, M = MAPS[id], box = view.querySelector('.gmap');
  if (!M || !box || !view.clientWidth) return;
  const grid = box.querySelector('.ggrid'), PAD = 18;
  box.style.height = '';
  /* Positions in the drawing's own units, whatever the current zoom. */
  const C0 = box.getBoundingClientRect(), sc = C0.width / box.offsetWidth || 1;
  const rectEl = el => { const r = el.getBoundingClientRect(); return {x: (r.left - C0.left) / sc, y: (r.top - C0.top) / sc, w: r.width / sc, h: r.height / sc}; };
  const FR = {};
  /* A box, a branch frame, or a piece inside a layer on the big picture ("federal.scotus"). */
  const rect = nid => {
    if (FR[nid]) return FR[nid];
    const [g, c] = nid.split('.'), el = c ? grid.querySelector(`[data-n="${g}"] :is(.gchip, .gsubc, .gpart):is([data-id="${c}"], [data-id="${nid}"])`) : grid.querySelector(`:scope > [data-n="${nid}"]`);
    return el ? rectEl(el) : null;
  };
  /* Frames around a branch's boxes, with room at the bottom for the branch's name. */
  let bottom = grid.offsetTop + grid.offsetHeight;
  for (const fr of box.querySelectorAll('.gframe')) {
    const g = M.nodes[fr.dataset.g], rs = (g.sub || []).map(rect).filter(Boolean), pd = g.pad || {};
    if (!rs.length) continue;
    /* pad widens a frame's margin on a side, so lines that stop at the branch end clear of the boxes inside it. */
    const x1 = Math.min(...rs.map(r => r.x)) - 9 - (pd.l || 0), y1 = Math.min(...rs.map(r => r.y)) - 9 - (pd.t || 0), x2 = Math.max(...rs.map(r => r.x + r.w)) + 9 + (pd.r || 0);
    const lab = fr.querySelector('.gflab'), y2 = Math.max(...rs.map(r => r.y + r.h)) + 12 + lab.offsetHeight + 8;
    Object.assign(fr.style, {left: x1 + 'px', top: y1 + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px'});
    FR[fr.dataset.g] = {x: x1, y: y1, w: x2 - x1, h: y2 - y1};
    bottom = Math.max(bottom, y2);
  }
  box.style.height = Math.ceil(bottom + PAD + (M.padB || 0)) + 'px';
  /* Lines: solid gray for who chooses whom, dashed orange for checks and balances. Each leaves its box from its own spot
     and enters its target at another, so lines don't share a path. A label sits beside a line or above a run. */
  const sel = (S.msel || {})[id] || '', sn = M.nodes[sel] || {}, lit = new Set(sel ? [sel, ...(sn.sub || []), ...(sn.parts || []), ...(id === 'overview' && sel.includes('.') ? compParts(sel) : [])] : []);
  /* A line to a piece inside a box ("ga.house", "state.ga") lights with the piece or the box around it. */
  const hit = e => lit.has(e) || e.split('.').some(k => lit.has(k));
  let p = '', top = '', clips = '', ei = 0;
  const pairs = {}, labs = [];
  for (const [a, b, text, o0] of M.edges) {
    const o = o0 || {}, A = rect(a), B = rect(b);
    /* only: a line drawn just while one of these pieces is tapped (the governor filling a Senate seat). */
    if (!A || !B || (o.only && !o.only.includes(sel))) continue;
    const pts = routeLine(A, B, o, o.yref ? rect(o.yref) : null, rect), kind = o.k === 'c' ? 'c' : o.k === 's' ? 's' : 'w';
    const on = hit(a) || hit(b) || (o.who || []).some(w => lit.has(w)) ? ' on' : '';
    /* Pull the end back a pixel so the arrowhead's tip touches the box. */
    const [q1, q2] = pts.slice(-2), dx = Math.sign(q2[0] - q1[0]), dy = Math.sign(q2[1] - q1[1]);
    pts[pts.length - 1] = [q2[0] - dx, q2[1] - dy];
    const d = pts.map(([x, y], i) => i ? (Math.abs(x - pts[i - 1][0]) < 0.5 ? `V${r1(y)}` : `H${r1(x)}`) : `M${r1(x)} ${r1(y)}`).join('');
    if (kind === 'c' && !o.pair) p += `<path d="${d}" class="halo"/>`;
    p += `<path d="${d}" class="${kind}${on}" data-a="${esc(a)}" data-b="${esc(b)}"${o.bus ? ` data-bus="${esc(o.bus)}"` : ''} marker-end="url(#${kind}${on ? 'on' : ''}-${id})"/>`;
    /* Boxes cover the lines, so a line that starts or ends at a piece inside a box (the General Assembly's House) is drawn
       again on top, clipped to that box: it then visibly leaves the piece itself, not the box's edge. */
    const hosts = [a, b].filter(e => e.includes('.')).map(e => rect(e.split('.')[0])).filter(Boolean);
    if (hosts.length) {
      clips += `<clipPath id="k${ei}-${id}">${hosts.map(r => `<rect x="${r1(r.x)}" y="${r1(r.y)}" width="${r1(r.w)}" height="${r1(r.h)}"/>`).join('')}</clipPath>`;
      top += `<path d="${d}" class="${kind}${on} stub" clip-path="url(#k${ei}-${id})" marker-end="url(#${kind}${on ? 'on' : ''}-${id})"/>`;
    }
    ei++;
    /* nolab: a branch of a shared line (one budget feeding several offices) carries no label of its own; its slot keeps
       labels in line order. */
    if (o.nolab) { labs.push('<span class="wl nolab" hidden><span></span></span>'); continue; }
    /* Label: the segment ls (default: the run of an elbow, or the longer leg), beside it (r/l) or above/below it (a/b). */
    const segs = pts.slice(1).map((q, i) => [pts[i], q]), len = sg => Math.abs(sg[1][0] - sg[0][0]) + Math.abs(sg[1][1] - sg[0][1]);
    let si = o.ls ?? (segs.length === 3 && len(segs[1]) >= 30 ? 1 : segs.indexOf(segs.reduce((m, sg) => len(sg) > len(m) ? sg : m)));
    const sg = segs[Math.min(si, segs.length - 1)], vert = Math.abs(sg[0][0] - sg[1][0]) < 0.5;
    const t = o.lt ?? (vert ? o.ly : o.lx) ?? 0.5, side = o.lab && (vert ? 'rl' : 'ab').includes(o.lab) ? o.lab : vert ? 'r' : 'a';
    const lx = sg[0][0] + (sg[1][0] - sg[0][0]) * t, ly = sg[0][1] + (sg[1][1] - sg[0][1]) * t;
    if (o.pair) { (pairs[o.pair] = pairs[o.pair] || []).push({pts, on, kind, text, o, side, lx, ly, li: labs.length}); labs.push(''); continue; }
    labs.push(`<span class="wl ${side} ${kind}${on}" style="left:${Math.round(lx)}px;top:${Math.round(ly)}px${o.w ? `;max-width:${o.w}px` : ''}"><span>${esc(text)}</span></span>`);
  }
  /* A check and its answer (a veto and its override) run side by side in one lane between the two boxes, with the votes
     it takes to override between their arrows. The upper arrow's label goes above the lane, the lower one's below it. */
  let lanes = '';
  for (const P of Object.values(pairs)) {
    const pad = 11, flat = P.length === 2 && P.every(e => e.pts.length === 2 && Math.abs(e.pts[0][1] - e.pts[1][1]) < 0.5);
    if (flat) P.sort((u, v) => u.pts[0][1] - v.pts[0][1]);
    P.forEach((e, i) => {
      const side = flat ? (i ? 'b' : 'a') : e.side, ly = flat ? e.pts[0][1] + (i ? pad : -pad) : e.ly;
      labs[e.li] = `<span class="wl ${side} ${e.kind}${e.on}" style="left:${Math.round(e.lx)}px;top:${Math.round(ly)}px${e.o.w ? `;max-width:${e.o.w}px` : ''}"><span>${esc(e.text)}</span></span>`;
    });
    if (!flat) continue;
    const [u, v] = P, y1 = u.pts[0][1], y2 = v.pts[0][1], xs = e => e.pts.map(q => q[0]), on = u.on || v.on;
    const L = Math.max(Math.min(...xs(u)), Math.min(...xs(v))), R = Math.min(Math.max(...xs(u)), Math.max(...xs(v)));
    lanes += `<rect class="lane${on}" x="${r1(L)}" y="${r1(y1 - pad)}" width="${r1(R - L)}" height="${r1(y2 - y1 + 2 * pad)}" rx="9"/>`;
    const thr = u.o.thr || v.o.thr, pt = u.o.pt ?? v.o.pt ?? 0.5;
    if (thr) labs.push(`<span class="wpill${on}" style="left:${Math.round(L + (R - L) * pt)}px;top:${Math.round((y1 + y2) / 2)}px">${TWOWAY}<span>${esc(thr)}</span></span>`);
  }
  const svg = box.querySelector('.gwires'), W = box.offsetWidth, H = box.offsetHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const mk = (n, c) => `<marker id="${n}-${id}" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="${c}"/></marker>`;
  svg.innerHTML = `<defs>${mk('w', 'ah')}${mk('won', 'ahon')}${mk('c', 'ahc')}${mk('con', 'ahcon')}${mk('s', 'ahs')}${mk('son', 'ahson')}</defs>` + lanes + p;
  const svgTop = box.querySelector('.gwires.top');
  if (svgTop) { svgTop.setAttribute('viewBox', `0 0 ${W} ${H}`); svgTop.setAttribute('width', W); svgTop.setAttribute('height', H); svgTop.innerHTML = `<defs>${clips}</defs>${top}`; }
  box.querySelector('.glabels').innerHTML = labs.join('');
  /* A wrapped label's tag hugs its longest line; a box that wraps otherwise keeps its full width, leaving a gap. */
  const ks = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1;
  for (const sp of box.querySelectorAll('.glabels .wl > span')) {
    const rg = document.createRange(); rg.selectNodeContents(sp);
    const rs = [...rg.getClientRects()].filter(q => q.width > 0);
    if (rs.length < 2) continue;
    const w = (Math.max(...rs.map(q => q.right)) - Math.min(...rs.map(q => q.left))) / ks;
    sp.style.width = Math.ceil(w + 17) + 'px';
  }
  box.classList.toggle('picked', !!sel);
  /* The view: starts with the whole map in the frame; zoom and position stay put while you tap around. */
  const st = MVIEW[id] || (MVIEW[id] = {}), fs = !!view.closest('.gmapsec.fs');
  /* Fit the whole map in the frame, unless fitting the height would make it tiny (a phone held sideways): then fit the width. */
  const tall = innerHeight * (matchMedia('(pointer: coarse)').matches ? 0.72 : 0.92), fw = Math.min(view.clientWidth / W, fs ? 1.25 : 1.1), fh = (fs ? view.clientHeight : tall) / H;
  st.cw = W; st.ch = H; st.fit = fh >= fw * 0.6 ? Math.min(fw, fh) : fw;
  if (!fs) view.style.height = Math.ceil(Math.max(220, Math.min(H * st.fit, tall)) + view.offsetHeight - view.clientHeight) + 'px';
  if (!st.user || st.s < st.fit) { st.s = st.fit; st.x = null; st.user = false; }
  applyView(view, id);
  bindView(view, id);
}
const r1 = v => Math.round(v * 10) / 10;
/* A spot measured from a box or frame: ['x', id, f] or ['y', id, f] a share of its width or height; ['l', id, d],
   ['r', id, d], ['t', id, d] or ['b', id, d] d units beyond that edge; ['mid', a, b, t] part way between two spots. */
function spot(v, R) {
  if (typeof v === 'number') return v;
  if (v[0] === 'mid') { const p = spot(v[1], R), q = spot(v[2], R); return p + (q - p) * (v[3] ?? 0.5); }
  const r = R(v[1]), d = v[2] || 0;
  if (!r) return 0;
  return {x: r.x + r.w * d, y: r.y + r.h * d, l: r.x - d, r: r.x + r.w + d, t: r.y - d, b: r.y + r.h + d}[v[0]];
}
/* Route an orthogonal line from box A to box B. Sides: fs/ts (t, b, l, r); f/t: where along a top or bottom edge;
   fy/ty: where along a side (of yref instead, when given); y/x: where the run sits between the two; d: how far a
   same-side bracket reaches out. With no f or t, a line drops straight when one box sits over the other.
   via lists the turns of a longer route (a y after a vertical run, an x after a level one); fp/tp pin where the line
   leaves A and enters B to a spot, so it can line up with another box. */
function routeLine(A, B, o, Y, R) {
  const fs = o.fs || 'b', ts = o.ts || {b: 't', t: 'b', r: 'l', l: 'r'}[fs], vert = s => s === 't' || s === 'b';
  if (o.via) {
    const at = (Bx, s, fr, sp) => sp ? spot(sp, R) : vert(s) ? Bx.x + Bx.w * (fr ?? 0.5) : Y ? Y.y + Y.h * (fr ?? 0.5) : Bx.y + Bx.h * (fr ?? 0.5);
    const end = (Bx, s, a) => s === 't' ? [a, Bx.y] : s === 'b' ? [a, Bx.y + Bx.h] : s === 'l' ? [Bx.x, a] : [Bx.x + Bx.w, a];
    const P = end(A, fs, at(A, fs, vert(fs) ? o.f : o.fy, o.fp)), Q = end(B, ts, at(B, ts, vert(ts) ? o.t : o.ty, o.tp));
    const pts = [P];
    let v = vert(fs);
    for (const sp of o.via) { const c = spot(sp, R), q = pts[pts.length - 1]; pts.push(v ? [q[0], c] : [c, q[1]]); v = !v; }
    const q = pts[pts.length - 1];
    pts.push(v ? [q[0], Q[1]] : [Q[0], q[1]], Q);
    return pts.filter((p, i) => !i || Math.abs(p[0] - pts[i - 1][0]) > 0.5 || Math.abs(p[1] - pts[i - 1][1]) > 0.5);
  }
  const sideY = (R, fr) => Y ? Y.y + Y.h * fr : R.y + R.h * fr, inX = (x, R) => x >= R.x + 10 && x <= R.x + R.w - 10;
  if (vert(fs) && vert(ts)) {
    let px = o.f !== undefined ? A.x + A.w * o.f : null, qx = o.t !== undefined ? B.x + B.w * o.t : null;
    if (px === null && qx === null) { const cx = B.x + B.w / 2; if (inX(cx, A)) px = qx = cx; else { px = A.x + A.w / 2; qx = inX(px, B) ? px : cx; } }
    else if (qx === null) qx = inX(px, B) ? px : B.x + B.w / 2;
    else if (px === null) px = inX(qx, A) ? qx : A.x + A.w / 2;
    const P = [px, fs === 'b' ? A.y + A.h : A.y], Q = [qx, ts === 't' ? B.y : B.y + B.h];
    if (Math.abs(px - qx) < 1) return [P, [px, Q[1]]];
    if (fs !== ts) { const lo = Math.min(P[1], Q[1]), hi = Math.max(P[1], Q[1]), ry = Math.round(lo + (hi - lo) * (o.y ?? 0.5)); return [P, [px, ry], [qx, ry], Q]; }
    const ry = fs === 'b' ? Math.max(P[1], Q[1]) + (o.d || 30) : Math.min(P[1], Q[1]) - (o.d || 30);
    return [P, [px, ry], [qx, ry], Q];
  }
  const fy = o.fy ?? 0.5, ty = o.ty ?? fy;
  if (!vert(fs) && !vert(ts)) {
    const P = [fs === 'r' ? A.x + A.w : A.x, sideY(A, fy)], Q = [ts === 'l' ? B.x : B.x + B.w, Y ? sideY(B, ty) : B.y + B.h * ty];
    if (Math.abs(P[1] - Q[1]) < 1) return [P, [Q[0], P[1]]];
    if (fs !== ts) { const mx = Math.round(P[0] + (Q[0] - P[0]) * (o.x ?? 0.5)); return [P, [mx, P[1]], [mx, Q[1]], Q]; }
    const lx = fs === 'r' ? Math.max(P[0], Q[0]) + (o.d || 40) : Math.min(P[0], Q[0]) - (o.d || 40);
    return [P, [lx, P[1]], [lx, Q[1]], Q];
  }
  if (vert(fs)) { const P = [A.x + A.w * (o.f ?? 0.5), fs === 'b' ? A.y + A.h : A.y], Q = [ts === 'l' ? B.x : B.x + B.w, B.y + B.h * ty]; return [P, [P[0], Q[1]], Q]; }
  const P = [fs === 'r' ? A.x + A.w : A.x, sideY(A, fy)], Q = [B.x + B.w * (o.t ?? 0.5), ts === 't' ? B.y : B.y + B.h];
  return [P, [Q[0], P[1]], Q];
}
function applyView(view, id) {
  const st = MVIEW[id], box = view.querySelector('.gmap');
  if (!st || !box) return;
  /* Full screen: the map sits at the top, and a details panel open at the bottom leaves room to slide the map above it. */
  const sec = view.closest('.gmapsec'), fs = sec && sec.classList.contains('fs'), panel = fs && sec.querySelector('.mpanel');
  const vw = view.clientWidth, vh = Math.max(view.clientHeight * 0.4, view.clientHeight - (panel ? panel.offsetHeight : 0)), W = st.cw * st.s, H = st.ch * st.s;
  if (st.x == null) { st.x = 0; st.y = 0; }
  st.x = W <= vw ? (vw - W) / 2 : Math.min(0, Math.max(vw - W, st.x));
  st.y = H <= vh ? (fs ? 0 : (vh - H) / 2) : Math.min(0, Math.max(vh - H, st.y));
  box.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.s})`;
  const pan = W > vw + 1 || H > vh + 1;
  view.style.touchAction = pan ? 'none' : 'pan-y';
  view.classList.toggle('can-pan', pan);
  const bar = view.parentElement.querySelector('.gbar');
  if (bar) {
    const zo = bar.querySelector('[data-z="out"]'), zi = bar.querySelector('[data-z="in"]'), zf = bar.querySelector('[data-z="fit"]');
    if (zo) zo.disabled = st.s <= st.fit * 1.001;
    if (zi) zi.disabled = st.s >= maxZoom(st) * 0.999;
    if (zf) zf.disabled = !st.user;
  }
}
const maxZoom = st => Math.max(1.6, st.fit * 4);
function zoomAt(view, id, k, cx, cy) {
  const st = MVIEW[id];
  if (!st) return;
  const s1 = Math.min(Math.max(st.s * k, st.fit), maxZoom(st));
  if (cx == null) { cx = view.clientWidth / 2; cy = view.clientHeight / 2; }
  st.x = cx - (cx - st.x) * (s1 / st.s); st.y = cy - (cy - st.y) * (s1 / st.s); st.s = s1;
  st.user = s1 > st.fit * 1.001;
  applyView(view, id);
}
/* The zoom buttons, and opening or closing full screen. Back closes full screen too. */
function mapZoom(btn) {
  const sec = btn.closest('.gmapsec'), view = sec && sec.querySelector('.gview');
  if (!view) return;
  const id = view.dataset.map, z = btn.dataset.z;
  if (z === 'fit') { const st = MVIEW[id]; if (st) { st.user = false; st.s = st.fit; st.x = null; applyView(view, id); } }
  else zoomAt(view, id, z === 'in' ? 1.5 : 1 / 1.5);
}
function mapFs(open) {
  if (open) {
    const v = document.querySelector('.gview');
    MAPFS = v ? v.dataset.map : null;
    if (MVIEW[MAPFS]) MVIEW[MAPFS].user = false;
    try { if (!(history.state && history.state.hubMapFs)) history.pushState({hubMapFs: 1}, ''); } catch (e) {}
  } else {
    if (history.state && history.state.hubMapFs) { try { history.back(); return; } catch (e) {} }
    if (MVIEW[MAPFS]) MVIEW[MAPFS].user = false;
    MAPFS = null;
  }
  render();
}
window.addEventListener('popstate', e => { if (MAPFS && !(e.state && (e.state.hubMapFs || e.state.hubSheet))) { if (MVIEW[MAPFS]) MVIEW[MAPFS].user = false; MAPFS = null; render(); } });
/* Brings a box into view after it's picked from a list or from the big picture. */
function mapReveal(m, nid) {
  const view = document.querySelector(`.gview[data-map="${m}"]`), st = MVIEW[m];
  if (!view || !st) return;
  const [g, c] = String(nid).split('.'), el = c ? view.querySelector(`[data-n="${g}"] :is(.gchip, .gsubc, .gpart):is([data-id="${c}"], [data-id="${nid}"])`) : view.querySelector(`[data-n="${nid}"], .gframe[data-g="${nid}"] .gflab, .gpart[data-id="${nid}"]`), vr = view.getBoundingClientRect();
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.left < vr.left || r.right > vr.right || r.top < vr.top || r.bottom > vr.bottom) { st.x += vr.left + vr.width / 2 - (r.left + r.width / 2); st.y += vr.top + vr.height / 2 - (r.top + r.height / 2); applyView(view, m); }
  }
  if (!view.closest('.gmapsec.fs') && (vr.top < 60 || vr.top > innerHeight * 0.6)) view.scrollIntoView({block: 'start'});
}
/* Gestures: pinch to zoom, drag to move when zoomed in (one finger, or a mouse), Ctrl + wheel or a trackpad pinch to zoom.
   At full view a finger scrolls the page as usual. A drag never counts as a tap on a box. */
function bindView(view, id) {
  if (view._bound) return;
  view._bound = true;
  let mode = null, g = null, moved = false;
  const pt = t => { const r = view.getBoundingClientRect(); return [t.clientX - r.left, t.clientY - r.top]; };
  const st = () => MVIEW[id];
  view.addEventListener('touchstart', e => {
    const v = st();
    if (!v) return;
    if (e.touches.length === 1) moved = false;
    if (e.touches.length >= 2) {
      e.preventDefault();
      const [a, b] = [pt(e.touches[0]), pt(e.touches[1])];
      mode = 'pinch'; g = {d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s: v.s, x: v.x, y: v.y};
    } else if (view.classList.contains('can-pan')) { const a = pt(e.touches[0]); mode = 'pan'; g = {p: a, x: v.x, y: v.y}; }
    else mode = null;
  }, {passive: false});
  view.addEventListener('touchmove', e => {
    const v = st();
    if (!v || !mode) return;
    if (mode === 'pinch' && e.touches.length >= 2) {
      e.preventDefault();
      const [a, b] = [pt(e.touches[0]), pt(e.touches[1])], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const s1 = Math.min(Math.max(g.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.d, v.fit), maxZoom(v));
      v.x = m[0] - (g.m[0] - g.x) * (s1 / g.s); v.y = m[1] - (g.m[1] - g.y) * (s1 / g.s); v.s = s1; v.user = s1 > v.fit * 1.001;
      moved = true; applyView(view, id);
    } else if (mode === 'pan' && e.touches.length === 1) {
      const a = pt(e.touches[0]), dx = a[0] - g.p[0], dy = a[1] - g.p[1];
      if (!moved && Math.hypot(dx, dy) < 6) return;
      e.preventDefault(); moved = true;
      v.x = g.x + dx; v.y = g.y + dy; applyView(view, id);
    }
  }, {passive: false});
  view.addEventListener('touchend', e => {
    const v = st();
    if (!v) return;
    if (e.touches.length === 1 && mode === 'pinch' && view.classList.contains('can-pan')) { const a = pt(e.touches[0]); mode = 'pan'; g = {p: a, x: v.x, y: v.y}; }
    else if (!e.touches.length) mode = null;
  });
  let drag = null;
  view.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    moved = false;
    const v = st();
    if (v && view.classList.contains('can-pan')) drag = {p: [e.clientX, e.clientY], x: v.x, y: v.y, id: e.pointerId};
  });
  view.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const v = st(), dx = e.clientX - drag.p[0], dy = e.clientY - drag.p[1];
    if (!moved && Math.hypot(dx, dy) < 4) return;
    if (!moved) { moved = true; view.classList.add('dragging'); }
    v.x = drag.x + dx; v.y = drag.y + dy; applyView(view, id);
  });
  const endDrag = () => { drag = null; view.classList.remove('dragging'); };
  view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag); view.addEventListener('pointerleave', endDrag);
  view.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const [x, y] = pt(e);
    zoomAt(view, id, Math.exp(-e.deltaY * 0.01), x, y);
  }, {passive: false});
  view.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  /* Keyboard: a box reached with Tab slides into view. */
  view.addEventListener('focusin', e => {
    const el = e.target, v = st();
    if (!v || !el.matches || !el.matches(':focus-visible')) return;
    const r = el.getBoundingClientRect(), vr = view.getBoundingClientRect();
    if (r.left >= vr.left && r.right <= vr.right && r.top >= vr.top && r.bottom <= vr.bottom) return;
    v.x += vr.left + vr.width / 2 - (r.left + r.width / 2); v.y += vr.top + vr.height / 2 - (r.top + r.height / 2);
    applyView(view, id);
  });
}
let mapTimer = 0;
window.addEventListener('resize', () => { clearTimeout(mapTimer); mapTimer = setTimeout(drawMaps, 120); });

/* Who holds the seats in a box. What the box does, who checks it and how it's chosen are on the map's panel, so this sheet
   is only the people: grouped by party, each with a party letter (on courts, the party of who named them) and how long
   they've held the seat. */
const PLETTER = {R: 'R', D: 'D', I: 'I', N: 'NP', U: '?', V: '\u2013'};
const pbadge = (n, k) => `<span class="pty sm p${k}${n.by && ADJ[k] ? ' by' : ''}" aria-hidden="true">${PLETTER[k]}</span>`;
function memberRow(sh, n, k, x, grouped) {
  const of = offOf(x), nl0 = x.vacant ? null : nextLine(x), tn = tenure(x);
  /* A line every member would share word for word ("retention votes in August of even years") stays on the details page. */
  const nl = nl0 && !(of.nextText && nl0[1] === of.nextText) ? nl0 : null;
  const who = n.by && ADJ[k] ? 'named by ' + (k === 'I' ? 'an ' : 'a ') + ADJ[k] + ' ' + n.by : PNAME[k];
  const sub = x.vacant ? [x.note] : [x.since ? 'Since ' + x.since : '', ...apptLines(x), nl ? nl[0] + ': ' + nl[1] : ''];
  /* In a box with one kind of seat the sheet's title already names it, and in a list grouped by court the court's
     heading does, so a row only says which seat. */
  const sec = d => d.replace(/^(East|West)ern Section$/, '$1').replace(/^Middle Section$/, 'Middle');
  const seat = grouped || (n.offices || []).length === 1 ? [x.district ? dLabel(x) : '', x.title].filter(Boolean).join(' \u00b7 ')
    : of.short ? [of.short, x.district ? sec(x.district) : '', x.title].filter(Boolean).join(' \u00b7 ') : of.label + (x.district ? ', ' + dLabel(x) : '') + (x.title ? ' \u00b7 ' + x.title : '');
  return `<button class="mrow prow" data-act="off" data-id="${esc(x.id)}" data-from="${esc(sh.map + '|' + sh.id)}">${pbadge(n, k)}<span class="pm"><b>${esc(x.name)}</b><span class="sr-only">, ${esc(who)}</span>${seat ? `<small>${esc(seat)}</small>` : ''}${sub.filter(Boolean).map(t => `<small>${esc(t)}</small>`).join('')}</span>${tn ? `<span class="ten"><b aria-hidden="true">${esc(tn[0])}</b><small aria-hidden="true">in office</small><span class="sr-only">, ${esc(tn[1])} in office</span></span>` : ''}${ICON.right}</button>`;
}
function sGnode(sh) {
  const M = MAPS[sh.map], n = M && M.nodes[sh.id];
  if (!n) return '';
  const lvName = {overview: 'The big picture', city: 'City of Chattanooga', county: 'Hamilton County', state: 'State of Tennessee', federal: 'Federal government'}[sh.map];
  const par = parentOf(M, sh.id);
  let h = `<div class="shead"><div><p class="kick">${esc(lvName + (par ? ' \u00b7 ' + M.nodes[par].t : ''))}</p><h2 id="sh-t">${esc(n.t)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  if (!n.offices) {
    /* Nobody to list (an old link): say what the box is instead of showing an empty sheet. */
    h += `<p>${esc(n.role)}</p>${n.chosen ? `<p class="muted">${esc(n.chosen)}</p>` : ''}`;
  } else {
    const oi = x => (n.offices || []).indexOf(x.office);
    const hs = holdersOf(n).sort((a, b) => PKEYS.indexOf(pkey(a, n)) - PKEYS.indexOf(pkey(b, n)) || oi(a) - oi(b) || (a.district || '').localeCompare(b.district || '', undefined, {numeric: true}));
    const ppl = hs.filter(x => !x.vacant).length;
    h += `<h3 class="whoh">Who\u2019s in it now${ppl ? ` <small>(${ppl})</small>` : ''}</h3>`;
    if (n.split) h += `<p class="muted small">The app lists the members who represent Hamilton County.</p>`;
    if (n.listNote) h += `<p class="muted small">${esc(n.listNote)}</p>`;
    const cg = courtGroups(n, hs), gap = cg ? '' : seatGaps(n, hs.filter(x => !x.vacant));
    if (gap) h += `<p class="muted small">${esc(gap)}</p>`;
    if (n.by && !n.listNote && hs.some(x => ADJ[pkey(x, n)])) h += `<p class="muted small">Judges serve without a party label, so the letter by each name is the party of the ${esc(n.by)} who named them.</p>`;
    if (!hs.length) h += '<p class="muted">No one is listed yet.</p>';
    if (cg) for (const g of cg) {
      h += `<div class="cgrp"><p class="pgh ct">${esc(g.of.court || g.of.label)} <small>(${g.xs.length})</small></p>${g.of.about ? `<p class="cabout">${esc(g.of.about)}</p>` : ''}`
        + g.xs.map(x => memberRow(sh, n, pkey(x, n), x, true)).join('') + (g.miss ? `<p class="muted small">${esc(gapLine(g))}</p>` : '') + '</div>';
    }
    else for (const k of PKEYS) {
      const g = hs.filter(x => pkey(x, n) === k);
      if (!g.length) continue;
      h += `<p class="pgh"><i class="pseg s${k}"></i>${esc(groupWord(n, k))} <small>(${g.length})</small></p>` + g.map(x => memberRow(sh, n, k, x)).join('');
    }
  }
  h += `<div class="foot">${sh.from && M.nodes[sh.from] ? `<button class="btn ghost" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(sh.from)}">${ICON.left}Back to ${esc(M.nodes[sh.from].t)}</button>` : ''}<button class="btn ghost" data-act="close">Close</button></div>`;
  return h;
}

/* ---------- sheets ---------- */
/* The page a report is about: tabs by name, plus the pages that have no tab of their own. */
const pageName = id => ({officials: 'Who\u2019s who', me: 'Profile'})[id] || (TABS.find(t => t[0] === (TAB_OF[id] || id)) || [0, ''])[1];
const reportBtn = (kind, id, key) => `<button class="srcl" data-act="report" data-kind="${esc(kind)}" data-id="${esc(id)}"${key ? ` data-key="${esc(key)}"` : ''}>${ICON.flag}Report a mistake</button>`;
const srcA = (u, label) => okUrl(u) ? `<a class="srcl" href="${esc(okUrl(u))}" target="_blank" rel="noopener">${ICON.link}${esc(label || 'Source: ' + host(okUrl(u)))}</a>` : '';
const fixA = (tab, row) => { const f = fixLink(tab, row); return f ? f.replace(/^ \u00b7 /, '').replace('<a ', `<a class="srcl" `).replace('">Fix', `">${ICON.edit}Fix`) : ''; };
function sOcc(sh) {
  const ev = evById(sh.ev), o = ev && occAt(ev, sh.key);
  if (!o) return '';
  const g = grp(ev.group), d = dayIn(o.s, hubTz()), now = Date.now(), kind = TYPES[ev.type] || 'Meeting', on = going(o), live = !o.cx && o.e > now;
  let h = `<div class="shead">${gBadge(g)}<div><p class="kick">${esc(g.name)}</p><h2 id="sh-t">${esc(ev.title)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += '<div class="badges">' + (o.cx ? '<span class="pill cx">Cancelled</span>' : (o.s <= now && o.e > now ? '<span class="pill now">Happening now</span>' : '') + (on ? '<span class="pill going">You\u2019re going</span>' : '') + (ev.first ? '<span class="pill first">Good first event</span>' : '') + `<span class="pill">${esc(kind)}</span>` + (ev.sure === 'reported' ? '<span class="pill rep">Confirm time</span>' : '')) + '</div>';
  if (o.cx) h += `<p class="chg">No ${esc(kind.toLowerCase())} on ${esc(fDateLong(o.key))}.${o.note ? ' ' + esc(o.note) : ''}</p>`;
  else if (o.mv || o.note) h += `<p class="chg">${o.mv ? (o.date !== o.key ? 'Moved from ' + esc(fDateLong(o.key)) + '. ' : 'Different time than usual. ') : ''}${esc(o.note)}</p>`;
  h += `<ul class="facts"><li>${ICON.clock}<span><b>${esc(fDateLong(d))}</b><br>${esc(whenText(o))}</span></li>`;
  const pl = o.place || ev.place, mq = mapQuery(o);
  if (pl || ev.address) h += `<li>${ICON.pin}<span>${esc(pl)}${ev.address ? `<br><span class="muted">${esc(ev.address)}</span>` : ''}</span></li>`;
  if (okUrl(ev.online)) h += `<li>${ICON.video}<span>Online: <a href="${esc(okUrl(ev.online))}" target="_blank" rel="noopener">join link</a></span></li>`;
  else if (ev.online) h += `<li>${ICON.video}<span>${esc(ev.online)}</span></li>`;
  h += `<li>${ICON.repeat}<span>${esc(rule(ev))}</span></li></ul>`;
  h += meetLinks(ev);
  if (ev.notes) h += `<p>${esc(ev.notes)}</p>`;
  if (g.tip && !o.cx) h += `<div class="tip"><b>First time?</b> ${esc(g.tip)}</div>`;
  if (o.hol && !o.cx) h += `<p class="chg holn">${esc(o.hol)}. Groups often skip regular meetings around holidays, so check the agenda or the group\u2019s page before you go.</p>`;
  const src = okUrl(ev.src);
  const more = `<div class="omore" hidden><p class="src">${ev.sure === 'official' ? 'Time from the official calendar' : ev.sure === 'reported' ? 'Time from a public listing, not an official calendar' : 'Time from the organizer'}</p><div class="btns col">${src ? `<a class="btn ghost" href="${esc(src)}" target="_blank" rel="noopener">${ICON.link}Source: ${esc(host(src))}</a>` : ''}<button class="btn ghost" data-act="report" data-kind="occ" data-id="${esc(ev.id)}" data-key="${esc(o.key)}">${ICON.flag}Report a mistake</button>${fixA('meetings', ev.row)}<a class="btn ghost" href="#group-${esc(g.id)}">${ICON.people}About this group</a></div></div>`;
  h += `<div class="acts5">${live ? `<button class="btn ${on ? 'ghost on' : 'acc'}" data-act="going" ${occAttrs(o)} aria-pressed="${on}">${ICON.going}${on ? 'Going' : 'I\u2019m going'}</button><button class="btn pri" data-act="addcal" ${occAttrs(o)}>${ICON.calPlus}Add to calendar</button>` : ''}${live && mq ? `<a class="btn" href="${esc(mapUrl(mq))}" target="_blank" rel="noopener">${ICON.pin}Directions</a>` : ''}${live ? `<button class="btn" data-act="share" ${occAttrs(o)}>${ICON.share}Share</button>` : ''}<button class="btn ghost" data-act="omore" aria-expanded="false">More${ICON.down}</button></div>`;
  return h + more;
}
/* Add to calendar: the phone's calendar with alerts, every date, or Google and Outlook. */
function sAddCal(sh) {
  const ev = evById(sh.ev), o = ev && occAt(ev, sh.key);
  if (!o) return '';
  const g = grp(ev.group);
  let h = `<div class="shead">${gBadge(g)}<div><p class="kick">Add to calendar</p><h2 id="sh-t">${esc(ev.title)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += `<p class="muted">Your phone\u2019s calendar gets alerts a day before and an hour before. Google and Outlook use your usual alert settings.</p><div class="btns col">`;
  h += `<button class="btn pri" data-act="remind" ${occAttrs(o)}>${ICON.bell}Just this one, ${esc(fShort(o.date))}</button>`;
  if (ev.freq !== 'once') h += `<button class="btn" data-act="remind-all" ${occAttrs(o)}>${ICON.repeat}Every time it meets</button>`;
  h += `<a class="btn" href="${esc(gcalUrl(o))}" target="_blank" rel="noopener">${ICON.calPlus}Google Calendar</a><a class="btn" href="${esc(outlookUrl(o))}" target="_blank" rel="noopener">${ICON.calPlus}Outlook</a>`;
  return h + `</div><div class="foot"><button class="btn ghost" data-act="occ" ${occAttrs(o)}>${ICON.left}Back to the event</button></div>`;
}
/* Suggest or report: the three ways to help, from one button at the end of every page. */
function sHelp(sh) {
  const id = sh.id || '';
  return `<div class="shead"><div><p class="kick">Help keep this app right</p><h2 id="sh-t">Suggest or report</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div><p class="muted">It goes to the people who keep the app up to date. It takes a minute.</p><div class="btns col"><button class="btn" data-act="report" data-kind="event">${ICON.calPlus}Suggest an event</button><button class="btn" data-act="report" data-kind="problem" data-id="${esc(id)}">${ICON.flag}Report a problem</button><button class="btn" data-act="report" data-kind="idea" data-id="${esc(id)}">${ICON.edit}Suggest a change</button></div>`;
}
function sOff(sh) {
  const x = C.officials.find(y => y.id === sh.id);
  if (!x) return '';
  const of = offOf(x), mine = mineOff(x), tel = x.phone.replace(/[^\d+]/g, '');
  const area = x.district ? dLabel(x) + (x.area ? ': ' + x.area : '') : of.seat === 'city' ? 'All of ' + LOC.city : of.seat === 'county' ? 'All of ' + LOC.countyName : of.seat === 'state' ? 'All of ' + LOC.stateName : x.area || '';
  const who = String(of.who || '').replace(/\{d\}/g, x.district);
  const fact = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : '';
  const byP = of.apptBy && PWORD[x.appt] ? x.appt : '';
  let h = `<div class="shead">${byP ? `<span class="pty lg by p${byP}" aria-hidden="true">${byP}</span>` : `<span class="pty lg p${esc(x.party || 'X')}" aria-hidden="true">${esc(x.party === 'N' ? 'NP' : x.party || '\u2013')}</span>`}<div><p class="kick">${esc(of.label)}${x.district ? ', ' + esc(dLabel(x)) : ''}</p><h2 id="sh-t">${esc(x.name)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += '<div class="badges">' + (x.title ? `<span class="pill">${esc(x.title)}</span>` : '') + (mine ? '<span class="pill going">Represents you</span>' : '') + (of.noParty ? '' : `<span class="pill">${esc(x.party ? PARTY[x.party] : 'Party not listed')}</span>`) + '</div>';
  if (of.role) h += `<p class="lede">${esc(of.role)}</p>`;
  h += `<p><button class="lnk" data-act="learn" data-id="${esc(LEARN_OF[of.level] || 'overview')}">${ICON.book}How this office fits in</button></p>`;
  /* One line for how long they've served: the start month and the time since. The last election date is left out, since
     the start date and the term already say it. A term that began when they took office isn't repeated. */
  const tn = tenure(x), ap = apptInfo(x);
  const sinceTxt = x.since || (isYmd(x.from) && !isIncoming(x) ? fx('UTC', {month: 'short', year: 'numeric'}).format(pd(x.from)) : '');
  const st0 = startYm(x), st1 = x.term ? startYm({since: x.term}) : null, sameTerm = !!(st0 && st1 && st0[0] === st1[0] && st0[1] === st1[1]);
  h += '<dl class="myd">' + fact(of.apptBy ? 'Seat' : 'Represents', area) + (of.chosen ? fact('Chosen by', of.chosen) : fact('Elected by', who))
    + fact('Term', of.term ? of.term + ' years' + (x.term && !sameTerm ? ', current term began ' + x.term : '') : of.termText || '')
    + (ap ? fact(ap.label, ap.who) + fact('Confirmed by', ap.conf ? ap.conf.charAt(0).toUpperCase() + ap.conf.slice(1) : preConf(x) ? of.preConfLong || '' : '') : fact('First elected', x.won))
    + fact('In office since', sinceTxt ? sinceTxt + (tn ? ' \u00b7 ' + tn[1] : '') : '')
    + fact('Takes office', isIncoming(x) ? fDateLong(x.from) + ', ' + x.from.slice(0, 4) : '')
    + fact('Leaves office', x.until && !isIncoming(x) ? fDateLong(x.until) + ', ' + x.until.slice(0, 4) : '')
    + (of.chosen ? fact('Next selection', x.until && !isIncoming(x) ? '' : nextSel(x)) : fact('Next election', nextText(x, false))) + '</dl>';
  if (x.note) h += `<p>${esc(x.note)}</p>`;
  if (tel || x.email || x.web) h += `<h3>Contact</h3><div class="btns">${tel ? `<a class="btn pri" href="tel:${esc(tel)}">${ICON.phone}${esc(x.phone)}</a>` : ''}${x.email ? `<a class="btn" href="mailto:${esc(x.email)}">${ICON.mail}Email</a>` : ''}${x.web ? `<a class="btn ghost" href="${esc(x.web)}" target="_blank" rel="noopener">${ICON.link}Website</a>` : ''}</div>`;
  if (x.email) h += `<p class="muted small">${esc(x.email)}</p>`;
  if (x.address) h += `<p class="muted">${esc(x.address)}</p>`;
  const st = starters(x);
  DRAFTGEN = st.map(s => s[2]);
  /* Judges can't discuss cases outside court, so no message starters for them. */
  if (JUDGE_OFFICES.includes(x.office)) h += `<p class="muted small">Judges can\u2019t discuss cases outside the courtroom, so there are no message drafts here. For a question about a case, contact the court clerk\u2019s office.</p>`;
  else if (x.email || x.web || tel) h += `<h3>Write to them</h3><p class="muted">Pick a starting point, fill in the parts in [brackets], then ${x.email ? 'open it in your email or copy it' : 'copy it into the contact form on their website'}.</p>` + meBox() + st.map(([label, subj, body], i) => `<details class="draft"><summary><span>${ICON.msg}${esc(label)}</span></summary>${x.email ? `<p class="small muted">To ${esc(x.email)} \u00b7 Subject: ${esc(subj)}</p>` : ''}<label class="fld" for="dr-${i}"><span class="sr-only">Your message</span><textarea id="dr-${i}" rows="8">${esc(body)}</textarea></label><div class="btns">${x.email ? `<button class="btn pri" data-act="mailgo" data-id="${esc(x.id)}" data-i="${i}">${ICON.mail}Open in email</button>` : ''}<button class="btn ghost" data-act="msgcopy" data-id="${esc(x.id)}" data-i="${i}">${ICON.copy}Copy</button>${!x.email && x.web ? `<a class="btn ghost" href="${esc(x.web)}" target="_blank" rel="noopener">${ICON.link}Their website</a>` : ''}</div></details>`).join('');
  h += `<div class="srcs">${srcA(x.src)}${reportBtn('off', x.id)}${fixA('officials', x.row)}</div>`;
  /* Opened from a map's member list: a way back to that box. */
  const fr = String(sh.from || '').split('|'), fm = fr[1] && typeof MAPS !== 'undefined' && MAPS[fr[0]] && MAPS[fr[0]].nodes[fr[1]];
  if (fm) h += `<div class="foot"><button class="btn ghost" data-act="gnode" data-map="${esc(fr[0])}" data-id="${esc(fr[1])}">${ICON.left}Back to ${esc(fm.t)}</button></div>`;
  return h;
}
const JUDGE_OFFICES = ['us-supreme-court', 'tn-supreme-court', 'circuit-judge', 'criminal-judge', 'chancellor', 'sessions-judge', 'juvenile-judge', 'city-judge'];
/* Your name and street address for the sign-off on messages. Saved on this phone only. */
let ME = (v => ({name: String((v && v.name) || ''), street: String((v && v.street) || ''), set: !!(v && v.set)}))(get(LS, 'hub.me', null));
let DRAFTGEN = [];
const prettyAddr = s => String(s || '').toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\b(Ne|Nw|Se|Sw)\b/g, m => m.toUpperCase()).replace(/,\s*([A-Za-z]{2}),?\s*(\d{5}(?:-\d{4})?)\s*$/, (m, s2, z) => ', ' + s2.toUpperCase() + ' ' + z);
const myStreet = () => ME.set ? ME.street : MY && MY.via === 'address' ? (S.addr && !/^\d{5}(-\d{4})?$/.test(S.addr.trim()) ? S.addr.trim() : prettyAddr(MY.label)) : '';
const meBox = inProfile => `<div class="mebox"><p class="small muted">${inProfile ? 'Your name and street address sign the messages you write to officials, and your name greets you on Home.' : 'Your name and street address fill in the sign-off on every message below.'} They\u2019re saved on this phone only.</p><label class="fld" for="me-name">Your name<input id="me-name" type="text" autocomplete="name" maxlength="80" value="${esc(ME.name)}"></label><label class="fld" for="me-street">Your street address<input id="me-street" type="text" autocomplete="street-address" maxlength="140" value="${esc(myStreet())}"></label></div>`;
/* Where the writer lives, as the message puts it: "District 4, which you represent" when the lookup shows they're in it. */
function liveIn(x) {
  const of = offOf(x), seat = of.seat, key = {cc: 'cc', comm: 'comm', hd: 'hd', sd: 'sd', cd: 'cd'}[seat], known = !!MY && MY.via !== 'zip';
  const home = !known ? '' : inCity() ? LOC.city : MY.place && MY.place !== 'unincorporated' ? MY.place : LOC.countyName;
  if (key && x.district && !/^class/i.test(x.district)) {
    if (known && MY[key]) return MY[key] === x.district && (seat !== 'cc' || inCity()) ? dLabel(x) + ', which you represent' : home;
    return dLabel(x);
  }
  if (seat === 'city') return known ? home : LOC.city;
  if (seat === 'county') return known ? home : LOC.countyName;
  return known ? home + ', ' + LOC.stateName : LOC.stateName;
}
function starters(x) {
  const of = offOf(x), last = x.name.trim().split(/\s+/).pop(), to = of.hon ? of.hon + ' ' + last : x.name, where = liveIn(x);
  const sign = '\n\nThank you,\n' + (ME.name.trim() || '[Your name]') + '\n' + (myStreet().trim() || '[Your street address]');
  return [
    ['Ask a question', 'A question from a constituent', `Dear ${to},\n\nI live in ${where}, and I have a question about [topic].\n\n[Your question]` + sign],
    ['Share your view', 'My view on [issue]', `Dear ${to},\n\nI live in ${where}, and I\u2019m writing about [issue or bill number]. I [support / oppose] it because [your reason, in a sentence or two].` + sign],
    ['Ask for help', 'Request for help from a constituent', `Dear ${to},\n\nI live in ${where}, and I need help with [the problem].\n\n[What happened, and what you\u2019ve tried so far]` + sign]];
}
function sElec(sh) {
  const e = C.elections.find(y => y.id === sh.id);
  if (!e) return '';
  const t = today(), live = e.date >= t, kd = keyDates(e), posted = kd.length > 1;
  let h = `<div class="shead"><span class="edate"><b>${esc(fShort(e.date))}</b><small>${esc(e.date.slice(0, 4))}</small></span><div><p class="kick">${esc(fDateLong(e.date))}, ${esc(e.date.slice(0, 4))}</p><h2 id="sh-t">${esc(e.name)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += `<div class="badges">${live ? ballotPill(e) : ''}${statusPill(e)}</div>`;
  if (e.ballot) h += `<h3>On the ballot</h3><p>${esc(e.ballot)}</p>`;
  if (e.note) h += `<p>${esc(e.note)}</p>`;
  const cands = candList(e);
  if (cands) h += `<h3>Who\u2019s running</h3>${cands}`;
  else if (live) h += `<h3>Who\u2019s running</h3><p class="muted">Candidates show up here after the qualifying deadline, once the Election Commission posts its list.</p>`;
  if (posted) h += '<h3>Key dates</h3><ul class="kd">' + kd.map(k => `<li${(k.d2 || k.d) < t ? ' class="done"' : ''}><span>${esc(k.label)}</span><b>${esc(k.d2 ? fShort(k.d) + '\u2013' + fShort(k.d2) : fDate(k.d))}</b></li>`).join('') + '</ul>';
  else if (live) h += `<h3>Deadlines</h3><p class="muted">${e.status === 'law' ? 'This date follows ' + esc(LOC.stateName) + '\u2019s fixed election schedule. ' : ''}The Election Commission posts exact deadlines closer to the election. In general, registration closes 30 days before Election Day, and early voting runs from 20 days to 5 days before.</p>`;
  if (live) h += `<h3>Get reminders</h3><p class="muted">Adds ${posted ? 'each date' : 'Election Day'} to your phone\u2019s calendar with alerts${posted ? '' : ', plus a reminder five weeks ahead to check your registration'}.</p><div class="btns"><button class="btn pri" data-act="eremind" data-id="${esc(e.id)}">${ICON.bell}Remind me</button><a class="btn" href="${esc(gcalDay(e.name, e.date, '', e.ballot))}" target="_blank" rel="noopener">Google Calendar</a></div>`;
  h += `<div class="srcs">${e.results ? srcA(e.results, live ? 'Details: ' + host(e.results) : 'Results: ' + host(e.results)) : ''}${e.src && e.src !== e.results ? srcA(e.src) : ''}${reportBtn('elec', e.id)}${fixA('elections', e.row)}</div>`;
  return h;
}
function reportAbout(sh) {
  if (sh.what === 'off') { const x = C.officials.find(y => y.id === sh.id); return x ? 'Official: ' + x.name + ', ' + offOf(x).label + (x.district ? ', ' + dLabel(x) : '') : ''; }
  if (sh.what === 'elec') { const e = C.elections.find(y => y.id === sh.id); return e ? 'Election: ' + e.name + ', ' + e.date : ''; }
  if (sh.what === 'occ') { const ev = evById(sh.id); return ev ? 'Meeting: ' + ev.title + ' (' + grp(ev.group).name + ')' + (isYmd(sh.key) ? ', ' + sh.key : '') : ''; }
  if (sh.what === 'group') { const g = grp(sh.id); return g ? 'Group: ' + g.name : ''; }
  if (sh.what === 'event') { const g = sh.id && grp(sh.id); return 'New event' + (g ? ' for ' + g.name : ''); }
  if (sh.what === 'problem' || sh.what === 'idea') { const t = pageName(sh.id); return (sh.what === 'problem' ? 'Problem: ' : 'Suggestion: ') + (t ? t + (TABS.some(x => x[1] === t) ? ' tab' : ' page') : 'the app'); }
  return '';
}
const RPT = () => { const r = D.hub.report || {}; return {form: okUrl(r.form), email: okEmail(r.email)}; };
function sReport(sh) {
  const about = reportAbout(sh), r = RPT();
  if (!about) return '';
  const [kick, ask] = ({event: ['Suggest an event', 'What is it? Include the group, the day and time, the place, and a link if there is one.'],
    problem: ['Report a problem', 'What\u2019s wrong, and where did you see it? If you know the right information, add it.'],
    idea: ['Suggest a change', 'What would you change or add, and why?']})[sh.what] || ['Report a mistake', 'What\u2019s wrong, and what should it say?'];
  let h = `<div class="shead"><div><p class="kick">${kick}</p><h2 id="sh-t">${esc(about.replace(/^[A-Za-z ]+: /, ''))}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  h += `<label class="fld" for="rp-text">${ask}<textarea id="rp-text" rows="5" maxlength="1500"></textarea></label>`;
  if (sh.what === 'event') h += `<label class="fld" for="rp-link">Link to the post or event page <small>Optional. A Facebook post or event works.</small><input id="rp-link" type="url" inputmode="url" autocomplete="off" maxlength="500" placeholder="https://"></label>`;
  h += `<label class="fld" for="rp-from">Your name or email <small>Optional, in case the organizers have a question.</small><input id="rp-from" type="text" autocomplete="email" maxlength="120" value="${esc(ME.name)}"></label>`;
  h += `<div class="btns">${r.form || r.email ? `<button class="btn pri" data-act="rsend">${ICON.check}Send to the organizers</button>` : ''}<button class="btn${r.form || r.email ? ' ghost' : ' pri'}" data-act="rcopy">${ICON.copy}Copy it</button></div>`;
  h += `<p class="muted small">${r.form ? 'Send opens a short form with your note filled in. ' : r.email ? 'Send opens an email to the organizers with your note filled in. ' : 'This copy of the app doesn\u2019t have a report inbox yet, so copy your note and send it to whoever shared the app with you. '}The people who keep this app current check each report against official sources before changing anything.</p>`;
  return h;
}
function reportText() {
  const el = $('rp-text'), fr = $('rp-from'), lk = $('rp-link'), sh = S.sheet || {};
  const link = lk ? tv(lk.value) : '', text = (el ? tv(el.value) : '') + (link ? (el && tv(el.value) ? '\n\n' : '') + 'Link: ' + link : ''), from = fr ? tv(fr.value) : '';
  return {about: reportAbout(sh), text, from, all: reportAbout(sh) + '\n\n' + text + (from ? '\n\nFrom: ' + from : '')};
}
function sCopy(sh) {
  return `<div class="shead"><h2 id="sh-t">Copy this text</h2><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div><p class="muted">This browser won\u2019t let the app copy for you. Press and hold the text, choose Select all, then Copy.</p><label class="fld" for="cp-text"><span class="sr-only">Text to copy</span><textarea id="cp-text" rows="10" readonly>${esc(sh.text || '')}</textarea></label>`;
}
function sInstall() {
  return `<div class="shead"><h2 id="sh-t">Add it to your home screen</h2><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>
<ol class="howto"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button. On newer iPhones it is inside the <b>\u2022\u2022\u2022</b> menu.</li><li>Choose <b>Add to Home Screen</b>, then tap <b>Add</b>.</li></ol>
<p class="muted">It opens full screen like any other app, and the schedule still shows when you are offline.</p>`;
}
let lastFocus = null;
function renderSheet() {
  const el = $('sheet'), sh = S.sheet;
  let h = '';
  if (sh) { try { h = ({occ: sOcc, off: sOff, elec: sElec, install: sInstall, report: sReport, copy: sCopy, addcal: sAddCal, help: sHelp, setup: sSetup, stamp: sStamp, gnode: sGnode})[sh.kind](sh) || ''; } catch (e) { h = ''; } }
  if (!h) { S.sheet = null; el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; return; }
  el.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="sh-t">${h}</div>`;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  const x = el.querySelector('.x');
  if (x) x.focus({preventScroll: true});
}
function openSheet(sh) {
  const was = !!S.sheet;
  if (!was) lastFocus = document.activeElement;
  S.sheet = sh; renderSheet(); put(SSn, 'hub.ui', S);
  /* One history step per open sheet: Back closes it. A sheet opened from another sheet replaces it on the same step. */
  try { if (S.sheet && !(history.state && history.state.hubSheet)) history.pushState({hubSheet: 1}, ''); } catch (e) {}
  const c = $('sheet').querySelector('.card');
  if (c) c.scrollTop = 0;
}
function closeSheet(fromBack) {
  if (!fromBack && history.state && history.state.hubSheet) { try { history.back(); return; } catch (e) {} }
  S.sheet = null; renderSheet(); put(SSn, 'hub.ui', S); if (lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll: true});
}
window.addEventListener('popstate', e => { if (S.sheet && !(e.state && e.state.hubSheet)) closeSheet(true); });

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
