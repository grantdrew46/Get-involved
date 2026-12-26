"""Real groups, meetings, officials and election info for the Hamilton County, TN hub.

Gathered from public sources on Dec 23, 2026. Each record keeps the link it came from.
build_pwa.py bundles this into the app, and make_sheet.py writes it into the spreadsheet.
"""

AS_OF = '2026-12-23'

CITY = 'https://chattanooga.gov/government/city-council'
TNGOP = 'https://www.tngop.org/meetings'
HCGOP = 'https://hcgop.com/'
COMM_CAL = 'https://www.hamiltontn.gov/pdf/commission/2026%20Commission%20Calendar.pdf'
BOARDBOOK = 'https://manuals.boardbook.org/Public/Organization/571'
ELECT = 'https://elect.hamiltontn.gov/'
RESULTS_2026 = 'https://elect.hamiltontn.gov/ElectionArchives/2026.aspx'
ON_BALLOT = 'https://elect.hamiltontn.gov/ontheballot.aspx'
CITY_2025 = 'https://elect.hamiltontn.gov/Portals/12/Archives/2025/2025CityofChatt/2503Mar25OfficialResults.pdf'
CTAS = 'https://www.ctas.tennessee.edu/county/hamilton'
HCS_BP = 'https://ballotpedia.org/Hamilton_County_Schools,_Tennessee'
TFP_SCHOOL = 'https://www.timesfreepress.com/?p=387'
TFP_STATE = 'https://www.timesfreepress.com/news/2026/nov/03/hakeem-reelected-in-chattanooga-statehouse-seat-and-other-election-results/'
WTVC_COUNTY = 'https://newschannel9.com/news/local/amilton-county-election-brings-upsets-new-faces-to-commission-and-school-board-joshua-wichman-montrell-besley-katie-perkins-complacent-republicans-local-election'
TFP_CLERK = 'https://www.timesfreepress.com/news/2026/aug/06/dean-weaver-win-hamilton-county-clerk-races/'
TFP_FORD = 'https://www.timesfreepress.com/news/2026/oct/29/ford-appointment-clearly-best-choice/'
GOV_ELECT = 'https://www.tn.gov/governor/news/2026/11/3/gov--lee-congratulates-governor-elect-marsha-blackburn.html'
HOUSE = 'https://www.capitol.tn.gov/house/members/'
SENATE = 'https://www.capitol.tn.gov/senate/members/'
GOVOTE = 'https://govotetn.gov/'

from gov_tn import GOV

HUB = {
    'v': 1,
    'hub': {
        'name': 'Get involved',
        'place': 'Chattanooga',
        'tagline': '',
        'tz': 'America/New_York',
        'report': {'form': '', 'email': 'grantqwerty@gmail.com'},
        'welcome': ("You don't need experience or a title to get involved. Watch a City Council or County Commission meeting, "
                    "visit a party or civic group, or sign up to work the polls. Pick one, go once, and introduce yourself."),
        'faq': [
            {'q': 'Can anyone go to these meetings?', 'a': 'City Council, County Commission and school board meetings are open to the public. For party and club meetings, reach out to the group first. Each group page has its contact.'},
            {'q': 'Which groups are partisan?', 'a': 'The Hamilton County Republican Party and its clubs are partisan. The government meetings, the Election Commission, the League of Women Voters and Mocs Go Vote are nonpartisan.'},
            {'q': 'What happens at a council or commission meeting?', 'a': 'Members work through a posted agenda and vote. There is time for public comment, and it is fine to just watch.'},
            {'q': 'How sure are these times?', 'a': 'Each meeting says where its time came from: an official calendar, or a public listing such as a party page or news story. Holidays and special sessions move dates, so check the source before you go.'},
            {'q': 'Do I need to be registered to vote?', 'a': 'Not to attend. To check or update your registration, use GoVoteTN.gov or call the Election Commission at (423) 209-8683.'},
        ],
        'links': [
            {'label': 'Check your registration and sample ballot (GoVoteTN)', 'url': GOVOTE},
            {'label': 'Hamilton County Election Commission', 'url': ELECT},
            {'label': 'Become a poll official', 'url': 'https://elect.hamiltontn.gov/VoterInfo/PollOfficialSignUp.aspx'},
        ],
    },
    'groups': [
        {'id': 'hcgop', 'name': 'Hamilton County Republican Party', 'short': 'GOP', 'color': '#c62839',
         'focus': 'The county Republican Party: a monthly meeting, plus clubs for younger members and others',
         'about': 'The local Republican Party organization. Its website lists affiliated clubs, including the Young Republicans and two Republican Women clubs.',
         'tags': ['learn', 'leadership', 'volunteer'], 'membership': 'Ask the party about membership.',
         'tip': 'The meeting place changes from month to month. Check the party website or call before you go.',
         'contact': '(423) 218-9116 \u00b7 PO Box 4451, Chattanooga, TN 37405', 'email': '', 'web': HCGOP, 'social': '', 'signup': '',
         'src': TNGOP},
        {'id': 'hcyr', 'name': 'Hamilton County Young Republicans', 'short': 'YR', 'color': '#f0742c',
         'focus': 'Republicans ages 18 to 40',
         'about': 'The county party lists the Young Republicans as its club for ages 18 to 40. Meetups are posted on their Facebook page.',
         'tags': ['young', 'social', 'volunteer'], 'membership': 'For ages 18 to 40.',
         'tip': 'Message them on Facebook to ask when the next meetup is.',
         'contact': '', 'email': '', 'web': '', 'social': 'https://www.facebook.com/HamiltonCountyYR/', 'signup': '',
         'when': 'No regular schedule is posted. The club announces meetups one at a time on Facebook.',
         'src': HCGOP},
        {'id': 'rwomen', 'name': 'Republican Women clubs', 'short': 'RW', 'color': '#9a6b3f',
         'focus': 'Hamilton County Republican Women and Chattanooga Republican Women',
         'about': 'Two clubs listed on the county party website. Both post their meetings on Facebook.',
         'tags': ['social', 'issues', 'volunteer'], 'membership': '',
         'tip': 'Find both clubs through the county party website, then follow the one that fits.',
         'contact': '', 'email': '', 'web': HCGOP, 'social': '', 'signup': '',
         'when': 'Each club posts its own meetings on Facebook; no regular public schedule is listed.',
         'src': HCGOP},
        {'id': 'pachyderm', 'name': 'Hamilton County Pachyderm Club', 'short': 'PC', 'color': '#5b6b82',
         'focus': 'Republican club with a weekly Monday noon meeting',
         'about': 'Local news reported its Feb. 9, 2026 meeting at the Chattanooga Masonic Event Center.',
         'tags': ['issues', 'learn'], 'membership': '',
         'tip': 'The place below comes from a news report. Confirm it before your first visit.',
         'contact': '', 'email': '', 'web': '', 'social': '', 'signup': '',
         'src': ''},
        {'id': 'council', 'name': 'Chattanooga City Council', 'short': 'CC', 'color': '#2f7fd6',
         'focus': 'The city\u2019s nine-member council meets in public every Tuesday',
         'about': 'The council passes city ordinances and the city budget. Public comment comes at the end of the 3:30 p.m. meeting.',
         'tags': ['learn', 'issues'], 'membership': 'Open to the public.',
         'tip': 'Arrive a few minutes early. Watching without speaking is completely normal.',
         'contact': 'Council office: (423) 643-7170 \u00b7 1000 Lindsay St, Chattanooga, TN 37402', 'email': 'council-clerk@chattanooga.gov',
         'web': CITY, 'social': '', 'signup': '', 'src': CITY},
        {'id': 'commission', 'name': 'Hamilton County Commission', 'short': 'HC', 'color': '#4b5ea8',
         'focus': 'County Commission meetings on the 1st and 3rd Wednesdays at 5 p.m.',
         'about': 'The 11 commissioners set the county budget and property tax rate and vote on county business. Each meeting is followed by an agenda session.',
         'tags': ['learn', 'issues'], 'membership': 'Open to the public.',
         'tip': 'The Courthouse has security at the door, so leave a little extra time.',
         'contact': 'Commission office: (423) 209-7200 \u00b7 401 Courthouse, 625 Georgia Ave, Chattanooga, TN 37402', 'email': '',
         'web': 'https://www.hamiltontn.gov/', 'social': '', 'signup': '', 'src': COMM_CAL},
        {'id': 'schoolboard', 'name': 'Hamilton County Board of Education', 'short': 'BE', 'color': '#3a9e4f',
         'focus': 'School board work sessions at 4:30 p.m. and meetings at 6 p.m., on Thursdays',
         'about': 'The 11-member board sets school policy, approves the schools budget, and appoints and oversees the superintendent. Dates for 2027 are not posted yet.',
         'tags': ['learn', 'issues'], 'membership': 'Open to the public.',
         'tip': 'The board\u2019s BoardBook page lists each meeting and agenda once it is set.',
         'contact': 'Board Room, 3074 Claude Ramsey Pkwy, Chattanooga, TN 37421', 'email': 'hcdeboardmembers@hcde.org',
         'web': BOARDBOOK, 'social': '', 'signup': '', 'when': 'Board meetings are on a Thursday at 6 p.m., after a 4:30 p.m. work session. Most months it\u2019s the third Thursday; BoardBook posts the exact date and agenda.',
         'agenda': 'https://manuals.boardbook.org/Public/Organization/571',
         'src': BOARDBOOK},
        {'id': 'elections', 'name': 'Hamilton County Election Commission', 'short': 'EC', 'color': '#0f9d8a',
         'focus': 'Work the polls as a poll official on Election Day',
         'about': 'The Election Commission runs every election in the county and recruits poll officials for early voting and Election Day.',
         'tags': ['volunteer', 'learn'], 'membership': '',
         'tip': 'Sign up online, and the office will contact you before the next election.',
         'contact': '(423) 209-8683 \u00b7 700 River Terminal Rd, Chattanooga, TN 37406 \u00b7 Mon\u2013Fri 8 a.m.\u20134 p.m.', 'email': 'vote@hamiltontn.gov',
         'web': ELECT, 'social': '', 'signup': 'https://elect.hamiltontn.gov/VoterInfo/PollOfficialSignUp.aspx', 'when': 'The five commissioners meet as needed, with extra meetings around each election. Agendas are posted on the Election Commission\u2019s website.',
         'agenda': 'https://elect.hamiltontn.gov/CurrentAgenda.aspx',
         'src': ELECT},
        {'id': 'lwv', 'name': 'League of Women Voters of Chattanooga', 'short': 'LWV', 'color': '#d99a00',
         'focus': 'Nonpartisan group that works on voter information and registration',
         'about': 'The local chapter of the League of Women Voters.',
         'tags': ['learn', 'volunteer', 'issues'], 'membership': '',
         'tip': 'Their website posts forums and volunteer days.',
         'contact': '', 'email': '', 'web': 'https://lwvchattanooga.wordpress.com/', 'social': '', 'signup': '',
         'when': 'Forums and volunteer days are posted on the chapter\u2019s website; no regular schedule is listed.',
         'src': 'https://lwvchattanooga.wordpress.com/'},
        {'id': 'mocsvote', 'name': 'UTC Mocs Go Vote', 'short': 'MGV', 'color': '#e0457b',
         'focus': 'UTC\u2019s nonpartisan student voter initiative',
         'about': 'Run by UTC\u2019s Dean of Students office to help students register and vote.',
         'tags': ['campus', 'young', 'volunteer'], 'membership': 'For UTC students.',
         'tip': '', 'contact': '', 'email': '', 'web': 'https://www.utc.edu/dean-students/mocs-go-vote', 'social': '', 'signup': '',
         'when': 'Events cluster around registration deadlines and elections; watch UTC\u2019s Mocs Go Vote page.',
         'src': 'https://www.utc.edu/dean-students/mocs-go-vote'},
    ],
    'events': [
        {'id': 'council-weekly', 'group': 'council', 'title': 'City Council meeting', 'type': 'meeting', 'freq': 'weekly', 'nth': 1, 'wd': 2,
         'from': '', 'until': '', 'start': '15:30', 'end': '', 'tz': '', 'place': 'Assembly Room, City Council Building',
         'address': '1000 Lindsay St, Chattanooga, TN 37402', 'online': '', 'first': True,
         'agenda': 'https://chattanooga.gov/stay-informed/council-agendas-minutes', 'watch': 'https://www.youtube.com/@chattanoogacitycouncil8743',
         'notes': 'Public comment is at the end of the meeting. Holiday weeks can be skipped, so check the agenda.', 'changes': {},
         'sure': 'official', 'src': CITY},
        {'id': 'commission-1st', 'group': 'commission', 'title': 'County Commission meeting', 'type': 'meeting', 'freq': 'monthly', 'nth': 1, 'wd': 3,
         'from': '', 'until': '', 'start': '17:00', 'end': '', 'tz': '', 'place': 'Courthouse, 4th floor (Room 402)',
         'address': '625 Georgia Ave, Chattanooga, TN 37402', 'online': '', 'first': False,
         'notes': 'An agenda session follows the meeting. Now and then a meeting moves to another Wednesday (in 2026, May 27 and Oct. 28), so check the county\u2019s current agenda before you go.',
         'agenda': 'https://hamiltontn.gov/CurrentAgenda.aspx', 'watch': 'https://www.youtube.com/@HamiltonCountyTN', 'changes': {},
         'sure': 'official', 'src': COMM_CAL},
        {'id': 'commission-3rd', 'group': 'commission', 'title': 'County Commission meeting', 'type': 'meeting', 'freq': 'monthly', 'nth': 3, 'wd': 3,
         'from': '', 'until': '', 'start': '17:00', 'end': '', 'tz': '', 'place': 'Courthouse, 4th floor (Room 402)',
         'address': '625 Georgia Ave, Chattanooga, TN 37402', 'online': '', 'first': False,
         'notes': 'An agenda session follows the meeting. Now and then a meeting moves to another Wednesday (in 2026, May 27 and Oct. 28), so check the county\u2019s current agenda before you go.',
         'agenda': 'https://hamiltontn.gov/CurrentAgenda.aspx', 'watch': 'https://www.youtube.com/@HamiltonCountyTN', 'changes': {},
         'sure': 'official', 'src': COMM_CAL},
        {'id': 'hcgop-monthly', 'group': 'hcgop', 'title': 'Monthly party meeting', 'type': 'meeting', 'freq': 'monthly', 'nth': 3, 'wd': 1,
         'from': '', 'until': '', 'start': '18:30', 'end': '', 'tz': '', 'place': 'Location varies, posted by the party',
         'address': '', 'online': '', 'first': False,
         'notes': 'Listed on the Tennessee Republican Party\u2019s meetings page. The place changes, so check hcgop.com first.', 'changes': {},
         'sure': 'reported', 'src': TNGOP},
        {'id': 'schoolboard-monthly', 'group': 'schoolboard', 'title': 'School board meeting', 'type': 'meeting', 'freq': 'monthly', 'nth': 3, 'wd': 4,
         'from': '', 'until': '', 'start': '18:00', 'end': '', 'tz': '', 'place': 'Board Room, Hamilton County Schools Central Office',
         'address': '3074 Claude Ramsey Pkwy, Chattanooga, TN 37421', 'online': '', 'first': False,
         'notes': 'A work session starts at 4:30 p.m. the same day. Most months the board meets on the third Thursday, but some months it moves to the second (in 2026, Aug. 13 and Oct. 8), so check BoardBook for the date.',
         'changes': {}, 'sure': 'reported', 'src': 'https://manuals.boardbook.org/Public/Organization/571',
         'agenda': 'https://manuals.boardbook.org/Public/Organization/571', 'watch': ''},
        {'id': 'pachyderm-weekly', 'group': 'pachyderm', 'title': 'Weekly lunch meeting', 'type': 'meeting', 'freq': 'weekly', 'nth': 1, 'wd': 1,
         'from': '', 'until': '', 'start': '12:00', 'end': '', 'tz': '', 'place': 'Chattanooga Masonic Event Center',
         'address': '551 W 21st St, Chattanooga, TN', 'online': '', 'first': False,
         'notes': 'Day, time and place come from a February 2026 news report. Confirm before you go.', 'changes': {},
         'sure': 'reported', 'src': ''},
    ],
}

