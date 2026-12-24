
/* ---------- Learn: interactive "how it works" maps ----------
   One structure map per layer, drawn like the guide's chart of state government: boxes for each player, solid arrows
   for who chooses whom, and each box's checks as dashed arrows when you tap it. The big picture shows every layer's
   leader, lawmakers and courts; tap one to open it in its own layer's map. Facts come from the government guide and
   official sources; people and party splits come from the live Officials tab and Settings. */
const V = (who, short, text) => [who, short, text];
const MAPS = {
  overview: {
    title: 'How the layers fit together',
    sub: 'Each layer splits power between a leader who runs it, a body that writes its laws, and courts. Tap any piece to open it in its own map.',
    rows: [['federal:3'], ['state:3'], ['county', 'school', 'city']],
    edges: [['federal', 'state', 'U.S. law comes first'], ['state', 'county', 'sets its powers'], ['state', 'school', 'sets school law'], ['state', 'city', 'charter under state law']],
    nodes: {
      federal: {t: 'Federal government', ab: 'Federal', s: 'Laws for the whole country', offices: ['president', 'vice-president', 'us-senate', 'us-house', 'us-supreme-court'], open: 'federal',
        chips: [['pres', 'President'], ['senate', 'Senate'], ['house', 'House'], ['scotus', 'Supreme Court']],
        role: 'Handles national matters: defense, foreign policy, Social Security and federal taxes. The U.S. Constitution and federal law come before state law.',
        powers: [V('state', 'law comes first', 'Federal law and the U.S. Constitution come before state law when they conflict.')]},
      state: {t: 'State of Tennessee', ab: 'State', s: 'State laws, the state budget and courts', offices: ['governor', 'state-senate', 'state-house', 'tn-supreme-court'], open: 'state',
        chips: [['gov', 'Governor'], ['ga', 'General Assembly'], ['courts', 'Courts']],
        role: 'Writes the laws counties and cities live under, runs state services, and draws the maps for legislative and congressional districts.',
        checks: [V('federal', 'law comes first', 'Federal law and the U.S. Constitution come first.')],
        powers: [V('county', 'sets its powers', 'Counties are arms of the state. Hamilton County needed state lawmakers\u2019 special legislation even to try a mayoral term limit.'), V('city', 'sets charter rules', 'Cities get their charters under state law. Chattanooga amends its charter by council vote and referendum.')]},
      county: {t: 'Hamilton County', ab: 'County', s: 'County services, the jail and courts', offices: ['county-mayor', 'county-commission'], open: 'county',
        chips: [['mayor', 'Mayor'], ['comm', 'Commission'], ['courts', 'Courts']],
        role: 'Funds the schools, the jail and the courts, and runs county services for everyone in the county, inside and outside cities.',
        checks: [V('state', 'sets its powers', 'State law decides what the county may do.')],
        powers: [V('school', 'funds', 'The County Commission decides how much local money the schools get.')]},
      school: {t: 'Schools', ab: 'Schools', s: 'Hamilton County Schools', offices: ['school-board', 'superintendent'], open: 'county',
        chips: [['school', 'School board'], ['supt', 'Superintendent']],
        role: 'The school board sets policy, approves the school budget and hires the superintendent. City schools merged into the county system in 1997, so city residents vote here too.',
        checks: [V('county', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies on the board.')]},
      city: {t: 'City of Chattanooga', ab: 'City', s: 'Police, fire and city streets', offices: ['city-mayor', 'city-council', 'city-judge'], open: 'city',
        chips: [['mayor', 'Mayor'], ['council', 'Council'], ['court', 'City Court']],
        role: 'Runs police, fire and public works inside city limits. City residents pay both city and county property taxes.',
        checks: [V('state', 'charter rules', 'The city\u2019s charter works under state law.')]}
    }
  },
  city: {
    title: 'A strong mayor runs the city; the council writes its laws',
    sub: 'City races are nonpartisan, and it takes a majority to win. The council confirms the mayor\u2019s department heads and board members.',
    rows: [['voters:3'], ['mayor', '', 'council'], ['team', 'court', 'atty']],
    edges: [['voters', 'mayor', 'elect citywide'], ['voters', 'court', 'elect, 8-year term'], ['voters', 'council', 'elect by district'], ['mayor', 'team', 'appoints'], ['council', 'atty', 'picks with the mayor']],
    nodes: {
      voters: {t: 'City voters', s: ['Only residents inside city limits vote', 'Runoff if no one wins a majority'], kind: 'voters',
        role: 'City voters elect the mayor, the nine council members and the City Court judge. Charter amendments also go to city voters, as in March 2025.',
        powers: [V('mayor', 'elect', 'Elect the mayor citywide every four years.'), V('council', 'elect', 'Elect a council member in each of nine districts.'), V('court', 'elect', 'Elect the City Court judge every eight years.')]},
      mayor: {t: 'Mayor', s: ['Citywide vote, 4 years', 'Two terms in a row max'], offices: ['city-mayor'],
        role: 'Runs city government, proposes the budget, can veto ordinances, and appoints department heads, the police and fire chiefs, and many board members. The charter has each new mayor reorganize the departments within 60 days of taking office.',
        chosen: 'Citywide nonpartisan vote for a four-year term, no more than two in a row.',
        checks: [V('council', 'overrides veto', 'A council majority can override the mayor\u2019s veto.'), V('council', 'confirms picks', 'The council must confirm department heads, the police and fire chiefs, and board members.'), V('voters', 'elect', 'City voters elect the mayor every four years.')],
        powers: [V('council', 'can veto', 'Can veto ordinances. Mayor Kelly vetoed a towing-rate increase in December 2022.'), V('team', 'appoints', 'Appoints department heads, the police and fire chiefs, and board members, subject to council confirmation.'), V('atty', 'picks with council', 'Picks the city attorney jointly with the council.')]},
      council: {t: 'City Council', ab: 'Council', s: ['9 districts, 4 years', 'Picks its chair each year'], offices: ['city-council'],
        role: 'Passes ordinances, the budget and the city tax rate, votes on zoning inside the city, and confirms the mayor\u2019s appointees. Five of nine votes pass a measure.',
        chosen: 'Nine single-member districts, nonpartisan, four-year terms that run alongside the mayor\u2019s, with no term limits.',
        checks: [V('mayor', 'can veto', 'The mayor can veto ordinances; a council majority overrides.'), V('voters', 'elect', 'Voters in each district elect their member.')],
        powers: [V('mayor', 'overrides veto', 'Overrides a veto with a majority, and passes the budget and tax rate the mayor proposes.'), V('team', 'confirms', 'Confirms or rejects department heads, the police and fire chiefs, and board members, and funds every department.'), V('atty', 'picks with mayor', 'Picks the city attorney jointly with the mayor.')]},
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
    sub: 'Voters elect the mayor, the commission, the school board, the county officers and the judges. Most county races are partisan.',
    rows: [['voters:3'], ['mayor', 'comm', 'school'], ['depts', 'officers', 'supt'], ['', 'courts', 'ecomm'], ['', 'clerk', '']],
    edges: [['voters', 'mayor', 'elect countywide'], ['voters', 'comm', 'elect by district'], ['voters', 'school', 'elect by district'], ['mayor', 'depts', 'appoints'], ['comm', 'depts', 'confirms'], ['comm', 'officers', 'fills vacancies'], ['school', 'supt', 'hires'], ['courts', 'clerk', 'chancellors appoint']],
    nodes: {
      voters: {t: 'County voters', s: 'Also elect the sheriff, trustee, register, clerks and assessor (4-year terms)', kind: 'voters',
        role: 'County voters, inside and outside the cities, elect the county mayor, eleven commissioners, eleven school board members, the county officers, and the judges, district attorney and public defender.',
        powers: [V('mayor', 'elect', 'Elect the county mayor every four years.'), V('comm', 'elect', 'Elect a commissioner in each of eleven districts.'), V('school', 'elect', 'Elect a school board member in each of eleven districts.'), V('officers', 'elect', 'Elect the sheriff and other county officers.'), V('courts', 'elect', 'Elect judges, the district attorney and the public defender to eight-year terms.')]},
      mayor: {t: 'County Mayor', ab: 'Mayor', s: ['Countywide vote, 4 years', 'No term limit'], offices: ['county-mayor'],
        role: 'Runs county government and its departments, proposes the budget, and can veto commission resolutions.',
        chosen: 'Countywide partisan election for four years, with no term limit. In February 2025 the commission voted 7\u20134 to shelve the mayor\u2019s request for a two-term cap.',
        checks: [V('comm', 'overrides veto', 'The commission can override the mayor\u2019s veto. It overrode Wamp unanimously in November 2022 in a fight over the county attorney.'), V('comm', 'adopts the budget', 'The commission adopts the budget, sets the property tax rate and approves major contracts and appointments.'), V('voters', 'elect', 'Voters elect the mayor every four years.')],
        powers: [V('comm', 'can veto', 'Can veto commission resolutions.'), V('depts', 'appoints', 'Appoints department administrators and the county attorney; the commission confirms them.')]},
      comm: {t: 'County Commission', ab: 'Commission', s: ['11 districts, 4 years', 'Picks its own chair'], offices: ['county-commission'],
        role: 'The county\u2019s legislative body: adopts the budget, sets the property tax rate, funds the schools, the jail and the courts, and approves major contracts and appointments.',
        chosen: 'Eleven members elected by district in partisan races for four-year terms. The commission elects its own chair.',
        checks: [V('mayor', 'can veto', 'The mayor can veto its resolutions; the commission can override.'), V('voters', 'elect', 'Voters in each district elect their commissioner.')],
        powers: [V('mayor', 'overrides veto', 'Overrides vetoes, and adopts the budget the mayor proposes.'), V('depts', 'confirms', 'Confirms the mayor\u2019s department administrators and county attorney, and funds every department.'), V('school', 'funds', 'Decides how much local money the schools get, and fills school board vacancies.'), V('officers', 'fills vacancies', 'Funds their offices and fills a vacancy until the next election.'), V('courts', 'funds', 'Pays for the courts and the jail.'), V('', 'fills state seats', 'Appoints an interim state legislator when a Hamilton County seat opens.')]},
      school: {t: 'School Board', ab: 'School board', s: ['11 districts, 4 years', 'Partisan races'], offices: ['school-board'],
        role: 'Sets school policy, approves the school budget and hires the superintendent. The district serves over 44,000 students in 79 schools.',
        chosen: 'Eleven members elected by district to staggered four-year terms in partisan races. City residents vote too.',
        checks: [V('comm', 'funds', 'The County Commission decides how much local money the schools get, and fills vacancies.'), V('voters', 'elect', 'Voters elect each member by district.')],
        powers: [V('supt', 'hires', 'Hires the superintendent and sets policy.')]},
      depts: {t: 'Departments', s: ['Heads and the county attorney', 'Commission confirms them'], kind: 'staff',
        role: 'Run county services such as public works, parks, and health and social services. The county attorney gives the county legal advice.',
        chosen: 'The mayor appoints department administrators and the county attorney, and the commission votes to confirm them.',
        checks: [V('mayor', 'appoints', 'The mayor appoints department heads and runs the departments.'), V('comm', 'confirms', 'The commission confirms the appointments and funds the departments.')]},
      officers: {t: 'Elected officers', tag: 'Voters elect', s: 'Sheriff, trustee, clerks, register and assessor', offices: ['sheriff', 'trustee', 'register', 'county-clerk', 'assessor', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk'],
        role: 'Each runs one office: the sheriff\u2019s office and jail, tax collection, property records, vehicle tags, property values and court records.',
        chosen: 'Each is elected countywide in a partisan race for four years.',
        checks: [V('voters', 'elect', 'Voters elect each one countywide.'), V('comm', 'funds', 'The commission funds their offices and fills a vacancy.')]},
      supt: {t: 'Superintendent', s: 'Runs the schools day to day', offices: ['superintendent'],
        role: 'Runs Hamilton County Schools day to day and carries out the board\u2019s policies.',
        chosen: 'Hired by the school board.',
        checks: [V('school', 'hires', 'The school board hires the superintendent and sets policy.')]},
      courts: {t: 'Courts', ab: 'Chancellors', tag: 'Voters elect', s: ['Judges, DA and public defender', '8-year terms'], offices: ['circuit-judge', 'criminal-judge', 'chancellor', 'sessions-judge', 'juvenile-judge', 'district-attorney'], kind: 'court',
        role: 'Judges hear cases; the district attorney prosecutes crimes and the public defender represents people who can\u2019t afford a lawyer. Hamilton County is Tennessee\u2019s 11th Judicial District.',
        chosen: 'Voters elect the circuit, chancery, criminal, General Sessions and juvenile judges, the district attorney and the public defender to eight-year terms. General Sessions races carry no party label.',
        checks: [V('voters', 'elect', 'Voters elect them every eight years.'), V('comm', 'funds', 'The county pays for the courts.'), V('', 'can remove', 'The General Assembly can remove a judge or district attorney with two-thirds of each chamber.')],
        powers: [V('clerk', 'appoint', 'The chancellors appoint the clerk and master for six years.')]},
      ecomm: {t: 'Election Commission', tag: 'State picks', s: ['5 members', 'Runs every election here'], kind: 'staff',
        role: 'Runs every election in the county, federal, state and city races included: polling places, early voting, counting and results.',
        chosen: 'Appointed by the State Election Commission, whose seven members the General Assembly elects.',
        checks: [V('', 'state picks', 'The State Election Commission appoints its five members.')]},
      clerk: {t: 'Clerk and Master', s: ['Chancery Court\u2019s clerk', '6-year term'], kind: 'staff',
        role: 'Keeps the records and runs the clerk\u2019s office for Chancery Court.',
        chosen: 'Appointed by the chancellors, the Chancery Court judges, for six years.',
        checks: [V('courts', 'appoints', 'The chancellors appoint the clerk and master for six years.')]}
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
      gov: {t: 'Governor', s: ['Statewide vote, 4 years', 'Two terms in a row max'], offices: ['governor'],
        role: 'Runs the executive branch, proposes the state budget, signs or vetoes bills, and appoints department heads and appellate judges.',
        chosen: 'Statewide vote for four years, no more than two terms in a row.',
        checks: [V('ga', 'overrides veto', 'The same simple majority that passes a bill overrides a veto: 50 of 99 House votes and 17 of 33 Senate votes. Tennessee\u2019s governor has one of the weakest vetoes in the country.'), V('ga', 'can impeach', 'The House impeaches and the Senate tries; two-thirds of the Senate must vote to convict.'), V('courts', 'can strike down', 'Courts can strike down state laws and actions that break the constitution.'), V('voters', 'elect', 'Voters elect the governor every four years.')],
        powers: [V('ga', 'can veto', 'Can veto a bill, or cut spending lines in a budget bill, within 10 days, Sundays excepted. A bill left unsigned becomes law.'), V('cabinet', 'appoints', 'Appoints department heads and can remove them.'), V('courts', 'appoints', 'Appoints Supreme Court and appeals court judges.'), V('ga', 'special session', 'Can call a special session and limit what it may pass.')]},
      ga: {t: 'General Assembly', ab: 'Legislature', s: ['33 senators, 99 reps', 'Senate picks Lt. Gov.'], offices: ['state-senate', 'state-house', 'lt-governor', 'house-speaker'], split: [['Senate', 'senateSplit', 33], ['House', 'houseSplit', 99]],
        role: 'Writes state laws and the budget. A bill needs a majority of all members, 50 House votes and 17 Senate votes, after three readings in each chamber.',
        chosen: 'Voters elect senators to four-year terms and representatives to two-year terms, with no term limits; terms start on Election Day. The Senate elects the lieutenant governor, who is also Speaker of the Senate.',
        checks: [V('gov', 'can veto', 'The governor can veto bills; the General Assembly overrides with a majority of all members.'), V('courts', 'can strike down', 'Courts can strike down a state law. Constitutional challenges go to a three-judge panel (2021 law).'), V('voters', 'elect', 'Voters elect every member.')],
        powers: [V('gov', 'overrides veto', 'Overrides a veto with a majority of all members, and can impeach.'), V('courts', 'confirms', 'Has 60 days to reject a governor\u2019s judicial appointee; if it doesn\u2019t, the judge is confirmed. It can remove a judge or district attorney with two-thirds of each chamber.'), V('officers', 'elects', 'Elects the Secretary of State, Treasurer and Comptroller, both chambers voting together.'), V('voters', 'proposes amendments', 'Proposes constitutional amendments: a majority in one General Assembly, two-thirds in the next, then voters decide.')]},
      cabinet: {t: 'Cabinet', s: ['Department heads', 'Governor can remove them'], kind: 'staff',
        role: 'Run state departments such as health, education, transportation and safety. There are about two dozen commissioners.',
        chosen: 'Appointed by the governor, who can remove them.',
        checks: [V('gov', 'appoints', 'The governor appoints and can remove them.'), V('ga', 'funds', 'The General Assembly funds their departments and writes the laws they carry out.')]},
      courts: {t: 'Appellate courts', ab: 'Supreme Court', s: ['5 justices, 24 judges', '8-year terms'], offices: ['tn-supreme-court'], kind: 'court', by: 'governor', clab: 'Named by',
        listNote: 'The app lists the five Supreme Court justices; the 24 appeals court judges are listed on tncourts.gov. Judges have no party, so the bars show the party of the governor who appointed each.',
        role: 'The Supreme Court and the two appeals courts hear appeals and decide what the state constitution and laws mean.',
        chosen: 'The governor appoints; the legislature has 60 days to reject; then voters keep or remove each judge in a yes/no retention vote at the next August election and every eight years. No more than two of the five justices may come from the same grand division of the state.',
        checks: [V('gov', 'appoints', 'The governor appoints its judges.'), V('ga', 'confirms', 'The legislature confirms appointees and can remove a judge with two-thirds of each chamber.'), V('voters', 'retention vote', 'Voters keep or remove each judge in retention votes.')],
        powers: [V('ga', 'can strike down', 'Can strike down state laws that break the constitution.'), V('ag', 'appoints', 'The Supreme Court appoints the Attorney General for eight years.')]},
      officers: {t: 'Three officers', s: ['Secretary of State: 4 yrs', 'Treasurer: 2 yrs', 'Comptroller: 2 yrs'], offices: ['secretary-of-state', 'treasurer', 'comptroller'],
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
    title: 'Three branches share power in Washington',
    sub: 'Congress makes the laws, the president carries them out, and the courts decide what they mean. Each branch can check the other two.',
    rows: [['voters:3'], ['leg', 'exec', 'jud']],
    edges: [['voters', 'leg', 'elect'], ['voters', 'exec', 'elect']],
    nodes: {
      voters: {t: 'Voters', s: ['Elect Congress and the president', 'Tennessee: 11 electoral votes, 2 senators, 9 representatives'], kind: 'voters',
        role: 'Tennessee voters choose 11 presidential electors, two U.S. senators for six-year terms and a U.S. representative every two years. The state legislature draws the congressional map. Federal judges are not elected.',
        powers: [V('leg', 'elect', 'Elect two senators statewide for six-year terms and a representative in each district every two years.'), V('exec', 'elect', 'Elect the president and vice president every four years through the Electoral College; it takes 270 of 538 electoral votes to win.')]},
      leg: {t: 'Legislative branch', ab: 'Congress', s: ['Congress makes the laws'], sub: ['senate', 'house', 'speaker'], kind: 'branch', offices: ['us-senate', 'us-house'],
        role: 'Congress writes federal laws, sets taxes and the budget, declares war, and can impeach and remove federal officials. A bill becomes law only if the Senate and the House both pass it.',
        chosen: 'Voters elect every member: two senators per state for six-year terms, and 435 representatives in districts for two-year terms.',
        checks: [V('exec', 'can veto', 'The president can veto bills Congress passes; it takes two-thirds of both chambers to override.'), V('jud', 'can strike down', 'Federal courts can strike down laws that break the Constitution.'), V('voters', 'elect', 'Voters elect every member of Congress.')],
        powers: [V('exec', 'override, impeach, fund', 'Congress can override a veto with two-thirds of both chambers, controls the budget, and can impeach and remove the president. The Senate confirms the president\u2019s nominees.'), V('jud', 'confirm, impeach, set size', 'The Senate confirms judges; Congress can impeach and remove them, and decides how many judges and courts there are.')]},
      exec: {t: 'Executive branch', ab: 'President', s: ['The president carries out the laws'], sub: ['pres', 'vp', 'cabinet'], kind: 'branch', offices: ['president', 'vice-president'],
        role: 'The president, the vice president and the federal departments carry out and enforce federal law, run the military and handle foreign policy.',
        chosen: 'The president and vice president are elected together every four years through the Electoral College. Department heads are appointed.',
        checks: [V('leg', 'override, impeach, fund', 'Congress can override a veto with two-thirds of both chambers, controls the budget, and can impeach and remove the president.'), V('jud', 'can rule against', 'Courts can rule a president\u2019s actions unconstitutional or illegal.'), V('voters', 'elect', 'Voters elect the president and vice president every four years.')],
        powers: [V('leg', 'can veto', 'The president can veto bills Congress passes.'), V('jud', 'nominates, pardons', 'The president nominates every federal judge and can pardon people for federal crimes.')]},
      jud: {t: 'Judicial branch', ab: 'Courts', s: ['The courts decide what laws mean', 'Appointed, not elected'], sub: ['scotus', 'appeals', 'district'], kind: 'branch', offices: ['us-supreme-court'], by: 'president',
        role: 'Federal courts decide cases under the Constitution and federal law, and can strike down laws and actions that break the Constitution.',
        chosen: 'The president nominates federal judges and the Senate confirms them. They serve for life during good behavior.',
        checks: [V('exec', 'nominates, pardons', 'The president nominates every federal judge and can pardon people for federal crimes.'), V('leg', 'confirm, impeach, set size', 'The Senate confirms judges; Congress can impeach and remove them, and decides how many judges and courts there are.')],
        powers: [V('leg', 'can strike down', 'Courts can strike down laws Congress passes when they break the Constitution.'), V('exec', 'can rule against', 'Courts can rule a president\u2019s actions unconstitutional or illegal.')]},
      senate: {t: 'Senate', s: ['100 senators, 2 per state', '6-year terms'], offices: ['us-senate'], split: [['', 'usSenateSplit', 100]], clab: 'Tennessee\u2019s 2',
        role: 'Passes laws with the House, confirms the president\u2019s nominees, approves treaties by a two-thirds vote, and holds impeachment trials.',
        chosen: 'Each state elects two senators to six-year terms; about a third of the seats are up every two years. The vice president presides. When a Tennessee seat opens, the governor appoints a senator who serves until the next regular November election.',
        checks: [V('pres', 'can veto', 'The president can veto its bills; two-thirds of both chambers override.'), V('house', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('scotus', 'can strike down', 'The Supreme Court can strike down laws that break the Constitution.'), V('vp', 'breaks ties', 'The vice president presides over the Senate and casts the deciding vote in a tie.'), V('voters', 'elect', 'Tennessee voters elect both senators statewide.')],
        powers: [V('pres', 'tries impeachment', 'After a House impeachment, the Senate holds the trial; two-thirds convicts and removes.'), V('cabinet', 'confirms', 'Confirms or rejects department heads and other top officials.'), V('scotus', 'confirms', 'Confirms or rejects Supreme Court justices.'), V('appeals', 'confirms', 'Confirms or rejects appeals court judges.'), V('district', 'confirms', 'Confirms or rejects district judges.')]},
      house: {t: 'House', s: ['435 seats by population', '2-year terms'], offices: ['us-house'], split: [['', 'usHouseSplit', 435]], clab: 'Your district',
        role: 'Passes laws with the Senate, starts every tax bill, and can impeach federal officials by a simple majority.',
        chosen: 'Seats are divided among the states by population; Tennessee has nine, in districts drawn by the legislature. Members serve two-year terms. An open seat is filled by special election, not appointment.',
        checks: [V('pres', 'can veto', 'The president can veto its bills; two-thirds of both chambers override.'), V('senate', 'must agree', 'A bill becomes law only if both chambers pass it.'), V('scotus', 'can strike down', 'The Supreme Court can strike down laws that break the Constitution.'), V('voters', 'elect', 'Voters in each district elect a representative every two years.')],
        powers: [V('pres', 'can impeach', 'Impeaches the president or other federal officials by a simple majority.'), V('cabinet', 'funds', 'Starts every tax bill and, with the Senate, funds every department.'), V('speaker', 'elects', 'Elects the Speaker when each new Congress meets.')]},
      speaker: {t: 'Speaker of the House', s: ['Elected by the House', 'Second in line for president'],
        role: 'Presides over the House, sets its agenda and decides which bills come to a vote. The Speaker is second in line to become president, after the vice president.',
        chosen: 'Elected by the full House when each new Congress meets in January of odd-numbered years; the House can also vote to remove a Speaker.',
        checks: [V('house', 'elects', 'The House elects the Speaker and can vote to remove one.')]},
      pres: {t: 'President', s: ['4 years, two terms max', 'Commands the military'], offices: ['president'],
        role: 'Runs the executive branch, commands the military, signs or vetoes bills, makes treaties with the Senate\u2019s approval, and nominates judges, ambassadors and department heads.',
        chosen: 'Elected every four years through the Electoral College, on a ticket with the vice president. The 22nd Amendment allows no more than two terms.',
        checks: [V('house', 'can impeach', 'The House can impeach the president with a simple majority.'), V('senate', 'tries impeachment', 'The Senate holds the trial; two-thirds must vote to convict and remove.'), V('scotus', 'can rule against', 'The Supreme Court can rule a president\u2019s actions unconstitutional or illegal.'), V('voters', 'elect', 'Voters choose the president every four years, through the Electoral College.')],
        powers: [V('house', 'can veto', 'Can veto any bill; overriding takes two-thirds of the House and the Senate.'), V('senate', 'can veto', 'Can veto any bill; overriding takes two-thirds of the Senate and the House.'), V('cabinet', 'appoints', 'Appoints department heads, with the Senate\u2019s approval, and can remove them.'), V('scotus', 'nominates', 'Nominates Supreme Court justices.'), V('appeals', 'nominates', 'Nominates appeals court judges.'), V('district', 'nominates, pardons', 'Nominates district judges, and can pardon people for federal crimes.')]},
      vp: {t: 'Vice President', s: ['Elected with the president', 'Breaks Senate ties'], offices: ['vice-president'],
        role: 'Presides over the Senate and casts the deciding vote in a tie, and is first in line to become president.',
        chosen: 'Elected on the same ticket as the president, every four years.',
        checks: [V('voters', 'elect', 'Elected with the president every four years.')],
        powers: [V('senate', 'breaks ties', 'Presides over the Senate and casts the deciding vote in a tie.')]},
      cabinet: {t: 'Cabinet', s: ['Department heads', 'Senate confirms them'], kind: 'staff',
        role: 'Run the executive departments, from Defense to Agriculture, and carry out federal law.',
        chosen: 'Nominated by the president and confirmed by the Senate; they serve at the president\u2019s pleasure.',
        checks: [V('pres', 'appoints', 'The president appoints and can remove them.'), V('senate', 'confirms', 'The Senate must confirm them.'), V('house', 'funds', 'Congress funds their departments and can impeach officials.')]},
      scotus: {t: 'Supreme Court', s: ['9 justices, serve for life', 'Final word on the Constitution'], offices: ['us-supreme-court'], kind: 'court', by: 'president', clab: 'Named by',
        listNote: 'Judges have no party, so the bars show the party of the president who nominated each justice.',
        role: 'The nation\u2019s highest court. It takes appeals from the lower federal courts and from state supreme courts on federal questions. Its rulings on federal law bind every other court.',
        chosen: 'The president nominates and the Senate confirms. Justices serve for life during good behavior; Congress can remove one only by impeachment.',
        checks: [V('pres', 'nominates', 'The president nominates every justice.'), V('senate', 'confirms', 'The Senate confirms or rejects them.'), V('house', 'can impeach', 'The House can impeach a justice; the Senate holds the trial.')],
        powers: [V('house', 'can strike down', 'Can strike down laws Congress passes when they break the Constitution.'), V('senate', 'can strike down', 'Can strike down laws Congress passes when they break the Constitution.'), V('pres', 'can rule against', 'Can rule a president\u2019s actions unconstitutional or illegal.'), V('appeals', 'can overturn', 'Can review and overturn decisions of the courts of appeals.')]},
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
function comps(n) {
  if (n.split) {
    const rows = n.split.map(([lab, key, total]) => [lab, parseSplit((C.facts || {})[key]), total]);
    if (rows.some(r => r[1])) return rows;
  }
  const c = {};
  for (const x of holdersOf(n)) { const k = pkey(x, n); c[k] = (c[k] || 0) + 1; }
  return Object.keys(c).length ? [[n.clab || '', c, 0]] : [];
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
  if (!cs.length) return n.kind === 'voters' ? '<span class="mcomp muted">You</span>' : '';
  return cs.map(([lab, c]) => c ? `<span class="mcomp">${lab ? `<small class="ml">${esc(lab)}</small>` : ''}${bar(c)}<small>${esc(countText(c))}</small></span>` : '').join('');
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
const parentOf = (M, nid) => Object.keys(M.nodes).find(k => (M.nodes[k].sub || []).includes(nid));
/* Dim a box that has nothing to do with the tapped one. A branch and its own parts stay lit together. */
const dimmed = (M, sel, nid) => { if (!sel || sel === nid) return false; const p = parentOf(M, nid); return !related(M, sel, nid) && p !== sel && parentOf(M, sel) !== nid && !(p && related(M, sel, p)); };
/* A piece of a layer, shown inside the big picture: its name and party bar; tapping it opens that layer's map. */
function chipHtml(lv, nid, label) {
  const n = MAPS[lv] && MAPS[lv].nodes[nid];
  if (!n) return '';
  return `<button class="gchip" data-act="mjump" data-map="${esc(lv)}" data-lv="${esc(lv)}" data-id="${esc(nid)}"><b>${esc(label)}</b>${compLine(n)}</button>`;
}

/* The map itself: boxes on a three-column grid; arrows are drawn after layout by drawMaps(). */
function mapBlock(lvId) {
  const id = MAPLV[lvId], M = MAPS[id];
  if (!M) return '';
  const sel = (S.msel || {})[id] || '';
  let h = `<section class="sec gmapsec" aria-label="How it works"><p class="kick">How it works</p><h3 class="mtitle">${esc(M.title)}</h3><p class="muted">${esc(M.sub)}</p>`;
  h += `<p class="small mlegend"><span><span class="lg solid"></span> Chooses</span><span>Tap a box to see <span class="rtag in">checks on it</span> and <span class="rtag out">what it checks</span></span></p>`;
  h += `<div class="gmap" data-map="${esc(id)}"><svg class="gwires" aria-hidden="true"></svg><div class="glabels" aria-hidden="true"></div><div class="ggrid">`;
  M.rows.forEach((row, r) => {
    let col = 1;
    for (const cell of row) {
      const [nid, span] = cell.split(':'), w = +span || 1;
      if (nid) {
        const n = M.nodes[nid], pos = `grid-row:${r + 1};grid-column:${col} / span ${w}`;
        const cls = k => `gnode k-${esc(M.nodes[k].kind || 'body')}${sel === k ? ' on' : ''}${dimmed(M, sel, k) ? ' dim' : ''}`;
        const box = (k, extra) => { const b = M.nodes[k]; return `<button class="${cls(k)}${extra || ''}" data-act="mnode" data-map="${esc(id)}" data-id="${esc(k)}" data-n="${esc(k)}" aria-pressed="${sel === k}">${b.tag ? `<span class="vtag">${esc(b.tag)}</span>` : ''}${relTags(M, sel, k)}<b>${esc(b.t)}</b><span class="gs">${lines(b)}</span>${compLine(b)}</button>`; };
        const title = lane => `<button class="gtitle${lane && dimmed(M, sel, nid) ? ' dim' : ''}" data-act="mnode" data-map="${esc(id)}" data-id="${esc(nid)}" aria-pressed="${sel === nid}">${relTags(M, sel, nid)}<b>${esc(n.t)}</b><span class="gs">${lines(n)}</span></button>`;
        /* A branch: a column holding its own parts. A layer on the big picture: its pieces as chips. */
        if (n.sub) h += `<div class="gnode gnode-lane${sel === nid ? ' on' : ''}" data-n="${esc(nid)}" style="${pos}">${title(true)}<div class="gsubs">${n.sub.map(k => box(k, ' gsub')).join('')}</div></div>`;
        else if (n.chips) h += `<div class="${cls(nid)} gnode-grp" data-n="${esc(nid)}" style="${pos}">${title(false)}<div class="gchips">${n.chips.map(([cid, lab]) => chipHtml(n.open, cid, lab)).join('')}</div></div>`;
        else h += box(nid).replace('" data-act="mnode"', `" style="${pos}" data-act="mnode"`);
      }
      col += w;
    }
  });
  h += '</div></div>';
  if (sel && M.nodes[sel]) h += mapPanel(id, sel);
  else h += `<p class="note">${id === 'overview' ? 'Tap a piece to open it in its layer\u2019s map, or a layer\u2019s name to see what it does.' : 'Tap any box to see what it does, who checks it, and who holds it now.'}</p>`;
  return h + '</section>';
}
const related = (M, a, b) => [...(M.nodes[a].checks || []), ...(M.nodes[a].powers || [])].some(v => v[0] === b);
function mapPanel(id, nid) {
  const M = MAPS[id], n = M.nodes[nid], hs = holdersOf(n).filter(x => !x.vacant);
  const item = (v, out) => v[0] && M.nodes[v[0]] ? `<button class="chk" data-act="mnode" data-map="${esc(id)}" data-id="${esc(v[0])}">${out ? `${esc(v[1])} \u2192 <b>${esc(M.nodes[v[0]].t)}</b>` : `<b>${esc(M.nodes[v[0]].t)}</b> ${esc(v[1])}`}${ICON.right}<small>${esc(v[2])}</small></button>` : `<p class="chk plain"><small>${esc(v[2])}</small></p>`;
  const par = parentOf(M, nid);
  let h = `<div class="mpanel" aria-live="polite">${par ? `<p class="kick">${esc(M.nodes[par].t)}</p>` : ''}<div class="hd2"><h4>${esc(n.t)}</h4><button class="tbtn" data-act="mclear" data-map="${esc(id)}" aria-label="Close">${ICON.x}</button></div><p>${esc(n.role)}</p>`;
  if (n.checks && n.checks.length) h += `<h5>Checks on it</h5>` + n.checks.map(v => item(v)).join('');
  if (n.powers && n.powers.length) h += `<h5>What it checks</h5>` + n.powers.map(v => item(v, true)).join('');
  if (n.sub) h += `<h5>What\u2019s in it</h5>` + n.sub.map(k => `<button class="chk" data-act="mnode" data-map="${esc(id)}" data-id="${esc(k)}"><b>${esc(M.nodes[k].t)}</b>${ICON.right}<small>${lines(M.nodes[k]).replace(/<br>/g, ' \u00b7 ')}</small></button>`).join('');
  h += `<div class="btns col">`;
  if (n.offices || n.chosen) h += `<button class="btn pri" data-act="gnode" data-map="${esc(id)}" data-id="${esc(nid)}">${ICON.people}${n.offices ? `Who\u2019s in it${hs.length ? ' (' + hs.length + ')' : ''}, and more` : 'More about it'}</button>`;
  if (n.open && id === 'overview') h += `<button class="btn" data-act="lv" data-id="${esc(Object.keys(MAPLV).find(k => MAPLV[k] === n.open && k !== 'big') || n.open)}">${ICON.right}Open the ${esc(n.t)} map</button>`;
  if (n.kind === 'voters') h += `<a class="btn" href="#me">${ICON.pin}Find your districts</a>`;
  return h + '</div></div>';
}

/* Arrows: solid elbows for who chooses whom, with labels placed so they don't overlap. A tapped box's checks show as tags inside the related boxes. */
function drawMaps() {
  for (const box of document.querySelectorAll('.gmap')) {
    const M = MAPS[box.dataset.map];
    if (!M) continue;
    const svg = box.querySelector('.gwires'), labs = box.querySelector('.glabels'), R = box.getBoundingClientRect();
    if (!R.width) continue;
    /* Branch columns: titles, then each row of parts, take the height of the tallest, so the parts line up across columns. */
    const lanes = [...box.querySelectorAll('.gnode-lane')];
    if (lanes.length > 1) {
      const rows = [lanes.map(l => l.querySelector(':scope > .gtitle'))];
      const parts = lanes.map(l => [...l.querySelectorAll(':scope > .gsubs > .gsub')]);
      for (let i = 0; i < Math.max(...parts.map(a => a.length)); i++) rows.push(parts.map(a => a[i]).filter(Boolean));
      rows.flat().forEach(el => { el.style.minHeight = ''; });
      for (const row of rows) { const mh = Math.max(...row.map(el => el.offsetHeight)); row.forEach(el => { el.style.minHeight = mh + 'px'; }); }
    }
    const rect = id => { const el = box.querySelector(`.gnode[data-n="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return {x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height, cx: r.left - R.left + r.width / 2}; };
    let p = '';
    const outs = {}, ins = {}, wl = [];
    for (const [a, b] of M.edges) { (outs[a] = outs[a] || []).push(b); (ins[b] = ins[b] || []).push(a); }
    const spread = (r, list, who, other) => { const sorted = list.slice().sort((u, v) => (rect(u) || {cx: 0}).cx - (rect(v) || {cx: 0}).cx), i = sorted.indexOf(other), k = sorted.length; return k < 2 ? null : r.x + r.w * (i + 1) / (k + 1); };
    for (const [a, b, text] of M.edges) {
      const A = rect(a), B = rect(b);
      if (!A || !B) continue;
      let ax = A.cx, bx = B.cx;
      if (Math.abs(A.cx - B.cx) > 2 || (outs[a] || []).length > 1) { const s = spread(A, outs[a], a, b); if (s !== null) ax = A.w > R.width * 0.6 ? B.cx : s; }
      if ((ins[b] || []).length > 1) { const s = spread(B, ins[b], b, a); if (s !== null) bx = s; }
      if (A.w > R.width * 0.6) ax = bx;
      /* A target sitting under its source gets a straight line: no small jog to crowd the labels. */
      else if (bx >= A.x + 12 && bx <= A.x + A.w - 12) ax = bx;
      const ay = A.y + A.h, by = B.y, my = ay + Math.max(14, (by - ay) / 2);
      p += Math.abs(ax - bx) < 1 ? `<path d="M${ax} ${ay}V${by - 2}" class="w"/>` : `<path d="M${ax} ${ay}V${my}H${bx}V${by - 2}" class="w"/>`;
      wl.push(Math.abs(ax - bx) < 1 ? {text, x: ax, y: (ay + by) / 2, lo: ay + 8, hi: by - 8} : {text, x1: Math.min(ax, bx), x2: Math.max(ax, bx), y: my, lo: ay + 8, hi: by - 8});
    }
    /* Labels: measured, then placed on their own line where they don't overlap one already placed.
       Straight lines slide a label up or down; elbows slide it along the horizontal run first. */
    labs.innerHTML = wl.map(l => `<span class="wl"><span>${esc(l.text)}</span></span>`).join('');
    const els = [...labs.children], placed = [];
    const clampX = (x, w) => Math.min(Math.max(x, w / 2 + 2), R.width - w / 2 - 2);
    const free = (x, y, w, h) => !placed.some(q => Math.abs(q.x - x) < (q.w + w) / 2 + 3 && Math.abs(q.y - y) < (q.h + h) / 2 + 1);
    const order = wl.map((l, i) => i).sort((i, j) => (wl[i].x1 === undefined ? 0 : 1) - (wl[j].x1 === undefined ? 0 : 1));
    for (const i of order) {
      const l = wl[i], r0 = els[i].firstChild.getBoundingClientRect(), w = r0.width, h = r0.height;
      const tries = l.x1 === undefined ? [0, -12, 12, -22, 22].map(d => [clampX(l.x, w), l.y + d])
        : [0.5, 0.72, 0.28, 0.88, 0.12].map(t => [clampX(l.x1 + (l.x2 - l.x1) * t, w), l.y]).concat([[clampX((l.x1 + l.x2) / 2, w), l.y + 14], [clampX((l.x1 + l.x2) / 2, w), l.y - 14]]);
      const ok = tries.filter(([, y]) => y - h / 2 >= l.lo - 6 && y + h / 2 <= l.hi + 6);
      const [x, y] = ok.find(([x, y]) => free(x, y, w, h)) || ok[0] || tries[0];
      placed.push({x, y, w, h});
      els[i].style.left = x + 'px'; els[i].style.top = y + 'px';
    }
    const sel = (S.msel || {})[box.dataset.map];
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
    svg.innerHTML = `<defs><marker id="ah-${box.dataset.map}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>` + p.replace(/class="w"/g, `class="w" marker-end="url(#ah-${box.dataset.map})"`);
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
  const par = parentOf(M, sh.id);
  let h = `<div class="shead"><div><p class="kick">${esc(lvName + (par ? ' \u00b7 ' + M.nodes[par].t : ''))}</p><h2 id="sh-t">${esc(n.t)}</h2></div><button class="x" data-act="close" aria-label="Close">${ICON.x}</button></div>`;
  if (n.s) h += `<p class="mlines">${lines(n)}</p>`;
  const cs = comps(n);
  if (cs.length) h += `<div class="mbig">${cs.map(([lab, c, total]) => c ? `<p><b>${esc(lab || 'Right now')}</b>${total ? ` <small>(${total} seats)</small>` : ''}</p>${bar(c)}<p class="small">${PKEYS.filter(k => c[k]).map(k => `<span class="lk"><i class="pseg s${k}"></i>${c[k]} ${esc(legendWord(n, k, c[k]))}</span>`).join(' ')}</p>` : '').join('')}${n.split && cs[0] && cs[0][2] ? `<p class="muted small">Party totals from the Settings tab${checkedOn() ? ', checked ' + esc(checkedOn()) : ''}.</p>` : ''}</div>`;
  h += `<h3>What it does</h3><p>${esc(n.role)}</p>`;
  if (n.chosen) h += `<h3>How it\u2019s chosen</h3><p>${esc(n.chosen)}</p>`;
  const jump = (v, out) => v[0] && M.nodes[v[0]] ? `<button class="chk" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(v[0])}" data-from="${esc(sh.id)}">${out ? `${esc(v[1])} \u2192 <b>${esc(M.nodes[v[0]].t)}</b>` : `<b>${esc(M.nodes[v[0]].t)}</b> ${esc(v[1])}`}${ICON.right}<small>${esc(v[2])}</small></button>` : `<p class="chk plain"><small>${esc(v[2])}</small></p>`;
  if (n.sub) h += `<h3>What\u2019s in it</h3>${n.sub.map(k => `<button class="chk" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(k)}" data-from="${esc(sh.id)}"><b>${esc(M.nodes[k].t)}</b>${ICON.right}<small>${lines(M.nodes[k]).replace(/<br>/g, ' \u00b7 ')}</small></button>`).join('')}`;
  if (n.checks && n.checks.length) h += `<h3>Checks on it</h3>${n.checks.map(v => jump(v)).join('')}`;
  if (n.powers && n.powers.length) h += `<h3>What it checks</h3>${n.powers.map(v => jump(v, true)).join('')}`;
  if (n.chips) h += `<h3>Its pieces</h3><div class="gchips big">${n.chips.map(([cid, lab]) => chipHtml(n.open, cid, lab).replace('data-act="mjump"', 'data-act="mjump" data-close="1"')).join('')}</div>`;
  if (n.offices) {
    const hs = holdersOf(n).sort((a, b) => PKEYS.indexOf(pkey(a, n)) - PKEYS.indexOf(pkey(b, n)) || (a.district || '').localeCompare(b.district || '', undefined, {numeric: true}));
    h += `<h3>Who\u2019s in it now</h3>`;
    if (n.split) h += `<p class="muted small">The app lists the members who represent Hamilton County. The bars above count every seat once the Settings tab has the totals.</p>`;
    if (n.listNote) h += `<p class="muted small">${esc(n.listNote)}</p>`;
    if (!hs.length) h += '<p class="muted">No one is listed yet.</p>';
    for (const k of PKEYS) {
      const g = hs.filter(x => pkey(x, n) === k);
      if (!g.length) continue;
      h += `<p class="pgh"><i class="pseg s${k}"></i>${esc(groupWord(n, k))} <small>(${g.length})</small></p>`;
      h += g.map(x => { const nl = x.vacant ? null : nextLine(x); return `<button class="mrow" data-act="off" data-id="${esc(x.id)}" data-from="${esc(sh.map + '|' + sh.id)}"><span><b>${esc(x.name)}</b><small>${esc(offOf(x).label + (x.district ? ', ' + dLabel(x) : '') + (x.title ? ' \u00b7 ' + x.title : ''))}</small><small>${esc([x.since ? 'In office since ' + x.since : '', nl ? nl[0] + ': ' + nl[1] : ''].filter(Boolean).join(' \u00b7 ') || (x.vacant ? x.note : ''))}</small></span>${ICON.right}</button>`; }).join('');
    }
  }
  if (par && sh.from !== par) h += `<h3>Part of</h3><button class="chk" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(par)}" data-from="${esc(sh.id)}"><b>${esc(M.nodes[par].t)}</b>${ICON.right}<small>${lines(M.nodes[par]).replace(/<br>/g, ' \u00b7 ')}</small></button>`;
  h += `<div class="foot">${sh.from && M.nodes[sh.from] ? `<button class="btn ghost" data-act="gnode" data-map="${esc(sh.map)}" data-id="${esc(sh.from)}">${ICON.left}Back to ${esc(M.nodes[sh.from].t)}</button>` : ''}<button class="btn ghost" data-act="close">Close</button></div>`;
  return h;
}
