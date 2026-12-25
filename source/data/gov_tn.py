"""How government works in Tennessee, Hamilton County and Chattanooga: the content of the app's Learn tab.

Kept apart from the officials and elections so another state can be added later as its own file with the same shape.
Text in braces is filled in by the app from live data, so names, party splits and dates stay current:
  {who:office}      current holders (and anyone about to take office), with party for partisan offices
  {party:office}    party count for a body, like "6 Republicans, 5 Democrats"
  {titles:office}   officers of a body, like "Chair: Jeff Davis"
  {next:seat}       the next general election for a seat, worked out from the elections list
  {fact:key}        a value from the Settings tab, like the legislature's party split
  {nextelection}    the next election of any kind
"""

MTAS_CHA = 'https://www.mtas.tennessee.edu/city/Chattanooga'
CTAS_HC = 'https://www.ctas.tennessee.edu/county/hamilton'
NC9_CHAIR = 'https://newschannel9.com/news/local/eversole-declines-hamilton-county-commission-chair-nomination-as-smith-prevails'
OPENSTATES = 'https://github.com/openstates/people/tree/main/data/tn/legislature'
CTAS_DATES = 'https://www.ctas.tennessee.edu/eli/dates-regular-elections'

OVERVIEW = {
    'id': 'overview', 'tab': 'Big picture', 'title': 'How it all fits together',
    'intro': 'If you live in Chattanooga, four layers of government make decisions for you: the city, Hamilton County (which also runs the schools), the State of Tennessee and the federal government. Each has its own leaders, budget and elections.',
    'blocks': [
        {'type': 'layers', 'title': 'Your layers of government', 'rows': [
            ['city', 'City of Chattanooga', 'Police, fire, city streets and zoning inside the city', ['city-mayor', 'city-council']],
            ['county', 'Hamilton County', 'Schools, the jail and courts, county roads and elections', ['county-mayor', 'county-commission', 'school-board']],
            ['state', 'State of Tennessee', 'State laws and the state budget, highways, driver licenses', ['governor', 'state-senate', 'state-house']],
            ['federal', 'Federal government', 'National laws, Social Security, the military', ['us-senate', 'us-house']]]},
        {'type': 'glance', 'title': 'Every office at a glance',
         'note': 'Open a level to see each office: how long a term runs, how it\u2019s filled and when it\u2019s next up.',
         'groups': [
             ['city', 'City of Chattanooga', ['city-mayor', 'city-council']],
             ['county', 'Hamilton County', ['county-mayor', 'county-commission', 'school-board', 'sheriff', 'trustee', 'county-clerk', 'register', 'assessor', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk', 'district-attorney']],
             ['state', 'State of Tennessee', ['governor', 'lt-governor', 'house-speaker', 'secretary-of-state', 'treasurer', 'comptroller', 'attorney-general', 'state-senate', 'state-house', 'tn-supreme-court', 'tn-court-of-appeals', 'tn-court-of-criminal-appeals']],
             ['federal', 'Federal', ['president', 'us-senate', 'us-house']]]},
        {'type': 'who', 'title': 'Who handles what', 'rows': [
            ['Schools', 'County', 'The school board runs Hamilton County Schools. The County Commission decides how much local money they get.'],
            ['Police, fire and city streets', 'City', 'Inside Chattanooga, the city runs police, fire and public works. Outside the cities, the sheriff patrols and the county keeps up county roads.'],
            ['Jail and courts', 'County', 'The county pays for the courts and the jail, and the sheriff runs the jail.'],
            ['Property taxes', 'County and city', 'Everyone pays county property tax, and Chattanooga residents pay city property tax too. The assessor sets property values.'],
            ['Zoning and what gets built', 'City or county', 'Inside Chattanooga the City Council votes on zoning. Outside the cities, the County Commission does.'],
            ['Running elections', 'County', 'The Hamilton County Election Commission runs every election in the county, federal and city races included.'],
            ['State laws, driver licenses, state highways', 'State', 'The General Assembly passes state laws and the budget, and state departments run services like these.'],
            ['Federal laws, Social Security, the military, the mail', 'Federal', 'Congress and the president handle national laws and programs.']]},
        {'type': 'list', 'title': 'How the layers connect', 'items': [
            ['One ballot, one election office', 'Federal, state and county races share the same ballots, and the county Election Commission runs them all.'],
            ['The state draws the maps', 'The legislature draws the districts for the U.S. House and for its own seats.'],
            ['Local hands on state seats', 'When a Hamilton County seat in the legislature opens up, the County Commission appoints someone to fill it until an election.'],
            ['The governor fills Senate vacancies', 'An appointee serves in the U.S. Senate until the next regular November election.'],
            ['Different powers over their own rules', 'Chattanooga changes its charter with a council vote and a citywide referendum. Hamilton County needs state lawmakers to pass special legislation for many changes, even to try a term limit for the county mayor.'],
            ['Someone at every level', 'A Chattanooga resident has a city council member, a county commissioner, a school board member, a state representative, a state senator, a U.S. representative and two U.S. senators.']]},
        {'type': 'steps', 'title': 'When elections happen', 'items': [
            'Even years, the first Thursday in August: the county general election, plus party primaries for state and federal offices.',
            'Even years, the Tuesday after the first Monday in November: the state and federal general election.',
            'County primaries come before the August election: the first Tuesday in May, or in March alongside the presidential primary in presidential years.',
            'Chattanooga votes on its own: the first Tuesday in March after a presidential election, with runoffs about five weeks later if needed.'],
         'after': 'Next up: {nextelection}', 'src': [['CTAS: dates for regular elections', CTAS_DATES]]},
        {'type': 'facts', 'title': 'Who holds office now', 'rows': [
            ['Governor', '{who:governor}'],
            ['State Senate', '{fact:senateSplit}'],
            ['State House', '{fact:houseSplit}'],
            ['U.S. senators', '{who:us-senate}'],
            ['County mayor', '{who:county-mayor}'],
            ['County Commission', '{party:county-commission}'],
            ['School board', '{party:school-board}'],
            ['Mayor of Chattanooga', '{who:city-mayor}'],
            ['City Council', 'Nine members elected without party labels']],
         'src': [['Legislators by party (Open States)', OPENSTATES]]},
    ]}

CITY = {
    'id': 'city', 'tab': 'City', 'title': 'City of Chattanooga',
    'intro': 'Chattanooga has a strong-mayor government. A mayor elected citywide runs the city, and nine council members, each elected by a district, pass the laws and the budget. City races are nonpartisan, so no party labels appear on the ballot.',
    'blocks': [
        {'type': 'branches', 'items': [
            {'name': 'Mayor', 'kind': 'Runs the city', 'office': 'city-mayor', 'extra': '{who:city-mayor}',
             'text': 'Runs city departments, proposes the budget, and appoints department heads and many board members. Four-year terms, no more than two in a row.'},
            {'name': 'City Council', 'kind': 'Makes the laws', 'office': 'city-council', 'extra': '{titles:city-council}',
             'text': 'Nine members, one per district. Passes ordinances, the budget and the city tax rate, and votes on zoning. Four-year terms with no term limit. The council picks its own chair and vice chair each year.'},
            {'name': 'City Court', 'kind': 'Hears city cases',
             'text': 'Handles cases under city law, such as traffic tickets and code violations. City voters elect its judges to eight-year terms.'}]},
        {'type': 'flow', 'title': 'Who chooses whom', 'rows': [
            {'by': 'Voters across the city', 'picks': [['city-mayor', 'Mayor', '4 years'], ['', 'City Court judges', '8 years']]},
            {'by': 'Voters in each council district', 'picks': [['city-council', 'Their council member', '4 years']]},
            {'by': 'The City Council', 'picks': [['', 'Its chair and vice chair', 'each year']]},
            {'by': 'The mayor', 'picks': [['', 'Department heads and many board members', '']]}]},
        {'type': 'list', 'title': 'Checks and balances', 'items': [
            ['Veto', 'The mayor can veto an ordinance. Five of the nine council members, a majority of the whole council, can override it: the same five votes it takes to pass an ordinance.'],
            ['Money', 'The mayor proposes the budget. The council passes it and sets the tax rate.'],
            ['The charter', 'Changes to the city charter, the city\u2019s basic rules, go to city voters, as one did in March 2025.']]},
        {'type': 'facts', 'title': 'City elections', 'rows': [
            ['When', 'The first Tuesday in March after a presidential election. Next: {next:city-mayor}'],
            ['To win', 'More than half the votes. If no one gets there, the top two meet in a runoff about five weeks later.'],
            ['Taking office', 'Winners are sworn in that April.'],
            ['Who votes', 'Only registered voters who live inside city limits.'],
            ['Party labels', 'None. City races are nonpartisan.']]},
        {'type': 'list', 'title': 'Good to know', 'items': [
            ['How it got this way', 'Until 1990, an at-large city commission ran Chattanooga. A 1989 federal Voting Rights Act ruling led to district council seats and today\u2019s mayor-council form.'],
            ['A change that failed', 'In 2023 the council voted down a plan to move city elections to August and cap members at four terms.'],
            ['Two governments at once', 'City residents also vote in every county, state and federal race, and pay both city and county property taxes.'],
            ['Other towns', 'Collegedale, East Ridge, Lakesite, Lookout Mountain, Red Bank, Ridgeside, Signal Mountain, Soddy-Daisy and Walden each have their own council and elections.']]},
    ],
    'src': [['MTAS: Chattanooga', MTAS_CHA], ['City Council', 'https://chattanooga.gov/city-council/']]}

COUNTY = {
    'id': 'county', 'tab': 'County', 'title': 'Hamilton County',
    'intro': 'An elected county mayor runs Hamilton County government, and an 11-member County Commission controls the money. The school board, the sheriff and other countywide officers are elected on their own.',
    'blocks': [
        {'type': 'branches', 'items': [
            {'name': 'County mayor', 'kind': 'Runs the county', 'office': 'county-mayor', 'extra': '{who:county-mayor}',
             'text': 'Proposes the budget, runs county departments and can veto commission resolutions. Four-year terms with no term limit.'},
            {'name': 'County Commission', 'kind': 'Controls the money', 'office': 'county-commission', 'extra': '{party:county-commission}. {titles:county-commission}',
             'text': 'Eleven members, one per district. Adopts the budget, sets the property tax rate, approves major contracts and appointments, fills vacancies, and can override the mayor\u2019s veto with 6 of 11 votes.'},
            {'name': 'Courts', 'kind': '11th Judicial District', 'office': 'district-attorney', 'extra': 'District attorney: {who:district-attorney}',
             'text': 'Voters elect circuit, chancery and criminal court judges, the district attorney and the public defender to eight-year terms. General Sessions and juvenile judges are elected countywide for eight years too.'}]},
        {'type': 'roster', 'title': 'Officers you elect countywide', 'offices': ['sheriff', 'trustee', 'county-clerk', 'register', 'assessor', 'circuit-clerk', 'criminal-clerk', 'juvenile-clerk', 'district-attorney']},
        {'type': 'list', 'title': 'Schools', 'items': [
            ['The school board', 'Eleven members elected by district in partisan races, to staggered four-year terms. It hires the superintendent, sets policy and approves the schools budget. Now: {party:school-board}.'],
            ['The money', 'The County Commission decides how much local money the schools get.'],
            ['One system', 'Chattanooga\u2019s city schools merged into Hamilton County Schools in 1997, so city residents vote in these races too. The district serves over 44,000 students in 79 schools.'],
            ['Superintendent', '{who:superintendent}, hired by the board.']]},
        {'type': 'flow', 'title': 'Who chooses whom', 'rows': [
            {'by': 'Voters across the county', 'picks': [['county-mayor', 'County mayor', '4 years'], ['sheriff', 'Sheriff', '4 years'], ['', 'Trustee, clerks, register and assessor', '4 years'], ['', 'Judges, district attorney and public defender', '8 years']]},
            {'by': 'Voters in each district', 'picks': [['county-commission', 'A county commissioner', '4 years'], ['school-board', 'A school board member', '4 years']]},
            {'by': 'The County Commission', 'picks': [['', 'People to fill vacancies, including school board seats and the county\u2019s seats in the legislature', '']]},
            {'by': 'The school board', 'picks': [['superintendent', 'The superintendent', '']]},
            {'by': 'The chancellors (judges)', 'picks': [['', 'The clerk and master', '6 years']]},
            {'by': 'The State Election Commission', 'picks': [['', 'The five members of the county Election Commission', '']]}]},
        {'type': 'list', 'title': 'Checks and balances', 'items': [
            ['Veto', 'The mayor can veto commission resolutions. A majority of all 11 commissioners, 6 votes, can override, as the commission did unanimously in November 2022 in a fight over the county attorney.'],
            ['Term limits', 'The county mayor has none. In February 2025 the commission voted 7\u20134 to shelve the mayor\u2019s request for a two-term cap.'],
            ['The state\u2019s say', 'Many changes to how the county works need special legislation from state lawmakers.']]},
        {'type': 'facts', 'title': 'County elections', 'rows': [
            ['General election', 'The first Thursday in August of even years. Next for most county offices: {next:county-mayor}'],
            ['Primaries', 'Party primaries come first: in May, or in March during presidential years.'],
            ['Who runs them', 'The Hamilton County Election Commission, which runs every election in the county. Call 423-209-VOTE.']]},
    ],
    'src': [['CTAS: Hamilton County', CTAS_HC], ['Hamilton County', 'https://www.hamiltontn.gov/'], ['Commission leadership vote', NC9_CHAIR]]}

STATE = {
    'id': 'state', 'tab': 'State', 'title': 'State of Tennessee',
    'intro': 'Tennessee voters elect only one statewide executive: the governor. The legislature picks three other top officers, and the Tennessee Supreme Court picks the attorney general, which no other state does.',
    'blocks': [
        {'type': 'branches', 'items': [
            {'name': 'Governor', 'kind': 'Carries out the laws', 'office': 'governor', 'extra': '{who:governor}',
             'text': 'Signs or vetoes bills, proposes the budget and appoints about two dozen department commissioners. Four-year terms, no more than two in a row. The secretary of state, treasurer, comptroller and attorney general are chosen separately.'},
            {'name': 'General Assembly', 'kind': 'Makes the laws', 'office': 'state-house',
             'extra': 'Senate: {fact:senateSplit}. House: {fact:houseSplit}. Lieutenant governor: {who:lt-governor}. House speaker: {who:house-speaker}.',
             'text': 'The Senate has 33 members with four-year terms; the House has 99 with two-year terms. There are no term limits. Each General Assembly lasts two years and usually meets from January to late April.'},
            {'name': 'Courts', 'kind': 'Interprets the laws', 'office': 'tn-supreme-court', 'extra': 'Justices: {who:tn-supreme-court}',
             'text': 'The Supreme Court has five justices. Below it, the Court of Appeals hears civil appeals and the Court of Criminal Appeals hears criminal ones, with 12 judges each. Trial judges are elected by district.'}]},
        {'type': 'flow', 'title': 'Who chooses whom', 'rows': [
            {'by': 'Voters statewide', 'picks': [['governor', 'Governor', '4 years'], ['us-senate', 'U.S. senators', '6 years']]},
            {'by': 'Voters in each district', 'picks': [['state-senate', 'A state senator', '4 years'], ['state-house', 'A state representative', '2 years'], ['', 'Trial judges, district attorneys and public defenders', '8 years']]},
            {'by': 'The State Senate', 'picks': [['lt-governor', 'Lieutenant governor (its speaker)', '2 years']]},
            {'by': 'The State House', 'picks': [['house-speaker', 'Speaker of the House', '2 years']]},
            {'by': 'Both chambers voting together', 'picks': [['secretary-of-state', 'Secretary of State', '4 years'], ['treasurer', 'Treasurer', '2 years'], ['comptroller', 'Comptroller', '2 years']]},
            {'by': 'The Tennessee Supreme Court', 'picks': [['attorney-general', 'Attorney General', '8 years']]},
            {'by': 'The governor', 'picks': [['', 'Department commissioners', ''], ['tn-supreme-court', 'Supreme Court and appeals judges', 'legislature confirms'], ['', 'A temporary U.S. senator when a seat opens', '']]},
            {'by': 'Voters, in August', 'picks': [['', 'Whether to keep each appeals judge', 'yes-or-no vote']]}]},
        {'type': 'steps', 'title': 'How a bill becomes law', 'items': [
            'A legislator files a bill, and committees in each chamber review it.',
            'It passes three readings in the House and three in the Senate.',
            'It needs a majority of all members: 50 votes in the House and 17 in the Senate.',
            'The governor has 10 days, not counting Sundays, to sign or veto it. A bill left unsigned becomes law.',
            'Lawmakers override a veto with that same majority in both chambers: 50 in the House and 17 in the Senate. That makes Tennessee\u2019s veto one of the weakest in the country.']},
        {'type': 'table', 'title': 'Checks and balances', 'head': ['Power', 'Who has it', 'What it takes'], 'rows': [
            ['Veto a bill, or cut lines from a budget bill', 'Governor', '10 days to act, Sundays excepted'],
            ['Override a veto', 'General Assembly', '50 House votes and 17 Senate votes, both needed'],
            ['Appoint top judges', 'Governor', 'The legislature has 60 days to reject the pick'],
            ['Keep or remove appeals judges', 'Voters', 'A yes-or-no vote at an August election, then every 8 years'],
            ['Remove a judge or district attorney', 'General Assembly', 'Two-thirds of each chamber'],
            ['Impeach and remove officials', 'The House impeaches, the Senate holds the trial', 'Two-thirds of the Senate to convict'],
            ['Expel a member', 'Each chamber', 'A two-thirds vote'],
            ['Call a special session', 'The governor, or two-thirds of each chamber', 'A governor\u2019s call limits what can pass'],
            ['Strike down a state law', 'Courts', 'Challenges go to a three-judge panel (2021 law)'],
            ['Change the state constitution', 'Legislature, then voters', 'Two legislative votes, then a statewide vote']]},
        {'type': 'list', 'title': 'What voters can and can\u2019t do', 'items': [
            ['No petitions to the ballot', 'Tennessee has no statewide citizen initiative, referendum or recall.'],
            ['Amendments', 'A change to the state constitution needs a majority in one General Assembly and two-thirds in the next. Then it goes on the ballot in a governor\u2019s-race year, and it passes only if yes votes top half of everyone who votes for governor. Skipping it counts like a no.'],
            ['Balanced budget', 'The constitution bars spending more than the state takes in plus its reserves.'],
            ['Sunset law', 'Most state agencies and boards end on a set date unless lawmakers renew them.']]},
        {'type': 'list', 'title': 'When a seat opens up', 'items': [
            ['Governor', 'The Senate speaker takes over, then the House speaker, then the secretary of state, then the comptroller.'],
            ['U.S. Senate', 'The governor appoints a senator who serves until the next regular November election.'],
            ['U.S. House', 'No appointment. The governor calls a special election.'],
            ['State legislature', 'The county commission where the member lives appoints someone for now. A special election follows if at least 12 months remain before the next regular one.']]},
        {'type': 'facts', 'title': 'Quick facts', 'rows': [
            ['Governor', 'At least 30, a U.S. citizen and a Tennessee resident for seven years.'],
            ['Legislators', 'Senators must be 30 and representatives 21. Both need three years in Tennessee and one in their county.'],
            ['Terms start', 'Legislators\u2019 terms start on Election Day.'],
            ['Two-thirds', '66 House seats and 22 Senate seats.'],
            ['Watchdog', 'The comptroller audits every state agency and local government.']]},
    ],
    'src': [['Tennessee Constitution', 'https://ballotpedia.org/Tennessee_Constitution'], ['Tennessee courts', 'https://www.tncourts.gov/'], ['Legislators (Open States)', OPENSTATES]]}

FEDERAL = {
    'id': 'federal', 'tab': 'Federal', 'title': 'Federal government',
    'intro': 'The federal government has three branches that check each other. Tennessee\u2019s share: two U.S. senators, nine members of the U.S. House and 11 electoral votes for president.',
    'blocks': [
        {'type': 'branches', 'items': [
            {'name': 'Congress', 'kind': 'Makes the laws', 'office': 'us-senate', 'extra': 'Your senators: {who:us-senate}. Your House member: {who:us-house}.',
             'text': 'The Senate has 100 members, two per state, with six-year terms staggered so about a third are elected every two years. The House has 435 members, divided among the states by population, with two-year terms. Congress writes federal laws and the budget, and the Senate confirms judges and cabinet members.'},
            {'name': 'President', 'kind': 'Carries out the laws',
             'text': 'Elected with a vice president through the Electoral College, to four-year terms and no more than two. Runs federal agencies with the cabinet, signs or vetoes bills and commands the military.'},
            {'name': 'Federal courts', 'kind': 'Interprets the laws',
             'text': 'The U.S. Supreme Court has nine justices. Federal judges are nominated by the president, confirmed by the Senate and serve for life.'}]},
        {'type': 'steps', 'title': 'How a federal bill becomes law', 'items': [
            'A member of Congress introduces a bill, and committees review it.',
            'The House and the Senate each pass the same version.',
            'The president signs it or vetoes it.',
            'Two-thirds of both chambers can override a veto.']},
        {'type': 'facts', 'title': 'Tennessee in Washington', 'rows': [
            ['U.S. senators', '{who:us-senate}'],
            ['Chattanooga\u2019s House member', '{who:us-house}'],
            ['Electoral votes', '11: one for each House seat plus two for the senators.'],
            ['Next presidential election', '{next:president}']]},
        {'type': 'list', 'title': 'Where federal and state meet', 'items': [
            ['Shared ballots', 'Federal races appear on the same ballots as state and county races, run by the county Election Commission.'],
            ['Maps', 'The state legislature draws Tennessee\u2019s U.S. House districts.'],
            ['Vacancies', 'The governor appoints a temporary U.S. senator when a seat opens. A House seat stays empty until a special election.']]},
    ],
    'src': [['Branches of government (USA.gov)', 'https://www.usa.gov/branches-of-government'], ['U.S. Senate', 'https://www.senate.gov/'], ['U.S. House', 'https://www.house.gov/']]}

WORDS = {
    'id': 'words', 'tab': 'Words', 'title': 'Words to know',
    'intro': 'Plain meanings for words you\u2019ll hear at meetings and see on the ballot.',
    'blocks': [{'type': 'glossary', 'items': [
        ['Primary', 'An election where a party picks its nominee. In Tennessee you ask for one party\u2019s ballot at the polls.'],
        ['General election', 'The final round, where the parties\u2019 nominees and independent candidates face each other.'],
        ['Runoff', 'A second election between the top two when no one wins a majority. Chattanooga\u2019s city races use them.'],
        ['Partisan and nonpartisan', 'Partisan races show each candidate\u2019s party on the ballot. Nonpartisan races, like Chattanooga\u2019s, don\u2019t.'],
        ['Special election', 'An election outside the regular schedule, usually to fill a seat that opened early.'],
        ['Retention vote', 'A yes-or-no vote on keeping an appointed judge for another term.'],
        ['District', 'The area one representative serves. Each district elects its own member.'],
        ['Countywide or at-large', 'Elected by every voter in the county or city, not by district.'],
        ['Veto and override', 'A veto is the executive\u2019s power to reject a bill or ordinance. An override is the legislative body voting to pass it anyway.'],
        ['Ordinance and resolution', 'An ordinance is a local law. A resolution states a position or approves a single action.'],
        ['Charter', 'A city\u2019s basic rules, like a local constitution.'],
        ['Quorum', 'The number of members who must be present before a body can vote.'],
        ['Term limit', 'A cap on how many terms someone can serve, or serve in a row.'],
        ['Constituent', 'Anyone who lives in the area an official represents.'],
        ['Precinct', 'Your neighborhood voting area. It decides your polling place and your ballot.'],
        ['Early voting', 'Voting in person before Election Day. In Tennessee anyone registered can, no reason needed.'],
        ['Absentee ballot', 'A ballot you vote by mail. Tennessee requires one of the reasons in state law.'],
        ['Referendum', 'A question put to voters directly, like a city charter change.']]}]}

# A short "who chooses whom" quiz. Each answer comes from the guide above; {who:...} fills in today's officeholder.
QUIZ = [
    {'q': 'Who chooses the mayor of Chattanooga?', 'a': 'Voters across the city',
     'wrong': ['The City Council', 'The County Commission', 'The governor'],
     'why': 'City voters elect the mayor to a four-year term in a nonpartisan election. Today that\u2019s {who:city-mayor}.'},
    {'q': 'Who picks the chair of the Chattanooga City Council?', 'a': 'The nine council members',
     'wrong': ['The mayor', 'Voters across the city', 'The County Commission'],
     'why': 'The council chooses its own chair and vice chair from among its members. {titles:city-council}.'},
    {'q': 'Who elects your member of the County Commission?', 'a': 'Voters in your commission district',
     'wrong': ['Voters across the county', 'The county mayor', 'The school board'],
     'why': 'Each of the 11 commissioners is elected by one district. The school board uses the same 11 districts.'},
    {'q': 'Who elects the Hamilton County sheriff?', 'a': 'Voters across the county',
     'wrong': ['The county mayor', 'The County Commission', 'The governor'],
     'why': 'The sheriff is elected countywide to a four-year term. Today that\u2019s {who:sheriff}.'},
    {'q': 'Who hires the superintendent of Hamilton County Schools?', 'a': 'The school board',
     'wrong': ['The county mayor', 'Voters across the county', 'The governor'],
     'why': 'The 11 elected school board members hire the superintendent, who runs the district day to day.'},
    {'q': 'If a school board member leaves early, who fills the seat?', 'a': 'The County Commission',
     'wrong': ['The school board', 'The county mayor', 'The governor'],
     'why': 'The County Commission appoints someone to serve until voters fill the seat at the next election.'},
    {'q': 'Who appoints the members of the Hamilton County Election Commission?', 'a': 'The State Election Commission',
     'wrong': ['The County Commission', 'The county mayor', 'Voters across the county'],
     'why': 'The State Election Commission appoints all five, from both major parties. They run elections in the county.'},
    {'q': 'Who chooses the Speaker of the Tennessee House?', 'a': 'The 99 members of the State House',
     'wrong': ['Voters statewide', 'The governor', 'The State Senate'],
     'why': 'House members elect one of their own when each new General Assembly meets. Today that\u2019s {who:house-speaker}.'},
    {'q': 'Who chooses Tennessee\u2019s lieutenant governor?', 'a': 'The State Senate',
     'wrong': ['Voters statewide', 'The governor', 'The State House'],
     'why': 'Voters don\u2019t elect a lieutenant governor in Tennessee. The State Senate elects its speaker, who also holds that title. Today that\u2019s {who:lt-governor}.'},
    {'q': 'Who chooses Tennessee\u2019s secretary of state, treasurer and comptroller?', 'a': 'The legislature, with both chambers voting together',
     'wrong': ['Voters statewide', 'The governor', 'The Tennessee Supreme Court'],
     'why': 'The House and Senate meet in a joint session to elect all three.'},
    {'q': 'Who appoints Tennessee\u2019s attorney general?', 'a': 'The Tennessee Supreme Court',
     'wrong': ['Voters statewide', 'The governor', 'The legislature'],
     'why': 'The five justices of the Tennessee Supreme Court appoint the attorney general to an eight-year term. Today that\u2019s {who:attorney-general}.'},
    {'q': 'How does someone join the Tennessee Supreme Court?', 'a': 'The governor appoints and the legislature confirms',
     'wrong': ['Voters pick from candidates in each district', 'The attorney general appoints them', 'The other justices choose'],
     'why': 'After that, voters decide in a yes-or-no vote in August whether to keep each justice.'},
    {'q': 'Who elects Tennessee\u2019s two U.S. senators?', 'a': 'Voters statewide',
     'wrong': ['The legislature', 'The State Senate', 'Voters in each congressional district'],
     'why': 'Every Tennessee voter can vote for U.S. Senate. The two seats are up in different years. Before 1913, state legislatures chose U.S. senators.'},
]

GOV = {'state': 'TN', 'name': 'Tennessee', 'title': 'How government works',
       'sub': 'Tennessee, Hamilton County and Chattanooga',
       'levels': [OVERVIEW, CITY, COUNTY, STATE, FEDERAL, WORDS], 'quiz': QUIZ}