# ---------- government directory ----------
# Offices: what the job is, who votes for it, how long a term runs, and which district list it belongs to.
# 'seat' says whose ballot it is on: state (all Tennessee), county, city, or a district list (cc, comm, hd, sd, cd).
OFFICES = {
    'town-board': {'label': 'Town council or commission', 'level': 'town', 'seat': 'town', 'term': 4, 'noParty': True,
                   'role': 'Governs one of the county\u2019s other cities or towns: passes its budget and local laws and oversees its services.',
                   'who': 'Voters who live in that town, in nonpartisan elections', 'chosen': 'Elected by the town\u2019s voters'},
    'circuit-judge': {'label': 'Circuit Court Judge', 'level': 'courts', 'seat': 'county', 'term': 8,
                      'role': 'Hears civil lawsuits, divorces and appeals from General Sessions Court.', 'who': 'All Hamilton County voters'},
    'criminal-judge': {'label': 'Criminal Court Judge', 'level': 'courts', 'seat': 'county', 'term': 8,
                       'role': 'Hears felony cases and appeals of misdemeanors.', 'who': 'All Hamilton County voters'},
    'chancellor': {'label': 'Chancellor', 'level': 'courts', 'seat': 'county', 'term': 8,
                   'role': 'Runs Chancery Court, which hears cases about contracts, estates, land and government decisions.', 'who': 'All Hamilton County voters'},
    'sessions-judge': {'label': 'General Sessions Judge', 'level': 'courts', 'seat': 'county', 'term': 8,
                       'role': 'Hears traffic cases, misdemeanors, small civil claims and the first steps of felony cases.', 'who': 'All Hamilton County voters'},
    'juvenile-judge': {'label': 'Juvenile Court Judge', 'level': 'courts', 'seat': 'county', 'term': 8,
                       'role': 'Hears cases about children, including delinquency, custody and support.', 'who': 'All Hamilton County voters'},
    'city-mayor': {'label': 'Mayor of Chattanooga', 'level': 'city', 'seat': 'city', 'term': 4,
                   'role': 'Runs city government day to day, including city departments, police and fire, and the proposed city budget.',
                   'who': 'Voters who live in the City of Chattanooga'},
    'city-council': {'label': 'City Council', 'level': 'city', 'seat': 'cc', 'term': 4,
                     'role': 'Passes city ordinances, approves the city budget and tax rate, and votes on zoning inside the city.',
                     'who': 'City voters in Council District {d}'},
    'county-mayor': {'label': 'County Mayor', 'level': 'county', 'seat': 'county', 'term': 4,
                     'role': 'Leads Hamilton County government: proposes the county budget and runs county departments.',
                     'who': 'All Hamilton County voters, inside and outside the cities'},
    'county-commission': {'label': 'County Commission', 'level': 'county', 'seat': 'comm', 'term': 4,
                          'role': 'The county\u2019s legislative body. Sets the county budget and property tax rate, funds the schools and votes on county business.',
                          'who': 'Voters in County Commission District {d}'},
    'sheriff': {'label': 'Sheriff', 'level': 'county', 'seat': 'county', 'term': 4,
                'role': 'Runs the Sheriff\u2019s Office, including county patrol, the jail and court security.', 'who': 'All Hamilton County voters'},
    'trustee': {'label': 'Trustee', 'level': 'county', 'seat': 'county', 'term': 4,
                'role': 'Collects county property taxes and manages county funds.', 'who': 'All Hamilton County voters'},
    'register': {'label': 'Register of Deeds', 'level': 'county', 'seat': 'county', 'term': 4,
                 'role': 'Records deeds, mortgages and other property records.', 'who': 'All Hamilton County voters'},
    'county-clerk': {'label': 'County Clerk', 'level': 'county', 'seat': 'county', 'term': 4,
                     'role': 'Handles vehicle tags and titles, marriage licenses, business licenses and similar records.', 'who': 'All Hamilton County voters'},
    'assessor': {'label': 'Assessor of Property', 'level': 'county', 'seat': 'county', 'term': 4,
                 'role': 'Sets the appraised value of every property in the county, which property taxes are based on.', 'who': 'All Hamilton County voters'},
    'circuit-clerk': {'label': 'Circuit Court Clerk', 'level': 'county', 'seat': 'county', 'term': 4,
                      'role': 'Keeps the records and collects the fees for Circuit Court cases.', 'who': 'All Hamilton County voters'},
    'criminal-clerk': {'label': 'Criminal Court Clerk', 'level': 'county', 'seat': 'county', 'term': 4,
                       'role': 'Keeps the records and collects fines and costs for criminal cases.', 'who': 'All Hamilton County voters'},
    'school-board': {'label': 'School Board', 'level': 'school', 'seat': 'comm', 'term': 4,
                     'role': 'Sets policy for Hamilton County Schools, approves the schools budget, and appoints and oversees the superintendent.',
                     'who': 'Voters in School Board District {d}, which has the same lines as County Commission District {d}'},
    'governor': {'label': 'Governor', 'level': 'state', 'seat': 'state', 'term': 4,
                 'role': 'Heads state government: signs or vetoes bills, proposes the state budget and appoints department heads.', 'who': 'All Tennessee voters'},
    'state-senate': {'label': 'State Senate', 'level': 'state', 'seat': 'sd', 'term': 4,
                     'role': 'One of 33 state senators. Votes on state laws and the state budget.', 'who': 'Voters in State Senate District {d}'},
    'state-house': {'label': 'State House', 'level': 'state', 'seat': 'hd', 'term': 2,
                    'role': 'One of 99 state representatives. Votes on state laws and the state budget.', 'who': 'Voters in State House District {d}'},
    'us-senate': {'label': 'U.S. Senate', 'level': 'federal', 'seat': 'state', 'term': 6,
                  'role': 'One of Tennessee\u2019s two U.S. senators. Votes on federal laws and confirms federal judges and cabinet members.', 'who': 'All Tennessee voters'},
    'us-house': {'label': 'U.S. House', 'level': 'federal', 'seat': 'cd', 'term': 2,
                 'role': 'Represents the district in the U.S. House, which writes federal laws and the federal budget.', 'who': 'Voters in Congressional District {d}'},
    'juvenile-clerk': {'label': 'Juvenile Court Clerk', 'level': 'county', 'seat': 'county', 'term': 4,
                       'role': 'Keeps the records and collects the fees for Juvenile Court cases.', 'who': 'All Hamilton County voters'},
    'district-attorney': {'label': 'District Attorney General', 'level': 'county', 'seat': 'county', 'term': 8,
                          'role': 'Prosecutes crimes in Hamilton County, which is Tennessee\u2019s 11th Judicial District, on behalf of the state.',
                          'who': 'All Hamilton County voters (the 11th Judicial District)', 'how': 'Countywide vote (11th Judicial District)'},
    'superintendent': {'label': 'Superintendent of Schools', 'level': 'school', 'seat': 'none', 'term': 0, 'noParty': True,
                       'role': 'Runs Hamilton County Schools day to day and carries out the school board\u2019s policies.', 'chosen': 'Hired by the school board'},
    'lt-governor': {'label': 'Lieutenant Governor', 'level': 'state', 'seat': 'none', 'term': 2,
                    'role': 'Speaker of the State Senate: presides over the Senate and is first in line if the governor\u2019s office falls vacant.',
                    'chosen': 'Elected by the State Senate as its speaker, who also holds this title'},
    'house-speaker': {'label': 'Speaker of the House', 'level': 'state', 'seat': 'none', 'term': 2,
                      'role': 'Presides over the State House and is second in line if the governor\u2019s office falls vacant.',
                      'chosen': 'Elected by the 99 members of the State House'},
    'secretary-of-state': {'label': 'Secretary of State', 'level': 'state', 'seat': 'none', 'term': 4,
                           'role': 'Oversees elections statewide, business filings, and the state library and archives.',
                           'chosen': 'Elected by the General Assembly, with both chambers voting together'},
    'treasurer': {'label': 'State Treasurer', 'level': 'state', 'seat': 'none', 'term': 2,
                  'role': 'Manages the state\u2019s money and investments, including the retirement system for state workers and teachers.',
                  'chosen': 'Elected by the General Assembly, with both chambers voting together'},
    'comptroller': {'label': 'Comptroller of the Treasury', 'level': 'state', 'seat': 'none', 'term': 2,
                    'role': 'The state\u2019s auditor: audits every state agency and local government.',
                    'chosen': 'Elected by the General Assembly, with both chambers voting together'},
    'attorney-general': {'label': 'Attorney General', 'level': 'state', 'seat': 'none', 'term': 8,
                         'role': 'The state\u2019s lawyer: represents Tennessee in court and gives legal opinions to state officials.',
                         'chosen': 'Appointed by the Tennessee Supreme Court'},
    'tn-supreme-court': {'label': 'Tennessee Supreme Court', 'level': 'state', 'seat': 'none', 'term': 8, 'noParty': True, 'seats': 5,
                         'role': 'The state\u2019s highest court. It hears appeals and has the final word on Tennessee law.',
                         'chosen': 'Appointed by the governor and confirmed by the legislature; voters then decide in a yes-or-no vote whether to keep each justice',
                         'nextText': 'Yes-or-no retention votes in August of even years', 'apptBy': 'governor', 'confBy': 'legislature'},
    'tn-court-of-appeals': {'label': 'Tennessee Court of Appeals', 'level': 'state', 'seat': 'none', 'term': 8, 'noParty': True, 'seats': 12,
                            'role': 'Hears appeals in civil cases, such as lawsuits, divorces and disputes with state agencies, from trial courts across the state. Its 12 judges sit in panels of three in Jackson, Knoxville and Nashville.',
                            'chosen': 'Appointed by the governor and confirmed by the legislature; voters then decide in a yes-or-no vote whether to keep each judge',
                            'nextText': 'Yes-or-no retention votes in August of even years', 'apptBy': 'governor', 'confBy': 'legislature'},
    'tn-court-of-criminal-appeals': {'label': 'Tennessee Court of Criminal Appeals', 'level': 'state', 'seat': 'none', 'term': 8, 'noParty': True, 'seats': 12,
                                     'role': 'Hears appeals in criminal cases, from misdemeanors to murder, from trial courts across the state. Its 12 judges sit in panels of three in Jackson, Knoxville and Nashville. Death-penalty cases go on to the Supreme Court automatically.',
                                     'chosen': 'Appointed by the governor and confirmed by the legislature; voters then decide in a yes-or-no vote whether to keep each judge',
                                     'nextText': 'Yes-or-no retention votes in August of even years', 'apptBy': 'governor', 'confBy': 'legislature'},
    'president': {'label': 'President', 'level': 'federal', 'seat': 'nation', 'term': 4, 'limit': 'two terms at most',
                  'role': 'Heads the federal government and the military, and signs or vetoes bills passed by Congress.',
                  'who': 'Voters nationwide, through the Electoral College', 'how': 'National vote through the Electoral College'},
    'vice-president': {'label': 'Vice President', 'level': 'federal', 'seat': 'nation', 'term': 4,
                       'role': 'Presides over the U.S. Senate and casts the deciding vote in a tie, and is first in line to become president.',
                       'who': 'Voters nationwide, through the Electoral College, on the same ticket as the president', 'how': 'Elected with the president'},
    'us-supreme-court': {'label': 'U.S. Supreme Court', 'level': 'federal', 'seat': 'none', 'term': 0, 'noParty': True, 'seats': 9,
                         'termText': 'For life', 'apptBy': 'president', 'confBy': 'Senate',
                         'role': 'The nation\u2019s highest court. It has the final word on what the U.S. Constitution and federal law mean.',
                         'chosen': 'Nominated by the president and confirmed by the U.S. Senate; justices serve for life'},
    'city-judge': {'label': 'City Court Judge', 'level': 'courts', 'seat': 'city', 'term': 8, 'noParty': True,
                   'role': 'Hears cases under Chattanooga city law, mostly traffic, animal and environmental (code) cases.',
                   'who': 'Voters who live in the City of Chattanooga, in a nonpartisan race'},
}
# How to address someone in each office, for the "write to them" message starters.
for k, hon in {'city-mayor': 'Mayor', 'city-council': 'Councilmember', 'county-mayor': 'Mayor', 'county-commission': 'Commissioner',
               'school-board': 'Board Member', 'sheriff': 'Sheriff', 'governor': 'Governor', 'lt-governor': 'Lt. Governor', 'house-speaker': 'Speaker',
               'state-senate': 'Senator', 'state-house': 'Representative', 'us-senate': 'Senator', 'us-house': 'Representative',
               'secretary-of-state': 'Secretary', 'treasurer': 'Treasurer', 'comptroller': 'Comptroller', 'attorney-general': 'General',
               'district-attorney': 'General', 'tn-supreme-court': 'Justice', 'superintendent': 'Dr.',
               'tn-court-of-appeals': 'Judge', 'tn-court-of-criminal-appeals': 'Judge'}.items():
    OFFICES[k]['hon'] = hon
