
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
  for (const [lv, name, what, offs] of b.rows || []) {
    let people;
    if (MY) {
      const mine = offs.flatMap(k => C.officials.filter(x => x.office === k && isCurrent(x) && mineOff(x)));
      people = mine.length ? mine.map(x => `<button class="lp" data-act="off" data-id="${esc(x.id)}"><span><b>${esc(x.name)}</b><small>${esc(offOf(x).label)}${x.district ? ', ' + esc(dLabel(x)) : ''}</small></span>${ICON.right}</button>`).join('')
        : lv === 'city' && !inCity() ? (MY.via === 'zip' || !MY.place ? `<p class="muted small">Add your street address on the Vote tab to see your ${esc(LOC.city)} council member, if you live in the city.</p>` : `<p class="muted small">You live outside ${esc(LOC.city)}, so your town or the county handles these.</p>`) : '';
    } else people = `<p class="muted small">${offs.map(k => esc(glanceName(k))).join(' \u00b7 ')}</p>`;
    h += `<div class="layer lv-${esc(lv)}"><h4>${esc(name)}</h4><p class="small">${esc(what)}</p>${people}</div>`;
  }
  return h + '</div>' + (MY ? `<p class="muted small">Using ${esc(myLabel())}. Tap a name for contact info.</p>` : `<div class="btns"><a class="btn" href="#vote">${ICON.search}Find the people who represent you</a></div>`);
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
  let h = `<div class="hd"><h2>${esc(C.gov.title || 'How government works')}</h2></div>${C.gov.sub ? `<p class="muted">${esc(C.gov.sub)}</p>` : ''}`;
  const quiz = QUIZ().length > 0, inQuiz = quiz && S.lv === 'quiz';
  h += `<div class="chips lvchips" role="group" aria-label="Level of government">${L.map(l => `<button class="chip" data-act="lv" data-id="${esc(l.id)}" aria-pressed="${!inQuiz && l === cur}">${esc(l.tab)}</button>`).join('')}${quiz ? `<button class="chip" data-act="lv" data-id="quiz" aria-pressed="${inQuiz}">${ICON.check}Quiz</button>` : ''}</div>`;
  if (inQuiz) return h + `<div class="lvhead lv-overview"><h3 class="big">Who chooses whom?</h3><p class="lede">${QUIZ().length} quick questions about who elects, appoints or hires each office. Tap an answer to see if you\u2019re right.</p></div>` + vQuiz();
  h += `<div class="lvhead lv-${esc(cur.id)}"><h3 class="big">${esc(cur.title)}</h3>${cur.intro ? `<p class="lede">${fill(cur.intro)}</p>` : ''}</div>`;
  h += jumpMenu(cur);
  h += (cur.blocks || []).map((b, j) => learnBlock(b, j, cur.id)).join('');
  h += '<div class="btns">' + (LVNAME[cur.id] ? `<button class="btn" data-act="golevel" data-id="${esc(cur.id)}">${ICON.gov}See the ${esc(LVNAME[cur.id])} officials</button>` : '')
    + (nx ? `<button class="btn ghost" data-act="lv" data-id="${esc(nx.id)}">Next: ${esc(nx.tab)}${ICON.right}</button>` : quiz ? `<button class="btn ghost" data-act="lv" data-id="quiz">${ICON.check}Take the quiz</button>` : `<button class="btn ghost" data-act="lv" data-id="${esc(L[0].id)}">Back to the start</button>`) + '</div>';
  h += srcBox((cur.blocks || []).map(b => b && b.src).concat([cur.src]));
  const ck = checkedOn();
  return h + `<p class="note">Names, party counts and next elections come from the Officials and Vote tabs, so they change when those do. The rules come from the state constitution, the city charter and official sources.</p>${ck ? `<p class="checked">${ICON.check}Data last checked ${esc(ck)}</p>` : ''}`;
}
