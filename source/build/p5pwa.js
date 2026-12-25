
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