# In a box that holds more than one kind of court, the people are grouped under each court's name, with a line on
# what that court handles (the short form of its role above).
for k, court, about in (
        ('circuit-judge', 'Circuit Court', 'Civil lawsuits, divorces and appeals from General Sessions'),
        ('criminal-judge', 'Criminal Court', 'Felony trials and appeals of misdemeanors'),
        ('chancellor', 'Chancery Court', 'Contracts, estates, land and government decisions'),
        ('sessions-judge', 'General Sessions Court', 'Traffic, misdemeanors, small claims and the first steps of felony cases'),
        ('juvenile-judge', 'Juvenile Court', 'Cases about children: delinquency, custody and support'),
        ('district-attorney', 'District Attorney', 'Prosecutes crimes for the state'),
        ('tn-supreme-court', 'Tennessee Supreme Court', 'The state\u2019s highest court: the final word on Tennessee law'),
        ('tn-court-of-appeals', 'Court of Appeals', 'Appeals in civil cases from trial courts across the state'),
        ('tn-court-of-criminal-appeals', 'Court of Criminal Appeals', 'Appeals in criminal cases from trial courts across the state')):
    OFFICES[k].update({'court': court, 'about': about})
# Tennessee's appellate judges have needed the legislature's confirmation only since voters amended the state constitution
# in November 2014. A judge who took the seat before then shows this instead of the party that led the legislature.
for k, short in (('tn-supreme-court', 'Supreme Court'), ('tn-court-of-appeals', 'Court of Appeals'), ('tn-court-of-criminal-appeals', 'Criminal Appeals')):
    OFFICES[k].update({'short': short, 'confFrom': '2014-11', 'preConf': 'No legislative vote back then',
                       'preConfLong': 'No vote: judges named before November 2014 took office without one'})
# Seats, term limits and how each elected office is chosen, for the at-a-glance list.
for k, extra in {
    'city-mayor': {'limit': 'two in a row at most', 'how': 'Citywide vote; a majority wins'},
    'city-council': {'seats': 9, 'limit': 'no term limit', 'how': 'District vote; a majority wins'},
    'county-mayor': {'limit': 'no term limit'},
    'county-commission': {'seats': 11},
    'school-board': {'seats': 11, 'limit': 'staggered', 'how': 'District vote, partisan'},
    'governor': {'limit': 'two in a row at most'},
    'state-senate': {'seats': 33, 'limit': 'staggered'},
    'state-house': {'seats': 99},
    'us-senate': {'seats': 2, 'limit': 'staggered'},
    'us-house': {'seats': 9},
}.items():
    OFFICES[k].update(extra)

COUNCIL_ROW = '1000 Lindsay St, Chattanooga, TN 37402'
COURTHOUSE = '625 Georgia Ave, Chattanooga, TN 37402'
CORDELL = 'Cordell Hull Building, 425 Rep. John Lewis Way N, Nashville, TN 37243'
OPENSTATES = 'https://github.com/openstates/people/tree/main/data/tn/legislature'
MTAS_CHA = 'https://www.mtas.tennessee.edu/city/Chattanooga'
NC9_CHAIR = 'https://newschannel9.com/news/local/eversole-declines-hamilton-county-commission-chair-nomination-as-smith-prevails'
CAPITOL = 'State Capitol, 600 Dr. Martin L. King Jr. Blvd, Nashville, TN 37243'
TNCOURTS = 'https://www.tncourts.gov/'
OS_EXEC = 'https://github.com/openstates/people/tree/main/data/tn/executive'


