
/* ---------- Learn: interactive "how it works" maps ----------
   One map per layer. Solid arrows show who chooses whom. Tap a box to see its checks as dashed arrows, a short summary,
   and "Who's in it" for names, parties, time in office and next elections. Facts come from the government guide;
   people and party splits come from the live Officials tab and Settings. */
const V = (who, short, text) => [who, short, text];
const MAPS = {
  overview: {
    title: 'How the layers fit together', sub: 'Each layer has its own leaders, and you vote at every one. Tap a box to see who holds power there, then open its full map.',
    rows: [['federal:3'], ['state:3'], ['county', 'school', 'city']],
    edges: [['federal', 'state', 'U.S. law comes first'], ['state', 'county', 'sets its powers'], ['state', 'school', 'sets school law'], ['state', 'city', 'charter under state law']],
    nodes: {
      federal: {t: 'Federal government', s: 'President, Congress and federal courts', offices: ['president', 'us-senate', 'us-house'], open: 'federal', split: [['U.S. Senate', 'usSenateSplit', 100], ['U.S. House', 'usHouseSplit', 435]], clab: 'Who represents you',
        role: 'Handles national matters: defense, foreign policy, Social Security and federal taxes. The U.S. Constitution and federal law come before state law.',
        powers: [V('state', 'law comes first', 'Federal law and the U.S. Constitution come before state law when they conflict.')]},
      state: {t: 'State of Tennessee', s: 'Governor, General Assembly and state courts', offices: ['governor', 'state-senate', 'state-house'], split: [['TN Senate', 'senateSplit', 33], ['TN House', 'houseSplit', 99]], open: 'state',
        role: 'Writes the laws counties and cities live under, runs state services, and draws the maps for legislative and congressional districts.',
        checks: [V('federal', 'law comes first', 'Federal law and the U.S. Constitution come first.')],
        powers: [V('county', 'sets its powers', 'Counties are arms of the state. Hamilton County needed state lawmakers\u2019 special legislation even to try a mayoral term limit.'), V('city', 'sets charter rules', 'Cities get their charters under state law. Chattanooga amends its charter by council vote and referendum.')]},
      county: {t: 'Hamilton County', s: 'County mayor and commission', offices: ['county-mayor', 'county-commission'], open: 'county',
        role: 'Funds the schools, the jail and the courts, and runs county services for everyone in the county, inside and outside cities.',
        checks: [V('state', 'sets its powers', 'State law decides what the county may do.')],
        powers: [V('school', 'funds', 'The County Commission decides how much local money the schools get.')]},
      school: {t: 'School board', s: 'Runs Hamilton County Schools', offices: ['school-board'], open: 'county',
        role: 'Sets school policy, approves the school budget and hires the superintendent. City schools merged into the county system in 1997, so city residents vote here too.',
        checks: [V('county', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies on the board.')]},
      city: {t: 'City of Chattanooga', s: 'Mayor and City Council', offices: ['city-mayor', 'city-council'], open: 'city',
        role: 'Runs police, fire and public works inside city limits. City residents pay both city and county property taxes.',
        checks: [V('state', 'charter rules', 'The city\u2019s charter works under state law.')]}
    }
  },
  city: {
    title: 'Who chooses whom in Chattanooga', sub: 'City races are nonpartisan. It takes a majority to win; otherwise the top two meet in a runoff about five weeks later.',
    rows: [['voters:3'], ['mayor', '', 'council'], ['depts', 'court', '']],
    edges: [['voters', 'mayor', 'elect citywide'], ['voters', 'court', 'elect, 8-year terms'], ['voters', 'council', 'elect by district'], ['mayor', 'depts', 'appoints heads']],
    nodes: {
      voters: {t: 'City voters', s: 'Only registered voters inside city limits vote in city races', kind: 'voters',
        role: 'City voters elect the mayor, the nine council members and the City Court judges. Charter amendments also go to city voters.',
        powers: [V('mayor', 'elect', 'Elect the mayor citywide every four years.'), V('council', 'elect', 'Elect a council member in each of nine districts.')]},
      mayor: {t: 'Mayor', s: 'Citywide \u00b7 4 years', offices: ['city-mayor'],
        role: 'Runs city departments, proposes the budget, and appoints department heads and many board members.',
        chosen: 'Citywide nonpartisan vote for a four-year term, no more than two in a row.',
        checks: [V('council', 'overrides veto', 'A simple council majority overrides the mayor\u2019s veto.'), V('council', 'passes the budget', 'The council passes the budget and the city tax rate.'), V('voters', 'elect', 'City voters elect the mayor every four years.')],
        powers: [V('council', 'can veto', 'The mayor can veto ordinances. Kelly vetoed a towing-rate increase in December 2022.'), V('depts', 'runs', 'Runs city departments and appoints their heads.')]},
      council: {t: 'City Council', s: '9 districts \u00b7 4 years', offices: ['city-council'],
        role: 'Passes ordinances, the budget and the city tax rate. It picks its own chair and vice chair each year.',
        chosen: 'Nine single-member districts, nonpartisan, four-year terms that run alongside the mayor\u2019s, with no term limits.',
        checks: [V('mayor', 'can veto', 'The mayor can veto ordinances; a simple council majority overrides.'), V('voters', 'elect', 'Voters in each district elect their member.')],
        powers: [V('mayor', 'overrides veto', 'Overrides a veto with a simple majority, and passes the budget and tax rate the mayor proposes.'), V('depts', 'funds', 'Funds city departments through the budget.')]},
      depts: {t: 'City departments', s: 'Police, fire, public works and more', kind: 'staff',
        role: 'Run city services such as police, fire and public works.',
        chosen: 'The mayor appoints department heads.',
        checks: [V('mayor', 'runs', 'The mayor runs them and appoints their heads.'), V('council', 'funds', 'The council funds them in the budget.')]},
      court: {t: 'City Court', s: 'Judges elected \u00b7 8-year terms', kind: 'court',
        role: 'Hears cases under city ordinances, such as traffic tickets.',
        chosen: 'City voters elect its judges to eight-year terms.',
        checks: [V('voters', 'elect', 'City voters elect its judges every eight years.')]}
    }
  },
  county: {
    title: 'Who chooses whom in Hamilton County', sub: 'County races are partisan. Voters also elect the sheriff, trustee, register, clerks and assessor, plus the judges and district attorney.',
    rows: [['voters:3'], ['mayor', 'comm', 'school'], ['depts', 'officers', 'supt'], ['', 'courts', '']],
    edges: [['voters', 'mayor', 'elect'], ['voters', 'comm', 'elect by district'], ['voters', 'school', 'elect by district'], ['mayor', 'depts', 'appoints heads'], ['comm', 'officers', 'fills vacancies'], ['school', 'supt', 'hires']],
    nodes: {
      voters: {t: 'County voters', s: 'Everyone in the county, inside and outside cities', kind: 'voters',
        role: 'County voters elect the county mayor, eleven commissioners, eleven school board members, the county officers, and the judges and district attorney.',
        powers: [V('mayor', 'elect', 'Elect the county mayor every four years.'), V('comm', 'elect', 'Elect a commissioner in each of eleven districts.'), V('school', 'elect', 'Elect a school board member in each of eleven districts.'), V('officers', 'elect', 'Elect the sheriff and other county officers.'), V('courts', 'elect', 'Elect judges and the district attorney to eight-year terms.')]},
      mayor: {t: 'County Mayor', s: 'Countywide \u00b7 4 years', offices: ['county-mayor'],
        role: 'Runs county departments and proposes the county budget.',
        chosen: 'Countywide partisan election for four years, with no term limit. In February 2025 the commission voted 7\u20134 to shelve the mayor\u2019s request for a two-term cap.',
        checks: [V('comm', 'overrides veto', 'The commission can override the mayor\u2019s veto. It overrode Wamp unanimously in November 2022 in a fight over the county attorney.'), V('comm', 'adopts the budget', 'The commission adopts the budget, sets the property tax rate and approves major contracts and appointments.'), V('voters', 'elect', 'Voters elect the mayor every four years.')],
        powers: [V('comm', 'can veto', 'The mayor can veto commission resolutions.'), V('depts', 'runs', 'Runs county departments and appoints their heads.')]},
      comm: {t: 'County Commission', s: '11 districts \u00b7 4 years', offices: ['county-commission'],
        role: 'The county\u2019s legislative body: adopts the budget, sets the property tax rate, funds the schools, and approves major contracts and appointments.',
        chosen: 'Eleven members elected by district in partisan races for four-year terms.',
        checks: [V('mayor', 'can veto', 'The mayor can veto its resolutions; the commission can override.'), V('voters', 'elect', 'Voters in each district elect their commissioner.')],
        powers: [V('mayor', 'overrides veto', 'Overrides vetoes, and adopts the budget the mayor proposes.'), V('school', 'funds', 'Decides how much local money the schools get, and fills school board vacancies.'), V('officers', 'fills vacancies', 'Fills vacancies in county offices.'), V('', 'fills state seats', 'Appoints interim state legislators when a Hamilton County seat opens.')]},
      school: {t: 'School Board', s: '11 districts \u00b7 4 years', offices: ['school-board'],
        role: 'Sets school policy, approves the school budget and hires the superintendent. The district serves over 44,000 students in 79 schools.',
        chosen: 'Eleven members elected by district to staggered four-year terms in partisan races.',
        checks: [V('comm', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies.'), V('voters', 'elect', 'Voters elect each member by district; city residents vote too.')],
        powers: [V('supt', 'hires', 'Hires the superintendent and sets policy.')]},
      depts: {t: 'County departments', s: 'Heads picked by the mayor', kind: 'staff',
        role: 'Run county services such as public works, parks and the health department.',
        chosen: 'The mayor appoints department heads; the commission approves major appointments.',
        checks: [V('mayor', 'runs', 'The mayor runs them and appoints their heads.'), V('comm', 'funds', 'The commission funds them and approves major appointments.')]},
      officers: {t: 'Elected officers', ve: true, s: 'Sheriff, trustee, clerks and more', offices: ['sheriff', 'trustee', 'register', 'county-clerk', 'assessor', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk'],
        role: 'Each runs one office: the sheriff\u2019s office and jail, tax collection, property records, vehicle tags, property values and court records.',
        chosen: 'Each is elected countywide in a partisan race for four years.',
        checks: [V('voters', 'elect', 'Voters elect each one countywide.'), V('comm', 'funds', 'The commission funds their offices and fills a vacancy.')]},
      supt: {t: 'Superintendent', s: 'Hired by the school board', offices: ['superintendent'],
        role: 'Runs Hamilton County Schools day to day and carries out the board\u2019s policies.',
        chosen: 'Hired by the school board.',
        checks: [V('school', 'hires', 'The school board hires the superintendent and sets policy.')]},
      courts: {t: 'Courts and DA', ve: true, s: 'Judges and the DA \u00b7 8-year terms', offices: ['circuit-judge', 'criminal-judge', 'chancellor', 'sessions-judge', 'juvenile-judge', 'district-attorney'], kind: 'court',
        role: 'Judges hear cases; the district attorney prosecutes crimes. Hamilton County is Tennessee\u2019s 11th Judicial District. The chancellors appoint the clerk and master for six years.',
        chosen: 'Voters elect the circuit, chancery, criminal, General Sessions and juvenile judges, the district attorney and the public defender to eight-year terms.',
        checks: [V('voters', 'elect', 'Voters elect them every eight years.'), V('', 'can remove', 'The General Assembly can remove a judge or district attorney with two-thirds of each chamber.')]}
    }
  },
  state: {
    title: 'Voters elect few officials; other branches pick the rest', sub: 'Voters choose the governor, legislators and trial judges directly. The governor, the legislature and the Supreme Court pick nearly everyone else.',
    rows: [['voters:3'], ['gov', '', 'ga'], ['cabinet', 'courts', 'officers'], ['', 'ag', '']],
    edges: [['voters', 'gov', 'elect'], ['voters', 'courts', 'keep or remove (retention vote)'], ['voters', 'ga', 'elect by district'], ['gov', 'cabinet', 'appoints'], ['gov', 'courts', 'appoints'], ['ga', 'courts', 'confirms'], ['ga', 'officers', 'elects'], ['courts', 'ag', 'Supreme Court appoints']],
    nodes: {
      voters: {t: 'Voters', s: 'Also elect trial judges, district attorneys and public defenders (8-year terms)', kind: 'voters',
        role: 'Tennessee voters elect only one statewide executive, the governor, plus their state senator and representative. They keep or remove appellate judges in retention votes.',
        powers: [V('gov', 'elect', 'Elect the governor every four years.'), V('ga', 'elect', 'Elect senators every four years and representatives every two.'), V('courts', 'retention vote', 'Vote yes or no to keep each appellate judge, at the next August election and every eight years.')]},
      gov: {t: 'Governor', s: 'Statewide vote \u00b7 4 years', offices: ['governor'],
        role: 'Runs the executive branch, proposes the state budget, signs or vetoes bills, and appoints department heads and appellate judges.',
        chosen: 'Statewide vote for four years, no more than two terms in a row.',
        checks: [V('ga', 'overrides veto', 'The same simple majority that passes a bill overrides a veto: 50 of 99 House votes and 17 of 33 Senate votes. Tennessee\u2019s governor has one of the weakest vetoes in the country.'), V('ga', 'can impeach', 'The House impeaches and the Senate tries; two-thirds of the Senate must vote to convict.'), V('courts', 'can strike down', 'Courts can strike down state laws and actions that break the constitution.')],
        powers: [V('ga', 'can veto', 'Can veto a bill, or cut spending lines in a budget bill, within 10 days, Sundays excepted. A bill left unsigned becomes law.'), V('cabinet', 'appoints', 'Appoints department heads and can remove them.'), V('courts', 'appoints', 'Appoints Supreme Court and appeals court judges.'), V('ga', 'special session', 'Can call a special session and limit what it may pass.')]},
      ga: {t: 'General Assembly', s: '33 senators \u00b7 99 reps', offices: ['state-senate', 'state-house', 'lt-governor', 'house-speaker'], split: [['Senate', 'senateSplit', 33], ['House', 'houseSplit', 99]],
        role: 'Writes state laws and the budget. A bill needs a majority of all members, 50 House votes and 17 Senate votes, after three readings in each chamber.',
        chosen: 'Voters elect senators to four-year terms and representatives to two-year terms, with no term limits; terms start on Election Day. The Senate elects the lieutenant governor, who is also Speaker of the Senate.',
        checks: [V('gov', 'can veto', 'The governor can veto bills; the General Assembly overrides with a majority of all members.'), V('courts', 'can strike down', 'Courts can strike down a state law. Constitutional challenges go to a three-judge panel (2021 law).'), V('voters', 'elect', 'Voters elect every member.')],
        powers: [V('gov', 'overrides veto', 'Overrides a veto with a majority of all members, and can impeach.'), V('courts', 'confirms', 'Has 60 days to reject a governor\u2019s judicial appointee; if it doesn\u2019t, the judge is confirmed. It can remove a judge or district attorney with two-thirds of each chamber.'), V('officers', 'elects', 'Elects the Secretary of State, Treasurer and Comptroller, both chambers voting together.'), V('voters', 'proposes amendments', 'Proposes constitutional amendments: a majority in one General Assembly, two-thirds in the next, then voters decide.')]},
      cabinet: {t: 'Cabinet', s: 'Department heads', kind: 'staff',
        role: 'Run state departments such as health, education, transportation and safety.',
        chosen: 'Appointed by the governor, who can remove them.',
        checks: [V('gov', 'appoints', 'The governor appoints and can remove them.'), V('ga', 'funds', 'The General Assembly funds their departments and writes the laws they carry out.')]},
      courts: {t: 'Appellate courts', s: '5 justices \u00b7 24 judges', offices: ['tn-supreme-court'], kind: 'court', clab: 'Supreme Court',
        listNote: 'The app lists the five Supreme Court justices; the 24 appeals court judges are listed on tncourts.gov. Judges face yes-or-no retention votes with no party label, so they show as nonpartisan.',
        role: 'The Supreme Court and the two appeals courts hear appeals and decide what the state constitution and laws mean.',
        chosen: 'The governor appoints; the legislature has 60 days to reject; then voters keep or remove each judge in a yes/no retention vote at the next August election and every eight years. No more than two of the five justices may come from the same grand division of the state.',
        checks: [V('gov', 'appoints', 'The governor appoints its judges.'), V('ga', 'confirms', 'The legislature confirms appointees and can remove a judge with two-thirds of each chamber.'), V('voters', 'retention vote', 'Voters keep or remove each judge in retention votes.')],
        powers: [V('ga', 'can strike down', 'Can strike down state laws that break the constitution.'), V('ag', 'appoints', 'The Supreme Court appoints the Attorney General for eight years.')]},
      officers: {t: 'Three officers', s: 'Picked by the legislature', offices: ['secretary-of-state', 'treasurer', 'comptroller'],
        role: 'The Secretary of State oversees elections and business filings, the Treasurer manages the state\u2019s money, and the Comptroller audits state and local governments.',
        chosen: 'Elected by all 132 legislators voting together in a joint convention, where 67 votes wins. The majority party\u2019s caucus picks the nominees beforehand.',
        checks: [V('ga', 'elects', 'The General Assembly elects them, and chooses again when their terms end.')]},
      ag: {t: 'Attorney General', s: '8-year term', offices: ['attorney-general'],
        role: 'The state\u2019s lawyer: defends state laws in court and gives legal opinions.',
        chosen: 'Appointed by the Tennessee Supreme Court for eight years. Tennessee is the only state where the top court picks the attorney general.',
        checks: [V('courts', 'appoints', 'The Supreme Court appoints the Attorney General.')]}
    }
  },
  federal: {
    title: 'Who chooses whom in Washington', sub: 'Tennessee elects two U.S. senators and nine representatives. Federal judges are chosen by the president and the Senate.',
    rows: [['voters:3'], ['pres', '', 'congress'], ['cabinet', 'courts', '']],
    edges: [['voters', 'pres', 'elect (Electoral College)'], ['voters', 'congress', 'elect'], ['pres', 'cabinet', 'appoints'], ['pres', 'courts', 'nominates judges'], ['congress', 'courts', 'Senate confirms']],
    nodes: {
      voters: {t: 'Voters', s: 'Tennessee elects 2 senators and 9 representatives', kind: 'voters',
        role: 'Voters choose presidential electors, two U.S. senators for six-year terms and a U.S. representative for two years. The state legislature draws the congressional map.',
        powers: [V('pres', 'elect', 'Elect the president every four years, through the Electoral College.'), V('congress', 'elect', 'Elect U.S. senators for six years and representatives for two.')]},
      pres: {t: 'President', s: '4 years \u00b7 two terms max', offices: ['president'],
        role: 'Runs the executive branch, commands the military, signs or vetoes bills, and nominates judges and department heads.',
        chosen: 'Elected every four years through the Electoral College; no more than two terms.',
        checks: [V('congress', 'overrides veto', 'Congress can override a veto with two-thirds of each chamber.'), V('congress', 'can impeach', 'The House impeaches; two-thirds of the Senate must vote to convict.'), V('courts', 'can strike down', 'Courts can strike down actions that break the Constitution or the law.')],
        powers: [V('congress', 'can veto', 'Can veto bills.'), V('cabinet', 'appoints', 'Appoints department heads, with Senate confirmation.'), V('courts', 'nominates', 'Nominates federal judges, including Supreme Court justices.')]},
      congress: {t: 'Congress', s: '100 senators, 435 representatives', offices: ['us-senate', 'us-house'], split: [['Senate', 'usSenateSplit', 100], ['House', 'usHouseSplit', 435]],
        role: 'Writes federal laws and the budget, declares war, and approves treaties and appointments through the Senate.',
        chosen: 'Each state elects two senators for six-year terms; representatives serve two years in districts drawn by the states. When a Tennessee Senate seat opens, the governor appoints someone until a special election.',
        checks: [V('pres', 'can veto', 'The president can veto bills; Congress overrides with two-thirds of each chamber.'), V('courts', 'can strike down', 'Courts can strike down laws that break the Constitution.'), V('voters', 'elect', 'Voters elect every member.')],
        powers: [V('pres', 'overrides veto', 'Overrides vetoes with two-thirds of each chamber, and can impeach and remove the president.'), V('courts', 'confirms', 'The Senate confirms federal judges.'), V('cabinet', 'confirms', 'The Senate confirms department heads, and Congress funds their agencies.')]},
      cabinet: {t: 'Cabinet and agencies', s: 'Senate confirms', kind: 'staff',
        role: 'Run federal departments and agencies, from defense to agriculture.',
        chosen: 'Nominated by the president and confirmed by the Senate.',
        checks: [V('pres', 'appoints', 'The president appoints and can remove them.'), V('congress', 'confirms', 'The Senate confirms them, and Congress funds their agencies.')]},
      courts: {t: 'Federal courts', s: '9 justices \u00b7 for life', kind: 'court',
        role: 'Decide cases under the U.S. Constitution and federal law, and can strike down laws that break the Constitution.',
        chosen: 'Nominated by the president and confirmed by the Senate. Judges serve for life during good behavior.',
        checks: [V('pres', 'nominates', 'The president nominates judges.'), V('congress', 'confirms', 'The Senate confirms them, and Congress can impeach and remove a judge.')],
        powers: [V('congress', 'can strike down', 'Can strike down federal laws that break the Constitution.'), V('pres', 'can strike down', 'Can rule a president\u2019s actions unconstitutional.')]}
    }
  }
};
const MAPLV = {overview: 'overview', big: 'overview', city: 'city', county: 'county', state: 'state', federal: 'federal'};

/* Party makeup of a box: from Settings party splits when the app doesn't list every member, otherwise from the officials. */
const PKEYS = ['R', 'D', 'I', 'N', 'U', 'V'];
const PNAME = {R: 'Republican', D: 'Democrat', I: 'Independent', N: 'Nonpartisan', U: 'Party not listed', V: 'Vacant'};
function parseSplit(v) {
  const out = {}, s = String(v || '');
  for (const m of s.matchAll(/(\d+)\s*([RDI])\b/g)) out[m[2]] = (out[m[2]] || 0) + +m[1];
  return Object.keys(out).length ? out : null;
}
function holdersOf(n) {
  return C.officials.filter(x => (n.offices || []).includes(x.office) && (isCurrent(x) || x.vacant));
}
const pkey = x => x.vacant ? 'V' : offOf(x).noParty || x.party === 'N' ? 'N' : x.party || 'U';
function comps(n) {
  if (n.split) {
    const rows = n.split.map(([lab, key, total]) => [lab, parseSplit((C.facts || {})[key]), total]);
    if (rows.some(r => r[1])) return rows;
  }
  const c = {};
  for (const x of holdersOf(n)) { const k = pkey(x); c[k] = (c[k] || 0) + 1; }
  return Object.keys(c).length ? [[n.clab || '', c, 0]] : [];
}
const countText = c => PKEYS.filter(k => c[k]).map(k => k === 'N' ? `${c[k]} nonpartisan` : k === 'U' ? `${c[k]} not listed` : k === 'V' ? `${c[k]} vacant` : `${c[k]} ${k}`).join(' \u00b7 ');
function bar(c) {
  const tot = PKEYS.reduce((s, k) => s + (c[k] || 0), 0) || 1;
  return `<span class="pbar" aria-hidden="true">${PKEYS.filter(k => c[k]).map(k => `<i class="pseg s${k}" style="flex:${c[k]}"></i>`).join('')}</span>`;
}
function compLine(n) {
  const cs = comps(n);
  if (!cs.length) return n.kind === 'voters' ? '<span class="mcomp muted">You</span>' : '';
  return cs.map(([lab, c]) => c ? `<span class="mcomp">${lab ? `<small class="ml">${esc(lab)}</small>` : ''}${bar(c)}<small>${esc(countText(c))}</small></span>` : '').join('');
}

/* The map itself: boxes on a three-column grid; arrows are drawn after layout by drawMaps(). */
function mapBlock(lvId) {
  const id = MAPLV[lvId], M = MAPS[id];
  if (!M) return '';
  const sel = (S.msel || {})[id] || '';
  let h = `<section class="sec gmapsec" aria-label="How it works"><p class="kick">How it works</p><h3 class="mtitle">${esc(M.title)}</h3><p class="muted">${esc(M.sub)}</p>`;
  h += `<p class="small mlegend"><span class="lg solid"></span>Chooses <span class="lg dash"></span>Checks (tap a box)</p>`;
  h += `<div class="gmap" data-map="${esc(id)}"><svg class="gwires" aria-hidden="true"></svg><div class="glabels" aria-hidden="true"></div><div class="ggrid">`;
  M.rows.forEach((row, r) => {
    let col = 1;
    for (const cell of row) {
      const [nid, span] = cell.split(':'), w = +span || 1;
      if (nid) {
        const n = M.nodes[nid];
        h += `<button class="gnode k-${esc(n.kind || 'body')}${sel === nid ? ' on' : ''}${sel && sel !== nid && !related(M, sel, nid) ? ' dim' : ''}" data-act="mnode" data-map="${esc(id)}" data-id="${esc(nid)}" data-n="${esc(nid)}" style="grid-row:${r + 1};grid-column:${col} / span ${w}" aria-pressed="${sel === nid}">${n.ve ? '<span class="vtag">Voters elect</span>' : ''}<b>${esc(n.t)}</b><span class="gs">${esc(n.s)}</span>${compLine(n)}</button>`;
      }
      col += w;
    }
  });
  h += '</div></div>';
  if (sel && M.nodes[sel]) h += mapPanel(id, sel);
  else h += '<p class="note">Tap any box to see what it does, who checks it, and who holds it now.</p>';
  return h + '</section>';
}
const related = (M, a, b) => [...(M.nodes[a].checks || []), ...(M.nodes[a].powers || [])].some(v => v[0] === b);
function mapPanel(id, nid) {
  const M = MAPS[id], n = M.nodes[nid], hs = holdersOf(n).filter(x => !x.vacant);
  const item = (v, dir) => v[0] && M.nodes[v[0]] ? `<button class="chk" data-act="mnode" data-map="${esc(id)}" data-id="${esc(v[0])}"><b>${esc(M.nodes[v[0]].t)}</b> ${esc(v[1])}${ICON.right}<small>${esc(v[2])}</small></button>` : `<p class="chk plain"><small>${esc(v[2])}</small></p>`;
  let h = `<div class="mpanel" aria-live="polite"><div class="hd2"><h4>${esc(n.t)}</h4><button class="tbtn" data-act="mclear" data-map="${esc(id)}" aria-label="Close">${ICON.x}</button></div><p>${esc(n.role)}</p>`;
  if (n.checks && n.checks.length) h += `<h5>Checks on it</h5>` + n.checks.map(v => item(v, 'in')).join('');
  if (n.powers && n.powers.length) h += `<h5>What it checks</h5>` + n.powers.map(v => item(v, 'out')).join('');
  h += `<div class="btns col">`;
  if (n.offices || n.chosen) h += `<button class="btn pri" data-act="gnode" data-map="${esc(id)}" data-id="${esc(nid)}">${ICON.people}${n.offices ? `Who\u2019s in it${hs.length ? ' (' + hs.length + ')' : ''}, and more` : 'More about it'}</button>`;
  if (n.open && id === 'overview') h += `<button class="btn" data-act="lv" data-id="${esc(Object.keys(MAPLV).find(k => MAPLV[k] === n.open && k !== 'big') || n.open)}">${ICON.right}Open the ${esc(n.t)} map</button>`;
  if (n.kind === 'voters') h += `<a class="btn" href="#me">${ICON.pin}Find your districts</a>`;
  return h + '</div></div>';
}

/* Arrows: solid elbows for who chooses whom, dashed curves for the selected box's checks. */
function drawMaps() {
  for (const box of document.querySelectorAll('.gmap')) {
    const M = MAPS[box.dataset.map];
    if (!M) continue;
    const svg = box.querySelector('.gwires'), labs = box.querySelector('.glabels'), R = box.getBoundingClientRect();
    if (!R.width) continue;
    const rect = id => { const el = box.querySelector(`.gnode[data-n="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return {x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height, cx: r.left - R.left + r.width / 2}; };
    let p = '', lab = '';
    const outs = {}, ins = {};
    for (const [a, b] of M.edges) { (outs[a] = outs[a] || []).push(b); (ins[b] = ins[b] || []).push(a); }
    const spread = (r, list, who, other) => { const sorted = list.slice().sort((u, v) => (rect(u) || {cx: 0}).cx - (rect(v) || {cx: 0}).cx), i = sorted.indexOf(other), k = sorted.length; return k < 2 ? null : r.x + r.w * (i + 1) / (k + 1); };
    for (const [a, b, text] of M.edges) {
      const A = rect(a), B = rect(b);
      if (!A || !B) continue;
      let ax = A.cx, bx = B.cx;
      if (Math.abs(A.cx - B.cx) > 2 || (outs[a] || []).length > 1) { const s = spread(A, outs[a], a, b); if (s !== null) ax = A.w > R.width * 0.6 ? B.cx : s; }
      if ((ins[b] || []).length > 1) { const s = spread(B, ins[b], b, a); if (s !== null) bx = s; }
      if (A.w > R.width * 0.6) ax = bx;
      const ay = A.y + A.h, by = B.y, my = ay + Math.max(14, (by - ay) / 2);
      p += Math.abs(ax - bx) < 1 ? `<path d="M${ax} ${ay}V${by - 2}" class="w"/>` : `<path d="M${ax} ${ay}V${my}H${bx}V${by - 2}" class="w"/>`;
      const straight = Math.abs(ax - bx) < 1, lx = straight ? ax : (ax + bx) / 2, ly = straight ? (ay + by) / 2 : my;
      lab += `<span class="wl" style="top:${ly}px;left:${Math.min(Math.max(lx, 52), R.width - 52)}px"><span>${esc(text)}</span></span>`;
    }
    const sel = (S.msel || {})[box.dataset.map];
    if (sel && M.nodes[sel]) {
      const n = M.nodes[sel], S0 = rect(sel), seen = new Set();
      const curve = (P, Q, txt, k, inbound) => {
        if (!P || !Q) return;
        const pc = {x: P.x + P.w / 2, y: P.y + P.h / 2}, qc = {x: Q.x + Q.w / 2, y: Q.y + Q.h / 2};
        const edge = (B, from, to) => { const dx = to.x - from.x, dy = to.y - from.y, tx = dx ? (B.w / 2) / Math.abs(dx) : Infinity, ty = dy ? (B.h / 2) / Math.abs(dy) : Infinity, t = Math.min(tx, ty, 1); return {x: from.x + dx * t, y: from.y + dy * t}; };
        const s = edge(P, pc, qc), e = edge(Q, qc, pc), mx = (s.x + e.x) / 2, my2 = (s.y + e.y) / 2, nx = -(e.y - s.y), ny = e.x - s.x, len = Math.hypot(nx, ny) || 1, off = 46 * k;
        const cx = mx + nx / len * off, cy = my2 + ny / len * off;
        p += `<path d="M${s.x} ${s.y}Q${cx} ${cy} ${e.x} ${e.y}" class="c${inbound ? ' in' : ' out'}"/>`;
        lab += `<span class="cl${inbound ? ' in' : ' out'}" style="top:${(s.y + 2 * cy + e.y) / 4}px;left:${(s.x + 2 * cx + e.x) / 4}px"><span>${esc(txt)}</span></span>`;
      };
      for (const v of n.checks || []) if (v[0] && !seen.has('i' + v[0])) { seen.add('i' + v[0]); curve(rect(v[0]), S0, v[1], -1, true); }
      for (const v of n.powers || []) if (v[0] && !seen.has('o' + v[0])) { seen.add('o' + v[0]); curve(S0, rect(v[0]), v[1], -1); }
    }
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
    svg.innerHTML = `<defs><marker id="ah-${box.dataset.map}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker><marker id="ac-${box.dataset.map}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ac"/></marker></defs>` + p.replace(/class="w"/g, `class="w" marker-end="url(#ah-${box.dataset.map})"`).replace(/class="c( in| out)"/g, (m, d) => `class="c${d}" marker-end="url(#ac-${box.dataset.map})"`);
    labs.innerHTML = lab;
    box.classList.toggle('picked', !!sel);
  }
}
let mapTimer = 0;
window.addEventListener('resize', () => { clearTimeout(mapTimer); mapTimer = setTimeout(drawMaps, 120); });

/* Details for one box: everything in the panel, plus the people in it, their parties, time in office and next election. */
function sGnode(sh) {
  const M = MAPS[sh.map], n = M && M.nodes[sh.id];
  if (!n) return '';
  const lvName = {overview: 'The big picture', city: 'City of Chattanooga', county: 'Hamilton County', state: 'State of Tennessee', federal: 'Federal government'}[sh.map];
  let h = `<div class="shead"><div><p class="kick">${esc(lvName)}</p><h2 id="sh-t">${esc(n.t)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  const cs = comps(n);
  if (cs.length) h += `<div class="mbig">${cs.map(([lab, c, total]) => c ? `<p><b>${esc(lab || 'Right now')}</b>${total ? ` <small>(${total} seats)</small>` : ''}</p>${bar(c)}<p class="small">${PKEYS.filter(k => c[k]).map(k => `<span class="lk"><i class="pseg s${k}"></i>${c[k]} ${esc(PNAME[k] + (c[k] > 1 && k !== 'N' && k !== 'U' && k !== 'V' ? 's' : ''))}</span>`).join(' ')}</p>` : '').join('')}${n.split ? `<p class="muted small">Party totals from the Settings tab${checkedOn() ? ', checked ' + esc(checkedOn()) : ''}.</p>` : ''}</div>`;
  h += `<h3>What it does</h3><p>${esc(n.role)}</p>`;
  if (n.chosen) h += `<h3>How it\u2019s chosen</h3><p>${esc(n.chosen)}</p>`;
  const jump = v => v[0] && M.nodes[v[0]] ? `<button class="chk" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(v[0])}" data-from="${esc(sh.id)}"><b>${esc(M.nodes[v[0]].t)}</b> ${esc(v[1])}${ICON.right}<small>${esc(v[2])}</small></button>` : `<p class="chk plain"><small>${esc(v[2])}</small></p>`;
  if (n.checks && n.checks.length) h += `<h3>Checks on it</h3>${n.checks.map(jump).join('')}`;
  if (n.powers && n.powers.length) h += `<h3>What it checks</h3>${n.powers.map(jump).join('')}`;
  if (n.offices) {
    const hs = holdersOf(n).sort((a, b) => PKEYS.indexOf(pkey(a)) - PKEYS.indexOf(pkey(b)) || (a.district || '').localeCompare(b.district || '', undefined, {numeric: true}));
    h += `<h3>Who\u2019s in it now</h3>`;
    if (n.split) h += `<p class="muted small">The app lists the members who represent Hamilton County. The bars above count every seat.</p>`;
    if (n.listNote) h += `<p class="muted small">${esc(n.listNote)}</p>`;
    if (!hs.length) h += '<p class="muted">No one is listed yet.</p>';
    for (const k of PKEYS) {
      const g = hs.filter(x => pkey(x) === k);
      if (!g.length) continue;
      h += `<p class="pgh"><i class="pseg s${k}"></i>${esc(PNAME[k])} <small>(${g.length})</small></p>`;
      h += g.map(x => { const nl = x.vacant ? null : nextLine(x); return `<button class="mrow" data-act="off" data-id="${esc(x.id)}" data-from="${esc(sh.map + '|' + sh.id)}"><span><b>${esc(x.name)}</b><small>${esc(offOf(x).label + (x.district ? ', ' + dLabel(x) : '') + (x.title ? ' \u00b7 ' + x.title : ''))}</small><small>${esc([x.since ? 'In office since ' + x.since : '', nl ? nl[0] + ': ' + nl[1] : ''].filter(Boolean).join(' \u00b7 ') || (x.vacant ? x.note : ''))}</small></span>${ICON.right}</button>`; }).join('');
    }
  }
  h += `<div class="foot">${sh.from && M.nodes[sh.from] ? `<button class="btn ghost" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(sh.from)}">${ICON.left}Back to ${esc(M.nodes[sh.from].t)}</button>` : ''}<button class="btn ghost" data-act="close">Close</button></div>`;
  return h;
}
