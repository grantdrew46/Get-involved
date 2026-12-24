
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