def o(oid, name, office, district='', party='', title='', since='', term='', last='', phone='', email='', web='', address='', area='', note='', src='', frm='', until='', appt='', appointer='', conf='', won=''):
    return {'id': oid, 'name': name, 'office': office, 'district': district, 'party': party, 'title': title, 'since': since,
            'term': term, 'last': last, 'from': frm, 'until': until, 'phone': phone, 'email': email, 'web': web,
            'address': address, 'area': area, 'note': note, 'src': src, 'appt': appt, 'appointer': appointer, 'conf': conf, 'won': won}


CLERK_NOTE = 'No personal city email is listed, so email goes to the Clerk to Council\u2019s office.'
COUNCIL = [
    ('1', 'Chip Henderson', '(423) 643-7186', 'cchenderson@chattanooga.gov', '', 'April 2013', 'First elected in 2013.'),
    ('2', 'Jenny Hill', '(423) 643-7187', 'jhill@chattanooga.gov', '', '2021', ''),
    ('3', 'Jeff Davis', '(423) 643-7188', '', 'Chair', 'April 2025', ''),
    ('4', 'Cody Harvey', '(423) 643-7184', '', '', 'April 2025', ''),
    ('5', 'Dennis Clark', '(423) 643-7183', '', '', 'April 2025', ''),
    ('6', 'Jenni Berz', '(423) 643-7181', '', '', 'April 2025', ''),
    ('7', 'Raquetta Dotley', '(423) 643-7180', 'rdotley@chattanooga.gov', '', '2021', ''),
    ('8', 'Marvene Noel', '(423) 643-7182', 'mnoel@chattanooga.gov', '', 'March 2022', 'First appointed in March 2022, then elected.'),
    ('9', 'Ron Elliott', '(423) 643-7185', '', 'Vice Chair', 'April 2025', ''),
]
COMMISSION = [
    ('1', 'Gene-o Shipley', 'R', '', '', '', 'district1@hamiltontn.gov'),
    ('2', 'Chip Baker', 'R', '', 'Signal Mountain area', '', 'district2@hamiltontn.gov'),
    ('3', 'Ken Smith', 'R', 'Chairman', 'Hixson, Lakesite', 'Chosen as chairman again in September 2026.', 'district3@hamiltontn.gov'),
    ('4', 'Warren Mackey', 'D', '', '', '', 'district4@hamiltontn.gov'),
    ('5', 'Katherlyn Geter', 'D', '', 'Brainerd, Tyner', 'Also served on the commission from 2018 to 2022. Use the email form on the district page.', ''),
    ('6', 'David Sharpe', 'D', '', 'Red Bank, North Chattanooga', '', 'district6@hamiltontn.gov'),
    ('7', 'Lee Helton', 'R', '', 'East Brainerd, Westview', '', 'district7@hamiltontn.gov'),
    ('8', 'Joshua Wichman', 'D', '', 'East Ridge, Concord', 'New in 2026. Use the email form on the district page.', ''),
    ('9', 'Steve Highlander', 'R', 'Chairman Pro Tempore', '', '', 'district9@hamiltontn.gov'),
    ('10', 'Jeff Eversole', 'R', '', 'Ooltewah area', '', 'district10@hamiltontn.gov'),
    ('11', 'Montrell Besley', 'D', '', 'Alton Park, East Lake, Lookout Mountain, Lookout Valley', 'New in 2026. Use the email form on the district page.', ''),
]
AREA = {d: a for d, _, _, _, a, _, _ in COMMISSION}
SCHOOL = [
    ('1', 'Steve Slater', 'R', '', 'Sept 2024', 'Sept 2024', 'Aug 1, 2024', ''),
    ('2', 'Ben Daugherty', 'R', 'Vice Chair', 'Sept 2024', 'Sept 2024', 'Aug 1, 2024', ''),
    ('3', 'Ashley R. Dillon', 'R', '', 'Sept 2026', 'Sept 2026', 'Aug 6, 2026', 'New in 2026.'),
    ('4', 'Jackie Anderson Thomas', 'D', '', 'Sept 2024', 'Sept 2024', 'Aug 1, 2024', ''),
    ('5', 'Thessela White', 'D', '', 'Sept 2026', 'Sept 2026', 'Aug 6, 2026', 'New in 2026.'),
    ('6', 'Ben Connor', 'D', '', '2022', 'Sept 2026', 'Aug 6, 2026', 'First elected in 2022.'),
    ('7', 'Jodi Schaffer', 'R', 'Chair', 'Sept 2024', 'Sept 2024', 'Aug 1, 2024', ''),
    ('8', 'Katie Perkins', 'D', '', 'Sept 2026', 'Sept 2026', 'Aug 6, 2026', 'New in 2026.'),
    ('9', 'Gary Kuehn', 'R', '', 'Sept 2022', 'Sept 2026', 'Aug 6, 2026', 'First elected in 2022.'),
    ('10', 'Felice Hadden', 'R', '', 'Sept 2024', 'Sept 2024', 'Aug 1, 2024', ''),
    ('11', 'Sherrie Guinn Ford', 'R', '', 'Oct 2026', '', '', 'Appointed by the County Commission on Oct. 28, 2026 to fill a vacancy. She ran for this seat as a Republican in 2024.'),
]
# Hamilton County's state legislators, from Open States (which copies the General Assembly's member pages).
LEGISLATORS = [
    ('watson', 'Bo Watson', 'state-senate', '11', '2007', 'Nov 2026', 'Nov 3, 2026', '615-741-3227', 'sen.bo.watson@capitol.tn.gov', 'Room 706', 'https://www.capitol.tn.gov/senate/members/s11.html'),
    ('gardenhire', 'Todd Gardenhire', 'state-senate', '10', 'Nov 2012', 'Nov 2024', 'Nov 5, 2024', '615-741-6682', 'sen.todd.gardenhire@capitol.tn.gov', 'Room 716', 'https://www.capitol.tn.gov/senate/members/s10.html'),
    ('martin', 'Greg Martin', 'state-house', '26', 'April 2022', 'Nov 2026', 'Nov 3, 2026', '615-741-2548', 'rep.greg.martin@capitol.tn.gov', 'Room 586', 'https://www.capitol.tn.gov/house/members/h26.html'),
    ('reneau', 'Michele Reneau', 'state-house', '27', 'Nov 2024', 'Nov 2026', 'Nov 3, 2026', '615-741-2746', 'rep.michele.reneau@capitol.tn.gov', 'Room 522', 'https://www.capitol.tn.gov/house/members/h27.html'),
    ('hakeem', 'Yusuf Hakeem', 'state-house', '28', 'Nov 2018', 'Nov 2026', 'Nov 3, 2026', '615-741-2702', 'rep.yusuf.hakeem@capitol.tn.gov', 'Room 524', 'https://www.capitol.tn.gov/house/members/h28.html'),
    ('vital', 'Greg Vital', 'state-house', '29', 'Sept 2021', 'Nov 2026', 'Nov 3, 2026', '615-741-3025', 'rep.greg.vital@capitol.tn.gov', 'Room 550', 'https://www.capitol.tn.gov/house/members/h29.html'),
    ('helton-haynes', 'Esther Helton-Haynes', 'state-house', '30', 'Nov 2018', 'Nov 2026', 'Nov 3, 2026', '615-741-1934', 'rep.esther.helton@capitol.tn.gov', 'Room 502', 'https://www.capitol.tn.gov/house/members/h30.html'),
]

# The 24 judges of Tennessee's two appeals courts, by section, as each court lists them on tncourts.gov (Dec 2026). When each
# took the seat is from tn.gov and tncourts.gov appointment and confirmation notices, Ballotpedia and Wikipedia.
COA, CCA = 'https://www.tncourts.gov/courts/court-appeals', 'https://www.tncourts.gov/courts/court-criminal-appeals'
APPEALS = [
    ('coa-mcclarty', 'John W. McClarty', 'tn-court-of-appeals', 'Eastern Section', 'Jan 2009', ''),
    ('coa-frierson', 'Thomas R. Frierson II', 'tn-court-of-appeals', 'Eastern Section', 'Feb 2013', ''),
    ('coa-davis', 'Kristi M. Davis', 'tn-court-of-appeals', 'Eastern Section', 'Aug 2020', ''),
    ('coa-phillips', 'William E. Phillips II', 'tn-court-of-appeals', 'Eastern Section', 'March 2026', ''),
    ('coa-clement', 'Frank G. Clement Jr.', 'tn-court-of-appeals', 'Middle Section', '2003', ''),
    ('coa-bennett', 'Andy D. Bennett', 'tn-court-of-appeals', 'Middle Section', 'Sept 2007', ''),
    ('coa-mcbrayer', 'W. Neal McBrayer', 'tn-court-of-appeals', 'Middle Section', 'May 2014', ''),
    ('coa-usman', 'Jeffrey Usman', 'tn-court-of-appeals', 'Middle Section', 'Sept 2022', ''),
    ('coa-stafford', 'J. Steven Stafford', 'tn-court-of-appeals', 'Western Section', 'June 2008', ''),
    ('coa-mcgee', 'Carma Dennis McGee', 'tn-court-of-appeals', 'Western Section', '2019', ''),
    ('coa-smith', 'Valerie L. Smith', 'tn-court-of-appeals', 'Western Section', 'March 2025', ''),
    ('coa-maroney', 'Steven W. Maroney', 'tn-court-of-appeals', 'Western Section', 'March 2026', ''),
    ('cca-montgomery', 'Robert H. Montgomery Jr.', 'tn-court-of-criminal-appeals', 'Eastern Section', 'Sept 2014', ''),
    ('cca-greenholtz', 'Tom Greenholtz', 'tn-court-of-criminal-appeals', 'Eastern Section', 'Sept 2022',
     'He was a Hamilton County Criminal Court judge from 2015 until he joined this court.'),
    ('cca-sword', 'Steven W. Sword', 'tn-court-of-criminal-appeals', 'Eastern Section', 'March 2025', ''),
    ('cca-street', 'Stacy L. Street', 'tn-court-of-criminal-appeals', 'Eastern Section', 'July 2026', ''),
    ('cca-wedemeyer', 'Robert W. Wedemeyer', 'tn-court-of-criminal-appeals', 'Middle Section', '2000', ''),
    ('cca-holloway', 'Robert L. Holloway Jr.', 'tn-court-of-criminal-appeals', 'Middle Section', 'Aug 2014', ''),
    ('cca-easter', 'Timothy L. Easter', 'tn-court-of-criminal-appeals', 'Middle Section', 'Sept 2014', ''),
    ('cca-ayers', 'Jill Bartee Ayers', 'tn-court-of-criminal-appeals', 'Middle Section', 'Aug 2021', ''),
    ('cca-mcmullen', 'Camille R. McMullen', 'tn-court-of-criminal-appeals', 'Western Section', 'June 2008', ''),
    ('cca-dyer', 'J. Ross Dyer', 'tn-court-of-criminal-appeals', 'Western Section', 'April 2016', ''),
    ('cca-campbell', 'John W. Campbell', 'tn-court-of-criminal-appeals', 'Western Section', 'Feb 2022', ''),
    ('cca-wilson', 'Matthew Wilson', 'tn-court-of-criminal-appeals', 'Western Section', 'March 2023', ''),
]

