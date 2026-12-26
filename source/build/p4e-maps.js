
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
