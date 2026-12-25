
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