OFFICIALS = (
    [o('kelly', 'Tim Kelly', 'city-mayor', party='N', since='April 2021', term='April 2025', last='Mar 4, 2025', phone='(423) 643-7800',
       email='mayor@chattanooga.gov', web='https://mayor.chattanooga.gov/', address='City Hall, 101 E 11th St, Chattanooga, TN 37402',
       note='Serving his second and final term.', src=MTAS_CHA)]
    + [o('cc' + d, n, 'city-council', d, 'N', t, s, 'April 2025', 'Spring 2025', ph, em or 'council-clerk@chattanooga.gov', CITY, COUNCIL_ROW, '',
         ' '.join(x for x in [nt, '' if em else CLERK_NOTE] if x), MTAS_CHA)
       for d, n, ph, em, t, s, nt in COUNCIL]
    + [o('wamp', 'Weston Wamp', 'county-mayor', party='R', since='Sept 2022', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-6100',
         email='countymayor@hamiltontn.gov', web='https://www.hamiltontn.gov/mayor.aspx', address='208 Courthouse, ' + COURTHOUSE,
         note='Re-elected in 2026 to his second and final term.', src=WTVC_COUNTY)]
    + [o('hc' + d, n, 'county-commission', d, p, t, '', 'Sept 2026', 'Aug 6, 2026', '(423) 209-7200', em,
         'https://www.hamiltontn.gov/District%s.aspx' % d, '401 Courthouse, ' + COURTHOUSE, a, nt, NC9_CHAIR if t else CTAS)
       for d, n, p, t, a, nt, em in COMMISSION]
    + [o('sb' + d, n, 'school-board', d, p, t, s, tm, la, '', 'hcdeboardmembers@hcde.org', 'https://hcschools.org/',
         '3074 Claude Ramsey Pkwy, Chattanooga, TN 37421', AREA.get(d, ''), nt, TFP_FORD if d == '11' else HCS_BP if tm == 'Sept 2024' else TFP_SCHOOL)
       for d, n, p, t, s, tm, la, nt in SCHOOL]
    + [
        o('garrett', 'Austin Garrett', 'sheriff', party='R', since='Sept 2022', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-7000', email='agarrett@hcsheriff.gov',
          web='https://www.hcsheriff.gov/', address='Ground Floor, Courts Building, 600 Market St, Chattanooga, TN 37402', src=CTAS),
        o('hullander', 'Bill Hullander', 'trustee', party='R', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-7270', email='bhullander@hamiltontn.gov',
          address='Room 210, ' + COURTHOUSE, src=CTAS),
        o('gravitt', 'Marc Gravitt', 'register', party='R', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-6560', email='mgravitt@hamiltontn.gov',
          address='400 Courthouse, ' + COURTHOUSE, src=CTAS),
        o('weaver', 'Brooke Weaver', 'county-clerk', party='R', since='Sept 2026', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-6520',
          note='New in 2026. She was the office\u2019s chief deputy clerk and succeeds Bill Knowles, who served from 1974.', src=TFP_CLERK),
        o('haynes', 'Marty Haynes', 'assessor', party='R', since='Sept 2016', term='Sept 2024', last='Aug 1, 2024', phone='(423) 209-7300', email='martyh@hamiltontn.gov',
          address='6135 Heritage Park Dr, Chattanooga, TN 37416', src=CTAS),
        o('henry', 'Larry Henry', 'circuit-clerk', party='R', since='Sept 2014', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-6700', email='lhenry@hamiltontn.gov', src=CTAS),
        o('dean', 'Vince Dean', 'criminal-clerk', party='R', since='Sept 2014', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-7500', email='vinced@hamiltontn.gov',
          note='Re-elected in 2026 after three terms.', src=TFP_CLERK),
        o('lee', 'Bill Lee', 'governor', party='R', since='Jan 2019', term='Jan 2023', last='Nov 8, 2022', phone='(615) 741-2001',
          web='https://www.tn.gov/governor.html', address='State Capitol, 600 Dr. Martin L. King Jr. Blvd, Nashville, TN 37243',
          note='Term-limited. His term ends when the new governor is sworn in.', src=OPENSTATES.replace('legislature', 'executive'), until='2027-01-16'),
        o('blackburn-gov', 'Marsha Blackburn', 'governor', party='R', term='Jan 2027', last='Nov 3, 2026', phone='(615) 741-2001',
          web='https://www.tn.gov/governor.html', address='State Capitol, 600 Dr. Martin L. King Jr. Blvd, Nashville, TN 37243',
          note='Elected Nov. 3, 2026. She plans to appoint her own successor in the U.S. Senate.', src=GOV_ELECT, frm='2027-01-16'),
    ]
    + [o(i, n, off, d, 'R' if i != 'hakeem' else 'D', since=s, term=tm, last=la, phone=ph, email=em, web=web,
         address=room + ', ' + CORDELL, src=OPENSTATES) for i, n, off, d, s, tm, la, ph, em, room, web in LEGISLATORS]
    + [
        o('president', 'Donald J. Trump', 'president', '', 'R', since='Jan 2025 (also 2017-2021)', term='Jan 2025', last='Nov 5, 2024', phone='(202) 456-1111',
          web='https://www.whitehouse.gov/contact/', address='The White House, 1600 Pennsylvania Avenue NW, Washington, DC 20500', area='United States',
          note='Second term began Jan 20, 2025. The Constitution allows no more than two terms.', src='https://www.whitehouse.gov/administration/'),
        o('vice-president', 'JD Vance', 'vice-president', '', 'R', since='Jan 2025', term='Jan 2025', last='Nov 5, 2024', phone='(202) 456-1111',
          web='https://www.whitehouse.gov/contact/', address='The White House, 1600 Pennsylvania Avenue NW, Washington, DC 20500', area='United States',
          note='Elected on the same ticket as the president. Presides over the U.S. Senate and breaks tie votes.', src='https://www.whitehouse.gov/administration/'),
        o('hagerty', 'Bill Hagerty', 'us-senate', 'Class 2', 'R', since='Jan 2021', last='Nov 3, 2026', phone='(423) 752-5337',
          web='https://www.hagerty.senate.gov/', address='Chattanooga office: 900 Georgia Ave, Suite 260, Chattanooga, TN 37402',
          note='Re-elected Nov. 3, 2026; the new six-year term starts Jan. 3, 2027. Washington office: (202) 224-4944.',
          src='https://www.hagerty.senate.gov/office-locations/'),
        o('blackburn-sen', 'Marsha Blackburn', 'us-senate', 'Class 1', 'R', since='Jan 2019', last='Nov 5, 2024', phone='(423) 541-2939',
          web='https://www.blackburn.senate.gov/', address='Chattanooga office: 10 W. M.L. King Blvd, 6th Floor, Chattanooga, TN 37402',
          note='Leaving the Senate to become governor. The governor appoints a replacement who serves until the November 2028 election. Washington office: (202) 224-3344.',
          src='https://www.govinfo.gov/content/pkg/CDIR-2022-10-26/html/CDIR-2022-10-26-TN.htm', until='2027-01-16'),
        o('fleischmann', 'Chuck Fleischmann', 'us-house', '3', 'R', since='Jan 2011', last='Nov 3, 2026', phone='(423) 756-2342',
          web='https://fleischmann.house.gov/', address='Chattanooga office: 900 Georgia Ave, Suite 126, Chattanooga, TN 37402',
          note='Washington office: (202) 225-3271.', src='https://fleischmann.house.gov/contact/offices/chattanooga-office'),
    ]
    + [
        o('behler', 'Gary Behler', 'juvenile-clerk', party='R', term='Sept 2026', last='Aug 6, 2026', phone='(423) 209-5271', email='gbehler@hamiltontn.gov', src=CTAS),
        o('coty-wamp', 'Coty Wamp', 'district-attorney', party='R', since='Sept 2022', term='Sept 2022', last='Aug 4, 2022',
          web='https://tennesseeda.gov/district-11/', note='The first woman elected district attorney for the 11th Judicial District.',
          src='https://tennesseeda.gov/district-11/about/'),
        o('robertson', 'Justin Robertson', 'superintendent', phone='(423) 498-7044', email='robertson_justin@hcde.org', web='https://hcschools.org/',
          address='3074 Claude Ramsey Pkwy, Chattanooga, TN 37421', src=CTAS),
        o('mcnally', 'Randy McNally', 'lt-governor', party='R', since='Jan 2017', term='Jan 2025', web='https://www.capitol.tn.gov/senate/',
          note='Retiring. Senate Republicans nominated Sen. Jack Johnson of Franklin to succeed him; the Senate elects its speaker when the new General Assembly meets on Jan. 12, 2027.',
          src=OPENSTATES.replace('legislature', 'retired')),
        o('sexton', 'Cameron Sexton', 'house-speaker', party='R', since='Aug 2019', term='Jan 2025', phone='615-741-2343',
          email='speaker.cameron.sexton@capitol.tn.gov', web='https://www.capitol.tn.gov/house/', address='Room 600, ' + CORDELL,
          area='State Rep. for House District 25 (Crossville)',
          note='House Republicans nominated him for a fourth term as speaker; the House votes when it meets on Jan. 12, 2027.', src=OPENSTATES),
        o('hargett', 'Tre Hargett', 'secretary-of-state', party='R', note='Nominated by the Republican caucus and elected by the full General Assembly. He was twice elected Republican Leader while serving in the state House.', since='Jan 2009', term='Jan 2025', phone='615-741-2819', email='tre.hargett@tn.gov',
          web='https://sos.tn.gov/', address='State Capitol, First Floor, Nashville, TN 37243-0305', src=OS_EXEC),
        o('lillard', 'David H. Lillard Jr.', 'treasurer', party='R', note='Nominated by the Republican caucus and elected by the full General Assembly.', since='Jan 2009', term='Jan 2025', web='https://treasury.tn.gov/',
          address='Tennessee State Capitol, 600 Martin Luther King Jr. Blvd, Nashville, TN 37243-0225', src='https://treasury.tn.gov/'),
        o('mumpower', 'Jason E. Mumpower', 'comptroller', party='R', note='Nominated by the Republican caucus and elected by the full General Assembly. He is a former Republican state representative.', since='Jan 2021', term='Jan 2025', phone='615-741-2775', web='https://comptroller.tn.gov/',
          address='State Capitol, Nashville, TN 37243-9034', src='https://comptroller.tn.gov/'),
        o('skrmetti', 'Jonathan Skrmetti', 'attorney-general', party='R', note='Appointed by the Tennessee Supreme Court for a term that ends Aug. 31, 2030. He was Gov. Bill Lee\u2019s chief legal counsel before that.', since='Sept 2022', term='Sept 2022', phone='615-741-3491',
          web='https://www.tn.gov/attorneygeneral.html', address='P.O. Box 20207, Nashville, TN 37202', src=OS_EXEC),
        o('bivins', 'Jeff Bivins', 'tn-supreme-court', appt='R', title='Chief Justice', since='July 2014', web=TNCOURTS,
          note='Chosen chief justice by the other justices for a term that began Sept. 1, 2025. He also led the court from 2016 to 2021.',
          src='https://tncourts.gov/node/10929075'),
        o('campbell', 'Sarah Campbell', 'tn-supreme-court', appt='R', web=TNCOURTS, src='https://ballotpedia.org/Tennessee_Supreme_Court'),
        o('tarwater', 'Dwight Tarwater', 'tn-supreme-court', appt='R', web=TNCOURTS, src='https://ballotpedia.org/Tennessee_Supreme_Court'),
        o('wagner', 'Mary Wagner', 'tn-supreme-court', appt='R', since='Sept 2024', web=TNCOURTS, src='https://ballotpedia.org/Tennessee_Supreme_Court'),
        o('hixson', 'Kyle Hixson', 'tn-supreme-court', appt='R', since='July 2026', web=TNCOURTS,
          note='Appointed by Gov. Lee in January 2026 to replace the retiring Holly Kirby, and confirmed by the legislature in March.',
          src='https://tncourts.gov/node/11665741'),
        # U.S. Supreme Court: appt is the party of the nominating president, from the Court's biographies
        o('scotus-roberts', 'John G. Roberts, Jr.', 'us-supreme-court', '', 'N', title='Chief Justice', since='Sept 2005', note='Confirmed by the Senate, 78\u201322, on Sept. 29, 2005.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-thomas', 'Clarence Thomas', 'us-supreme-court', '', 'N', title='', since='Oct 1991', note='Confirmed by the Senate, 52\u201348, on Oct. 15, 1991.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-alito', 'Samuel A. Alito, Jr.', 'us-supreme-court', '', 'N', title='', since='Jan 2006', note='Confirmed by the Senate, 58\u201342, on Jan. 31, 2006.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-sotomayor', 'Sonia Sotomayor', 'us-supreme-court', '', 'N', title='', since='Aug 2009', note='Confirmed by the Senate, 68\u201331, on Aug. 6, 2009.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='D'),
        o('scotus-kagan', 'Elena Kagan', 'us-supreme-court', '', 'N', title='', since='Aug 2010', note='Confirmed by the Senate, 63\u201337, on Aug. 5, 2010.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='D'),
        o('scotus-gorsuch', 'Neil M. Gorsuch', 'us-supreme-court', '', 'N', title='', since='Apr 2017', note='Confirmed by the Senate, 54\u201345, on April 7, 2017.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-kavanaugh', 'Brett M. Kavanaugh', 'us-supreme-court', '', 'N', title='', since='Oct 2018', note='Confirmed by the Senate, 50\u201348, on Oct. 6, 2018.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-barrett', 'Amy Coney Barrett', 'us-supreme-court', '', 'N', title='', since='Oct 2020', note='Confirmed by the Senate, 52\u201348, on Oct. 26, 2020.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='R'),
        o('scotus-jackson', 'Ketanji Brown Jackson', 'us-supreme-court', '', 'N', title='', since='June 2022', note='Confirmed by the Senate, 53\u201347, on April 7, 2022. The Senate was split 50\u201350, and Vice President Kamala Harris\u2019s tie-breaking vote gave Democrats control.', src='https://www.supremecourt.gov/about/biographies.aspx', appt='D'),
        # Local trial judges: party as printed on the county's official results (2022, 2024, 2026)
        o('judge-chancery-1', 'Pamela A. Fleenor', 'chancellor', 'Part I', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-chancery-2', 'Jeffrey M. Atherton', 'chancellor', 'Part II', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-circuit-1', 'J.B. Bennett', 'circuit-judge', 'Division I', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-circuit-2', 'Jennifer Peck', 'circuit-judge', 'Division II', 'R', last='Aug 6, 2026', note='Won the rest of the term, which ends in 2030, on Aug. 6, 2026.', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-circuit-3', 'Alexander McVeagh', 'circuit-judge', 'Division III', 'R', last='Aug 1, 2024', note='Won the rest of the term, which ends in 2030, on Aug. 1, 2024. He was elected a General Sessions judge in 2022.', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-circuit-4', 'Kyle E. Hedrick', 'circuit-judge', 'Division IV', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-criminal-1', 'Barry Steelman', 'criminal-judge', 'Division I', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-criminal-2', 'Amanda Dunn', 'criminal-judge', 'Division II', 'R', last='Aug 1, 2024', note='Won the rest of the term, which ends in 2030, on Aug. 1, 2024.', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-criminal-3', 'Boyd M. Patterson', 'criminal-judge', 'Division III', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-sessions-1', 'Christie Mahn Sell', 'sessions-judge', 'Division I', 'N', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-sessions-2', 'Tori Smith', 'sessions-judge', 'Division II', 'N', last='Aug 6, 2026', note='Won the rest of the term, which ends in 2030, on Aug. 6, 2026. General Sessions races in Hamilton County carry no party label.', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-sessions-3', 'Larry Ables', 'sessions-judge', 'Division III', 'N', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('judge-sessions-4', 'Lila Statom', 'sessions-judge', 'Division IV', 'N', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx',
          note='Gov. Bill Haslam appointed her in 2012 to take over for Judge Ronald Durby, who left the bench because of a disability. Voters elected her to a full term in 2014.'),
        o('judge-juvenile', 'Robert D. Philyaw', 'juvenile-judge', '', 'R', last='Aug 4, 2022', src='https://www.hamiltontn.gov/Directory.aspx'),
        o('city-judge', 'Sherry Paty', 'city-judge', '', 'N', since='Aug 2004', last='May 3, 2022', phone='(423) 643-7569',
          web='https://chattanooga.gov/city-court/city-judges', address='City Court Building, 600 Market Street, Chattanooga, TN 37402',
          note='Re-elected to an eight-year term on May 3, 2022, in the county\u2019s only nonpartisan judicial race. The council suspended City Court\u2019s second division in 2022, so she hears all its cases.',
          src='https://chattanooga.gov/city-court/city-judges'),
    ]
    + [o(i, n, off, sec, 'N', since=s, note=nt, web=TNCOURTS, src=COA if off == 'tn-court-of-appeals' else CCA) for i, n, off, sec, s, nt in APPEALS]
)

# When each person took their current seat, for the "time in office" shown beside their name. Checked in Dec 2026 against
# county, court and state pages (hamiltontn.gov, tncourts.gov, tn.gov, hcde.org) and local news where those pages are silent.
# An earlier stint in the same seat is noted in parentheses; the time shown counts the current one.
SINCE = {
    'hc1': 'Sept 2022', 'hc2': 'Sept 2018', 'hc3': 'Jan 2023 (also May to Aug 2022)', 'hc4': 'March 2006',
    'hc5': 'Sept 2026 (also 2018 to 2022)', 'hc6': 'Sept 2018', 'hc7': 'Sept 2022', 'hc8': 'Sept 2026',
    'hc9': 'June 2021', 'hc10': 'Sept 2022', 'hc11': 'Sept 2026',
    'hullander': 'Sept 2010', 'gravitt': 'Sept 2018', 'behler': 'Sept 2010', 'robertson': 'Jan 2022',
    'campbell': 'Feb 2022', 'tarwater': 'Sept 2023',
    'judge-chancery-1': 'Sept 2014', 'judge-chancery-2': '2010', 'judge-circuit-1': 'Sept 2014', 'judge-circuit-2': 'May 2025',
    'judge-circuit-3': 'Sept 2024', 'judge-circuit-4': 'Dec 2017', 'judge-criminal-1': 'Sept 2006', 'judge-criminal-2': 'Sept 2022',
    'judge-criminal-3': 'Sept 2022', 'judge-sessions-1': '2006', 'judge-sessions-2': 'Sept 2024', 'judge-sessions-3': 'Sept 2022',
    'judge-sessions-4': 'Dec 2012', 'judge-juvenile': 'May 2013',
}
for _x in OFFICIALS:
    if not _x['since'] and _x['id'] in SINCE:
        _x['since'] = SINCE[_x['id']]

# Who first put someone in their seat when it wasn't an election: (who appointed them, that person's party or the body's
# majority, the party that led the body that confirmed them). Justices are named by a president or governor and confirmed
# by the Senate or the legislature; the others were appointed first and elected later. Checked in Dec 2026 against
# senate.gov (nominations and party division), tncourts.gov, tn.gov and local reports. A blank party means it wasn't confirmed.
APPOINTED = {
    'scotus-roberts': ('President George W. Bush', 'R', 'R'), 'scotus-thomas': ('President George H. W. Bush', 'R', 'D'),
    'scotus-alito': ('President George W. Bush', 'R', 'R'), 'scotus-sotomayor': ('President Barack Obama', 'D', 'D'),
    'scotus-kagan': ('President Barack Obama', 'D', 'D'), 'scotus-gorsuch': ('President Donald J. Trump', 'R', 'R'),
    'scotus-kavanaugh': ('President Donald J. Trump', 'R', 'R'), 'scotus-barrett': ('President Donald J. Trump', 'R', 'R'),
    'scotus-jackson': ('President Joe Biden', 'D', 'D'),
    'bivins': ('Gov. Bill Haslam', 'R', ''), 'campbell': ('Gov. Bill Lee', 'R', 'R'), 'tarwater': ('Gov. Bill Lee', 'R', 'R'),
    'wagner': ('Gov. Bill Lee', 'R', 'R'), 'hixson': ('Gov. Bill Lee', 'R', 'R'),
    'judge-circuit-4': ('Gov. Bill Haslam', 'R', ''), 'judge-sessions-4': ('Gov. Bill Haslam', 'R', ''),
    'judge-criminal-2': ('Gov. Bill Lee', 'R', ''), 'judge-circuit-2': ('Gov. Bill Lee', 'R', ''),
    'judge-sessions-2': ('County Commission', 'R', ''), 'judge-juvenile': ('County Commission', 'R', ''),
    'hc4': ('County Commission', '', ''), 'hc9': ('County Commission', 'R', ''), 'hc3': ('County Commission', 'R', ''),
    # Appeals courts. The legislature has had to confirm each pick only since November 2014.
    'coa-mcclarty': ('Gov. Phil Bredesen', 'D', ''), 'coa-frierson': ('Gov. Bill Haslam', 'R', ''), 'coa-davis': ('Gov. Bill Lee', 'R', 'R'),
    'coa-phillips': ('Gov. Bill Lee', 'R', 'R'), 'coa-clement': ('Gov. Phil Bredesen', 'D', ''), 'coa-bennett': ('Gov. Phil Bredesen', 'D', ''),
    'coa-mcbrayer': ('Gov. Bill Haslam', 'R', ''), 'coa-usman': ('Gov. Bill Lee', 'R', 'R'), 'coa-stafford': ('Gov. Phil Bredesen', 'D', ''),
    'coa-mcgee': ('Gov. Bill Lee', 'R', 'R'), 'coa-smith': ('Gov. Bill Lee', 'R', 'R'), 'coa-maroney': ('Gov. Bill Lee', 'R', 'R'),
    'cca-montgomery': ('Gov. Bill Haslam', 'R', ''), 'cca-greenholtz': ('Gov. Bill Lee', 'R', 'R'), 'cca-sword': ('Gov. Bill Lee', 'R', 'R'),
    'cca-street': ('Gov. Bill Lee', 'R', 'R'), 'cca-wedemeyer': ('Gov. Don Sundquist', 'R', ''), 'cca-holloway': ('Gov. Bill Haslam', 'R', ''),
    'cca-easter': ('Gov. Bill Haslam', 'R', ''), 'cca-ayers': ('Gov. Bill Lee', 'R', 'R'), 'cca-mcmullen': ('Gov. Phil Bredesen', 'D', ''),
    'cca-dyer': ('Gov. Bill Haslam', 'R', 'R'), 'cca-campbell': ('Gov. Bill Lee', 'R', 'R'), 'cca-wilson': ('Gov. Bill Lee', 'R', 'R'),
}
for _x in OFFICIALS:
    if _x['id'] in APPOINTED:
        _x['appointer'], _p, _x['conf'] = APPOINTED[_x['id']]
        _x['appt'] = _x['appt'] or _p

# The year someone first won their seat in an election, for the local judges, the district attorney and the commissioners who
# weren't appointed first. Checked in Dec 2026 against Election Commission results, Ballotpedia, the courts' own pages and
# Times Free Press election reports.
WON = {
    'judge-chancery-1': '2014', 'judge-chancery-2': '2010', 'judge-circuit-1': '2014', 'judge-circuit-3': '2024',
    'judge-criminal-1': '2006', 'judge-criminal-3': '2022', 'judge-sessions-1': '2006', 'judge-sessions-3': '2022', 'coty-wamp': '2022',
    'hc1': '2022', 'hc2': '2018', 'hc5': '2018', 'hc6': '2018', 'hc7': '2022', 'hc8': '2026', 'hc10': '2022', 'hc11': '2026',
}
for _x in OFFICIALS:
    if _x['id'] in WON and not _x['appointer']:
        _x['won'] = WON[_x['id']]

# ---------- elections ----------
# Dates either posted by an election office ('official') or fixed by state law ('law': the first Thursday in August,
# the Tuesday after the first Monday in November, and so on). 'seats' lists what is on the ballot, so the app can
# match elections to a voter's districts and show each official's next election.
CTAS_DATES = 'https://www.ctas.tennessee.edu/eli/dates-regular-elections'
CTAS_PPP = 'https://ctas.tennessee.edu/node/858/printable/pdf'
SB_ACT = 'https://www.ctas.tennessee.edu/private-acts/private-acts-2022-chapter-50'
COUNTY_SEATS = 'county-mayor; county-commission; sheriff; trustee; county-clerk; register; circuit-clerk; criminal-clerk; juvenile-clerk; school-board 3,5,6,8,9'


def e(eid, name, date, kind, status, ballot, seats, src, results='', register='', early='', early_end='', absentee='', note=''):
    return {'id': eid, 'name': name, 'date': date, 'kind': kind, 'status': status, 'ballot': ballot, 'seats': seats,
            'register': register, 'early': early, 'earlyEnd': early_end, 'absentee': absentee, 'results': results, 'src': src, 'note': note}


ELECTIONS = [
    e('e2028-03', 'Presidential preference and county primaries', '2028-03-07', 'primary', 'law',
      'Party presidential primaries; county primaries for assessor of property and school board Districts 1, 2, 4, 7, 10 and 11',
      'president-primary; assessor; school-board 1,2,4,7,10,11', CTAS_PPP),
    e('e2028-08', 'State and federal primary; county general', '2028-08-03', 'primary', 'law',
      'Primaries for U.S. Senate (special), U.S. House and the legislature; general election for assessor and school board Districts 1, 2, 4, 7, 10 and 11',
      'us-senate class 1; us-house; state-senate even; state-house; assessor; school-board 1,2,4,7,10,11', CTAS_DATES),
    e('e2028-11', 'State and federal general', '2028-11-07', 'general', 'law',
      'President; U.S. Senate special for the seat Blackburn is leaving; U.S. House; State Senate District 10; all 99 state House seats; some town races',
      'president; vice-president; us-senate class 1; us-house; state-senate even; state-house', CTAS_DATES),
    e('e2029-03', 'Chattanooga city election', '2029-03-06', 'city', 'official',
      'Mayor (open seat) and all nine council seats; April runoffs if needed', 'city-mayor; city-council', MTAS_CHA),
    e('e2030-05', 'County primary', '2030-05-07', 'primary', 'law',
      'County mayor (Wamp has said he won\u2019t run again; the office has no term limit), all 11 commission seats, sheriff, trustee, clerks, register; school board Districts 3, 5, 6, 8 and 9; judges, district attorney and public defender; Chattanooga City Court judge (nonpartisan, city voters only)',
      COUNTY_SEATS + '; district-attorney; circuit-judge; criminal-judge; chancellor; juvenile-judge; city-judge', CTAS_DATES),
    e('e2030-08', 'State and federal primary; county general', '2030-08-01', 'primary', 'law',
      'General election for county offices and judges; primaries for governor, U.S. Senate, U.S. House and the legislature; appellate court retention votes',
      COUNTY_SEATS + '; district-attorney; circuit-judge; criminal-judge; chancellor; sessions-judge; juvenile-judge; governor; us-senate class 1; us-house; state-senate odd; state-house', CTAS_DATES),
    e('e2030-11', 'State and federal general', '2030-11-05', 'general', 'law',
      'Governor; U.S. Senate (full term); U.S. House; State Senate District 11; state House; any constitutional amendments',
      'governor; us-senate class 1; us-house; state-senate odd; state-house', CTAS_DATES,
      note='Two proposed amendments to the state constitution could be on this ballot: one would move judicial and most county elections to November starting in 2034, and one would limit voting to U.S. citizens. Each first needs a two-thirds vote in the 2027\u201328 legislature.'),
    e('e2026-11', 'State and federal general, plus town races', '2026-11-03', 'general', 'official',
      'U.S. Senate, U.S. House, Governor, State Senate District 11, State House Districts 26\u201330, and town races in Collegedale, East Ridge, Lakesite, Red Bank and others',
      'us-senate class 2; us-house; governor; state-senate odd; state-house', ON_BALLOT, results=ELECT,
      register='2026-10-05', early='2026-10-14', early_end='2026-10-29', absentee='2026-10-24'),
    e('e2026-08', 'State primary and county general', '2026-08-06', 'primary', 'official',
      'Primaries for Governor, State Senate District 11 and State House Districts 26\u201330, plus the county general election for county mayor, County Commission, school board, sheriff and other county offices',
      COUNTY_SEATS, ON_BALLOT, results=RESULTS_2026),
    e('e2026-05', 'County primary', '2026-05-05', 'primary', 'official',
      'Primaries for county mayor, all 11 County Commission districts, school board districts 3, 5, 6, 8 and 9, and other county offices',
      COUNTY_SEATS, ON_BALLOT, results=RESULTS_2026),
    e('e2025-03', 'City of Chattanooga election', '2025-03-04', 'city', 'official',
      'Mayor and all nine City Council seats. City races are nonpartisan, and a runoff followed in April for some council seats.',
      'city-mayor; city-council', CITY_2025, results=CITY_2025),
    e('e2032-03', 'Presidential preference and county primaries', '2032-03-02', 'primary', 'law',
      'Party presidential primaries; county primaries for assessor of property and school board Districts 1, 2, 4, 7, 10 and 11',
      'president-primary; assessor; school-board 1,2,4,7,10,11', CTAS_PPP),
    e('e2032-08', 'State and federal primary; county general', '2032-08-05', 'primary', 'law',
      'Primaries for U.S. Senate (Hagerty\u2019s seat), U.S. House and the legislature; general election for assessor and school board Districts 1, 2, 4, 7, 10 and 11',
      'us-senate class 2; us-house; state-senate even; state-house; assessor; school-board 1,2,4,7,10,11', CTAS_DATES),
    e('e2032-11', 'State and federal general', '2032-11-02', 'general', 'law',
      'President; U.S. Senate (Hagerty\u2019s seat); U.S. House; State Senate District 10; all 99 state House seats',
      'president; vice-president; us-senate class 2; us-house; state-senate even; state-house', CTAS_DATES),
    e('e2033-03', 'Chattanooga city election', '2033-03-01', 'city', 'law',
      'Mayor and all nine council seats; April runoffs if needed', 'city-mayor; city-council', MTAS_CHA),
]

RULES = [
    {'t': 'Register 30 days ahead', 'b': 'Registration closes 30 days before each election, and Tennessee has no Election Day registration. Register or check your record at GoVoteTN.gov, by mail, or at the Election Commission.', 'u': GOVOTE},
    {'t': 'Turning 18', 'b': 'You must be 18 by Election Day to vote. You can register early if you will be 18 by the next election.', 'u': 'https://sos.tn.gov/elections/faqs'},
    {'t': 'Bring a photo ID', 'b': 'Show a Tennessee or federal photo ID, such as a driver license, passport or military ID. Expired IDs count. College student IDs do not.', 'u': 'https://sos.tn.gov/elections/faqs'},
    {'t': 'Party primaries', 'b': 'You ask for one party\u2019s ballot at the polls; there is no party registration. State law says you should be a bona fide member of that party or declare allegiance to it, and polling places post a sign about this. The law does not define \u201cbona fide,\u201d and the League of Women Voters has challenged the rule in court.', 'u': 'https://sos.tn.gov/elections/faqs'},
    {'t': 'Early voting', 'b': 'Any registered voter can vote early in person, no reason needed. Early voting starts 20 days before Election Day and ends 5 days before.', 'u': GOVOTE},
    {'t': 'Voting by mail', 'b': 'Only for voters who meet one of 14 reasons in state law, such as being 60 or older, being away from the county during early voting and on Election Day, or being hospitalized, ill or disabled. Request the ballot before the deadline set for each election.', 'u': 'https://sos.tn.gov/elections/guides/guide-to-absentee-voting'},
    {'t': 'Where you live decides your ballot', 'b': 'You vote only for the offices that cover your home address. City races need an address inside city limits, and district seats need one inside that district. If you move, update your registration.', 'u': GOVOTE},
    {'t': 'Felony convictions', 'b': 'Most felony convictions take away the right to vote until a court restores it. Since March 26, 2026, unpaid court costs no longer block restoration, and owed child support doesn\u2019t either if you\u2019ve kept up with your payment orders for 12 months. Restitution still has to be paid. A few crimes, such as voter fraud and treason, rule out restoration.', 'u': 'https://news.ballotpedia.org/2026/06/03/tennessee-enacts-bill-changing-voter-restoration-requirements-for-individuals-convicted-of-a-felony-10-other-election-bills-in-2026-regular-session/'},
    {'t': 'Judges on the ballot', 'b': 'In August elections you\u2019ll see yes-or-no questions on keeping appeals court judges. Yes keeps a judge for another eight years; if most vote no, the governor appoints a replacement.', 'u': 'https://www.tncourts.gov/'},
    {'t': 'City and town elections', 'b': 'Chattanooga\u2019s mayor and council races are nonpartisan and held on their own date. Only people who live in the city vote in them. Other towns hold their own elections too.', 'u': CITY_2025},
    {'t': 'School board races', 'b': 'Hamilton County school board races are partisan. Each school board district has the same lines as the County Commission district with the same number. Districts 1, 2, 4, 7, 10 and 11 are elected in 2028, and Districts 3, 5, 6, 8 and 9 in 2030.', 'u': 'https://www.ctas.tennessee.edu/private-acts/private-acts-2022-chapter-50'},
]

LINKS = [
    {'label': 'GoVoteTN: registration, sample ballot and polling place', 'url': GOVOTE},
    {'label': 'Hamilton County Election Commission', 'url': ELECT},
    {'label': 'Offices on the 2026 ballot', 'url': ON_BALLOT},
    {'label': 'Official 2026 results', 'url': RESULTS_2026},
    {'label': 'County Commission and school board district map', 'url': 'https://www.hamiltontn.gov/PDF/Commission/CommissionDistricts11.pdf'},
    {'label': 'Chattanooga City Council district lookup', 'url': 'https://pwgis.chattanooga.gov/portal/apps/dashboards/c18f0101425548378526042adf0092e8'},
    {'label': 'Precincts by district', 'url': 'https://elect.hamiltontn.gov/ElectionInfo/PrecinctBreakdown.aspx'},
    {'label': 'Guide to absentee voting', 'url': 'https://sos.tn.gov/elections/guides/guide-to-absentee-voting'},
]

# Zip codes mostly inside Hamilton County. 'part' marks ones that cross into other counties.
ZIPS = {
    'whole': ['37302', '37304', '37315', '37341', '37343', '37350', '37351', '37363', '37401', '37402', '37403', '37404', '37405', '37406',
              '37407', '37408', '37409', '37410', '37411', '37412', '37414', '37415', '37416', '37419', '37421', '37422', '37424', '37450'],
    'part': ['37308', '37336', '37373', '37377', '37379', '37384'],
}

# Party splits in the legislature from Jan. 2027, counted from Open States' member files (updated Dec. 22, 2026).
# Tennessee's nine U.S. House members: 8 R, 1 D now, and again after Jan 3, 2027 (official Nov 3, 2026 totals, sos.tn.gov).
FACTS = {'senateSplit': '27 R, 6 D', 'houseSplit': '69 R, 30 D', 'tnHouseSplit': '8 R, 1 D', 'checked': AS_OF}

# Where this copy of the app is set up. Another county or state would change these and the data above.
LOCALE = {'state': 'TN', 'stateName': 'Tennessee', 'county': 'Hamilton', 'countyName': 'Hamilton County', 'city': 'Chattanooga',
          'cityName': 'City of Chattanooga', 'office': 'Hamilton County Election Commission', 'officeUrl': ELECT, 'officePhone': '(423) 209-8683',
          'example': '1000 Lindsay St, Chattanooga, TN 37402',
          'credits': 'the Tennessee Secretary of State, the Hamilton County Election Commission and the University of Tennessee\u2019s county and city advisory services',
          'partyNote': 'Chattanooga\u2019s mayor and council are elected in nonpartisan races.'}

# Working the polls: who can, what it pays, where to sign up.
POLLWORK = {'title': 'Work the polls', 'url': 'https://elect.hamiltontn.gov/VoterInfo/PollOfficialSignUp.aspx',
            'text': 'Poll officials run the polling places on Election Day and earn up to $195. You can serve if you\u2019re a registered voter in Hamilton County, or a county resident who is at least 16. Democrats, Republicans and independents are all needed.'}

# Candidates appear after each election's qualifying deadline. The Candidates tab in the sheet fills this.
CANDIDATES = []

CIVIC = {'v': 4, 'asOf': AS_OF, 'offices': OFFICES, 'officials': OFFICIALS, 'elections': ELECTIONS, 'rules': RULES, 'links': LINKS, 'zips': ZIPS,
         'facts': FACTS, 'gov': GOV, 'locale': LOCALE, 'pollwork': POLLWORK, 'candidates': CANDIDATES,
         'districts': {'cc': 9, 'comm': 11, 'hd': ['26', '27', '28', '29', '30'], 'sd': ['10', '11'], 'cd': ['3']}}

# ---------- Group leadership (checked Dec. 24, 2026) ----------
# Names and roles only, as each group publishes them on its own site or its party's site. No personal contact details:
# people reach a group through its official contact. Government bodies get their officers from the Officials list instead.
CEC = 'https://hcgop.com/hcgop-cec-members'
LWV_BOARD = 'https://lwvchattanooga.org/meet-the-board/'
LEADERS = [
    {'group': 'hcgop', 'name': 'Gail Greene', 'role': 'Chair', 'src': CEC},
    {'group': 'hcgop', 'name': 'Brett Lane', 'role': '1st Vice Chair', 'src': CEC},
    {'group': 'hcgop', 'name': 'Sterling DuPre', 'role': '2nd Vice Chair', 'src': CEC},
    {'group': 'hcgop', 'name': 'Dari Owens', 'role': '3rd Vice Chair', 'src': CEC},
    {'group': 'hcgop', 'name': 'Anne Lowery', 'role': 'Secretary', 'src': CEC},
    {'group': 'hcgop', 'name': 'Maria Wagner', 'role': 'Vice Secretary', 'src': CEC},
    {'group': 'hcgop', 'name': 'Kimberly Fiorello', 'role': 'Treasurer', 'src': CEC},
    {'group': 'hcgop', 'name': 'Tonya Miller', 'role': 'Vice Treasurer', 'src': CEC},
    {'group': 'hcgop', 'name': 'Ken Meyer', 'role': 'State Executive Committee, District 10', 'src': CEC},
    {'group': 'hcgop', 'name': 'Emily Goldberg', 'role': 'State Executive Committee, District 10', 'src': CEC},
    {'group': 'hcgop', 'name': 'Derek Greene', 'role': 'State Executive Committee, District 11', 'src': CEC},
    {'group': 'hcgop', 'name': 'Jane Armstrong', 'role': 'State Executive Committee, District 11', 'src': CEC},
    {'group': 'hcyr', 'name': 'Mary Francis Hoots', 'role': 'Chair', 'src': CEC},
    {'group': 'rwomen', 'name': 'Kimberley Evans', 'role': 'Tennessee Valley Republican Women, on the county party\u2019s executive committee', 'src': CEC},
    {'group': 'lwv', 'name': 'Sandra McCrea', 'role': 'President', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Marcia Noe', 'role': '1st Vice President', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Jennifer Woods', 'role': '2nd Vice President', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Wanda Gocher-Johnson', 'role': 'Secretary', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Jenny Beck', 'role': 'Treasurer', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Judy Sachsman', 'role': 'Director and Voter Services Co-Chair', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Kristen Sheriden', 'role': 'Director', 'src': LWV_BOARD},
    {'group': 'lwv', 'name': 'Ruth Walker', 'role': 'Appointed Director', 'src': LWV_BOARD},
]
for i, l in enumerate(LEADERS):
    l['order'] = i + 1
    l['checked'] = '2026-12-24'
LEAD_NOTES = {
    'hcgop': 'Officers as the county party lists them, plus the members who represent Hamilton County on the state party\u2019s executive committee.',
    'hcyr': 'The county party lists the club\u2019s chair as a voting member of its executive committee. Other officers aren\u2019t posted publicly; ask on the club\u2019s Facebook page.',
    'rwomen': 'Each club elects its own officers. They aren\u2019t posted on a public website; the clubs\u2019 Facebook pages are the place to ask.',
    'pachyderm': 'Part of the National Federation of Pachyderm Clubs. The club\u2019s officers aren\u2019t posted on a current public page; ask at a meeting.',
    'council': 'The nine members pick a chair and vice chair from among themselves each year.',
    'commission': 'The 11 commissioners pick a chairman and a chairman pro tempore from among themselves.',
    'schoolboard': 'The 11 board members pick a chair and vice chair. The board hires the superintendent, who runs the school system.',
    'elections': 'Five commissioners, three from the majority party and two from the minority party, appointed by the State Election Commission every odd-numbered year. The Administrator of Elections runs the office day to day. The commission\u2019s website doesn\u2019t list their names.',
    'lwv': 'Board as listed on the League\u2019s website, last updated in May 2025.',
    'mocsvote': 'Run by UTC\u2019s Dean of Students office (423-425-2299). No staff or student leaders are named publicly.',
}
HUB['leaders'] = LEADERS
for g in HUB['groups']:
    g['lead'] = LEAD_NOTES.get(g['id'], '')

# ---------- Pachyderm Club schedule, from its page on the National Federation of Pachyderm Clubs site ----------
PACHY = 'https://www.pachyderms.org/content.aspx?page_id=4091&club_id=354992&item_id=2890580'
for g in HUB['groups']:
    if g['id'] == 'pachyderm':
        g.update({'src': PACHY, 'social': 'https://www.facebook.com/groups/782156821862935',
                  'focus': 'Republican club with weekly Monday meetings, most of them at noon',
                  'tip': 'Noon meetings are at the Chattanooga Masonic Event Center. The first-Monday evening meeting moves around the county, so check the club\u2019s Facebook group for that one.',
                  'about': 'A Republican club that meets every week to hear from candidates, officeholders and local leaders. It is part of the National Federation of Pachyderm Clubs.',
                  'when': 'Mondays at noon, except the first Monday of the month, when it meets at 6:30 p.m. somewhere else in the county.'})
for i, e in enumerate(HUB['events']):
    if e['id'] == 'pachyderm-weekly':
        e.update({'skip': [1], 'src': PACHY, 'sure': 'reported',
                  'notes': 'Every Monday at noon except the first Monday of the month, as listed on the club\u2019s page on the National Federation of Pachyderm Clubs site.'})
        HUB['events'].insert(i + 1, dict(e, id='pachyderm-evening', title='First-Monday evening meeting', freq='monthly', nth=1, wd=1, skip=[], start='18:30', end='',
                                         place='Location varies', address='',
                                         notes='On the first Monday of each month the club meets at 6:30 p.m. at a different place in the county. Check the club\u2019s Facebook group for the place.'))
        break
