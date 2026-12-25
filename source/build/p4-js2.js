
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
let ART = null, DL = null, USER = null, CAN = false, saving = false;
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
  $('tools').innerHTML = (CAN ? `<button class="tbtn" data-act="edit" aria-pressed="${S.edit}">${S.edit ? ICON.check + 'Done' : ICON.edit + 'Edit'}</button>` : '') + avatarBtn();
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
   size. Its height goes in --tabsh, so a full-screen map can stop above it. Set up once; it then follows every zoom. */
function keepTabs() {
  if (keepTabs.on) return;
  const bar = $('tabs'), vv = window.visualViewport, root = document.documentElement;
  if (!bar) return;
  keepTabs.on = true;
  let raf = 0;
  const wide = matchMedia('(min-width: 900px)');
  const place = () => {
    raf = 0;
    root.style.setProperty('--tabsh', bar.offsetHeight + 'px');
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
  return h + '</aside></div>';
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
