"""Builds the Google Sheet template (xlsx) and CSV fixtures that mimic Google's CSV export."""
import csv, datetime as dt, os, sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

XLSX, FIX = sys.argv[1], sys.argv[2]
os.makedirs(os.path.dirname(XLSX), exist_ok=True)
os.makedirs(FIX, exist_ok=True)
D, T = dt.date, dt.time
F = 'Arial'
HEAD = PatternFill('solid', fgColor='4B2BD6')
NOTE = PatternFill('solid', fgColor='F5F3FB')
ROWS = 150

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data'))
from realdata import HUB, CIVIC, AS_OF

NAMES = {'#c62839': 'red', '#f0742c': 'orange', '#9a6b3f': 'brown', '#5b6b82': 'slate', '#2f7fd6': 'blue', '#4b5ea8': 'indigo', '#3a9e4f': 'green', '#0f9d8a': 'teal', '#d99a00': 'gold', '#e0457b': 'rose'}
TAGL = {'young': 'Young members', 'social': 'Social', 'volunteer': 'Volunteering', 'issues': 'Issues', 'learn': 'Learning', 'leadership': 'Leadership', 'campus': 'Campus', 'online': 'Online'}
WDN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
NTHN = {1: '1st', 2: '2nd', 3: '3rd', 4: '4th', -1: 'last'}
REP = {'weekly': 'every week', 'biweekly': 'every other week', 'monthly': 'monthly', 'once': 'one time'}
PARTYN = {'R': 'Republican', 'D': 'Democrat', 'I': 'Independent', 'N': 'Nonpartisan', '': ''}
day = lambda s: D(*map(int, s.split('-'))) if s else None
tm = lambda s: T(*map(int, s.split(':'))) if s else None
gname = {g['id']: g['name'] for g in HUB['groups']}

groups = [[g['id'], g['name'], g['short'], NAMES.get(g['color'], g['color']), g['focus'], g['about'], ', '.join(TAGL[t] for t in g['tags']), g['membership'], g['tip'], g['contact'], g['email'], g['web'], g['social'], g['signup'], g['src'], g.get('when', ''), g.get('agenda', ''), g.get('lead', '')] for g in HUB['groups']]
G_HEAD = ['id', 'name', 'badge letters', 'color', 'description', 'about', 'good for', 'membership', 'first-time tip', 'contact', 'email', 'website', 'social page', 'sign-up link', 'source link', 'schedule note', 'agenda link', 'leadership note']
meetings = [[e['id'], gname[e['group']], e['title'], e['type'], REP[e['freq']], NTHN[e['nth']] if e['freq'] == 'monthly' else ('except ' + ' and '.join(NTHN[n] for n in e['skip']) if e.get('skip') else ''), WDN[e['wd']] if e['freq'] in ('weekly', 'monthly') else '', day(e['from']), day(e['until']), tm(e['start']), tm(e['end']), '', e['place'], e['address'], e['online'], 'yes' if e['first'] else 'no', e['notes'], e['sure'], e['src'], e.get('agenda', ''), e.get('watch', '')] for e in HUB['events']]
M_HEAD = ['id', 'group', 'name', 'kind', 'repeats', 'which week', 'day', 'first date', 'last date', 'starts', 'ends', 'time zone', 'where', 'address', 'online', 'good first event', 'notes', 'how sure', 'source link', 'agenda link', 'watch link']
changes = []
C_HEAD = ['meeting', 'date', "what's happening", 'new date', 'new start', 'new end', 'new place', 'note']
hub = HUB['hub']
settings = [['hub name', hub['name']], ['city or area', hub['place']], ['extra line under the title', hub['tagline']], ['time zone', 'Eastern'], ['welcome message', hub['welcome']], ['show sample note', 'no'],
            ['Tennessee Senate party split', CIVIC['facts']['senateSplit']], ['Tennessee House party split', CIVIC['facts']['houseSplit']],
            ['Tennessee U.S. House delegation party split', CIVIC['facts']['tnHouseSplit']],
            ['report form link', hub['report']['form']], ['report email', hub['report']['email']],
            ['data last checked', day(CIVIC['facts']['checked']).strftime('%b ') + str(day(CIVIC['facts']['checked']).day) + day(CIVIC['facts']['checked']).strftime(', %Y')]]
faq = [[f['q'], f['a']] for f in hub['faq']]
links = [[l['label'], l['url']] for l in hub['links']]
STATUSN = {'law': 'set by state law', 'official': 'posted'}
elections = [[e['id'], e['name'], day(e['date']), e['kind'], STATUSN[e['status']], e['ballot'], e['seats'], day(e['register']), day(e['early']), day(e['earlyEnd']), day(e['absentee']), e['results'], e['src'], e['note'], ''] for e in CIVIC['elections']]
E_HEAD = ['id', 'name', 'date', 'kind', 'date status', 'on the ballot', 'seats', 'register by', 'early voting starts', 'early voting ends', 'mail ballot request by', 'results link', 'source link', 'notes', 'lock']
txt = lambda v: v or ''
officials = [[x['id'], x['name'], CIVIC['offices'][x['office']]['label'], x['district'], PARTYN[x['party']], x['title'], txt(x['since']), txt(x['term']), txt(x['last']), day(x['from']), day(x['until']), x['phone'], x['email'], x['web'], x['address'], x['area'], x['note'], x['src'], '', PARTYN.get(x.get('appt', ''), ''), x.get('appointer', ''), PARTYN.get(x.get('conf', ''), ''), x.get('won', '')] for x in CIVIC['officials']]
O_HEAD = ['id', 'name', 'office', 'district', 'party', 'title', 'in office since', 'current term began', 'last elected', 'takes office', 'leaves office', 'phone', 'email', 'website', 'address', 'area', 'notes', 'source link', 'lock', 'appointed by', 'appointer', 'confirmed by', 'first elected']
L_HEAD = ['date', 'tab', 'row', 'what changed', 'before', 'after', 'source', 'by']
LE_HEAD = ['group', 'name', 'role', 'order', 'source link', 'checked', 'lock']
leaders = [[gname[l['group']], l['name'], l['role'], l['order'], l['src'], dt.date.fromisoformat(l['checked']) if l.get('checked') else '', ''] for l in HUB.get('leaders', [])]
CA_HEAD = ['election id', 'office', 'district', 'name', 'party', 'incumbent', 'website', 'source link', 'lock']
candidates = [[c['election'], CIVIC['offices'][c['office']]['label'], c['district'], c['name'], PARTYN[c['party']], 'yes' if c.get('incumbent') else '', c.get('web', ''), c.get('src', ''), ''] for c in CIVIC['candidates']]
OFFICE_LIST = ','.join(o['label'] for o in CIVIC['offices'].values())

GUIDE = [
    ('How this sheet works', None),
    ('The app reads the Groups, Meetings, Changes, Settings, FAQ, Links, Elections, Officials, Candidates and Leaders tabs. Keep those tab names and each header row exactly as they are.', None),
    ('Edit the white cells under each header. Dropdowns show the allowed choices; anything else gets a red warning in the corner of the cell.', None),
    ('Changes show up in the app within a few minutes. People who already have it open see them the next time they open it.', None),
    ('The app reads this sheet through a view-only link, so anyone could see it. Leave out private details like personal phone numbers or home addresses.', None),
    ('', None),
    ('Where the rows came from', 'Gathered from public sources on ' + AS_OF + '. Each row has a source link. Meetings marked "reported" come from a party page or news story, not an official calendar, so the app tells people to confirm them.'),
    ('Add a group', 'Groups tab. Give it a short id (letters and numbers, never changed later), a name, a color and what it is good for.'),
    ('Add a meeting', 'Meetings tab. Pick the group, how often it repeats and the day. Monthly meetings also need "which week". A weekly meeting that skips one week of each month gets "except 1st" (or "except last") in "which week". One-time events and every-other-week meetings need a "first date".'),
    ('Leaders tab', 'One row per person who runs a group: the group, their name, their role (like "Chair") and an order number (1 shows first). Use only names and roles the group posts publicly, never personal phone numbers or emails. Put the page that lists them in "source link" and the day you checked it in "checked". Government bodies take their officers from the Officials tab, so they need no rows here. A short note on how a group is run goes in "leadership note" on the Groups tab.'),
    ('Cancel or move one date', 'Changes tab. Pick the meeting, the date it was supposed to happen, then "cancelled" or "moved". For a move, fill in the new date or time. The note shows up in the app.'),
    ('Elections tab', 'One row per election. "date status" is "posted" once an election office lists the date, or "set by state law" before then. Add deadlines as they are posted; people can add them to their calendar with alerts. "seats" lists what is on the ballot, separated by semicolons, like: county-commission; school-board 3,5,6,8,9; state-senate odd; us-senate class 1. The app uses it to match elections to each voter and to show every official\'s next election.'),
    ('Officials tab', 'Office must match one of the dropdown choices (listed in column D of this tab). When someone wins, add a row with "takes office", and put the date in the old officeholder\'s "leaves office". The app switches them over on that day. For judges, "appointed by" is the party of the president or governor who appointed them (judges have no party); the Learn maps count it. For anyone who got their seat by appointment, "appointer" names who appointed them, written like President George W. Bush, Gov. Bill Lee or County Commission, and "appointed by" is that person\u2019s party (for a body, the party that held its majority). "confirmed by" is the party that led the body that confirmed them (the U.S. Senate for Supreme Court justices, the legislature for Tennessee\u2019s Supreme Court and appeals court judges); leave it blank when no one had to confirm them, as for Tennessee judges named before November 2014. "first elected" is the year someone first won their seat in an election, for the local judges, the district attorney and the commissioners who weren\u2019t appointed first; when someone new wins one of those seats, put the election\u2019s year there. The tab runs from column A to W, and the 24 judges of the Court of Appeals and the Court of Criminal Appeals are listed with the Supreme Court justices.'),
    ('Automatic updates', 'Scheduled Claude tasks check official sources every six months (mid-June and mid-December), at the start of each year (Jan. 20: new meeting calendars, broken links, the legislature\u2019s picks), about seven weeks before each November and May election (deadlines and candidates) and the day after each election through March 2033. They update these tabs and write every change on the Change log tab. Put "yes" in a row\'s "lock" column to keep it from being changed automatically.'),
    ('Groups with no set schedule', 'Groups tab, "schedule note". Say how the group announces meetings, like "Posts meetups on Facebook." The app shows it where the dates would be. "agenda link" is a page with that group\u2019s meeting dates or agendas.'),
    ('Agenda and watch links', 'Meetings tab, "agenda link" and "watch link". The app shows Agenda and Watch live buttons on each meeting.'),
    ('Candidates tab', 'Fill it after each qualifying deadline from the Election Commission\u2019s candidate list. "election id" is the id from the Elections tab. "office" must match a dropdown choice, and "district" works like the Officials tab. Put "yes" under "incumbent" for the current officeholder.'),
    ('Report a mistake', 'Settings tab. People can report mistakes and suggest events from the app. Put a Google Form link in "report form link" (see below), or an inbox in "report email". With neither, the app lets people copy their note instead.'),
    ('Setting up the report form', 'Make a Google Form with two short-answer or paragraph questions: "What is this about?" and "What should change?". Choose Get pre-filled link, type ABOUT in the first answer and DETAILS in the second, then copy the link into "report form link". In the form\u2019s Responses tab, link it to this spreadsheet so reports land in a new tab.'),
    ('Data last checked', 'Settings tab. The date someone last checked these tabs against official sources. The app shows it on the Vote, Officials and Learn tabs. The scheduled tasks update it.'),
    ('Change the welcome text', 'Settings, FAQ and Links tabs.'),
    ('Party splits', 'Settings tab. \u201cTennessee Senate party split\u201d and \u201cTennessee House party split\u201d show on the app\u2019s Learn tab, and \u201cTennessee U.S. House delegation party split\u201d shows Tennessee\u2019s nine members of Congress. Write them like 27 R, 6 D.'),
    ('', None),
    ('Good for (Groups tab)', 'Any of: Young members, Social, Volunteering, Issues, Learning, Leadership, Campus, Online. Separate with commas.'),
    ('Time zone', 'Leave blank when a meeting is in the hub\'s time zone (Settings tab).'),
]


def fmt(v):
    if isinstance(v, dt.date):
        return v.strftime('%b ') + str(v.day) + v.strftime(', %Y')
    if isinstance(v, dt.time):
        h = v.hour % 12 or 12
        return f"{h}:{v.minute:02d} {'AM' if v.hour < 12 else 'PM'}"
    return '' if v is None else str(v)


def sheet(wb, name, head, rows, widths, dates=(), times=(), wrap=()):
    ws = wb.create_sheet(name)
    ws.append(head)
    for r in rows:
        ws.append(list(r))
    for c in ws[1]:
        c.font = Font(name=F, bold=True, color='FFFFFF')
        c.fill = HEAD
        c.alignment = Alignment(vertical='center')
    ws.row_dimensions[1].height = 22
    for r in range(2, ROWS + 1):
        for ci in range(1, len(head) + 1):
            letter = chr(64 + ci)
            filled = r <= len(rows) + 1
            c = ws.cell(r, ci)
            if filled:
                c.font = Font(name=F)
                c.alignment = Alignment(vertical='top', wrap_text=letter in wrap)
            if letter in dates:
                c.number_format = 'mmm d, yyyy'
            elif letter in times:
                c.number_format = 'h:mm AM/PM'
            else:
                c.number_format = '@'
    for i, w in enumerate(widths):
        ws.column_dimensions[chr(65 + i)].width = w
    ws.freeze_panes = 'A2'
    with open(os.path.join(FIX, name.lower() + '.csv'), 'w', newline='') as f:
        wr = csv.writer(f, quoting=csv.QUOTE_ALL)
        wr.writerow(head)
        for r in rows:
            wr.writerow([fmt(v) for v in r])
    return ws


def choices(ws, col, values, rows=ROWS):
    dv = DataValidation(type='list', formula1=values, allow_blank=True, showErrorMessage=False)
    dv.add(f'{col}2:{col}{rows}')
    ws.add_data_validation(dv)


wb = Workbook()
guide = wb.active
guide.title = 'How to use'
guide['A1'] = 'Schedule and civic info for the local groups hub'
guide['A1'].font = Font(name=F, bold=True, size=16)
for i, (a, b) in enumerate(GUIDE, start=3):
    guide.cell(i, 1, a).font = Font(name=F, bold=bool(b) or i == 3)
    guide.cell(i, 1).alignment = Alignment(wrap_text=True, vertical='top')
    if b:
        guide.cell(i, 2, b).font = Font(name=F)
        guide.cell(i, 2).alignment = Alignment(wrap_text=True, vertical='top')
guide.column_dimensions['A'].width = 34
guide.column_dimensions['B'].width = 90
guide['D1'] = 'Office choices'
guide['D1'].font = Font(name=F, bold=True)
OFFICE_LABELS = [o['label'] for o in CIVIC['offices'].values()]
for i, lab in enumerate(OFFICE_LABELS, start=2):
    guide.cell(i, 4, lab).font = Font(name=F)
guide.column_dimensions['D'].width = 30
OFFICE_RANGE = "'How to use'!$D$2:$D$" + str(len(OFFICE_LABELS) + 1)
for r in range(4, 8):
    guide.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
    guide.cell(r, 1).fill = NOTE

g = sheet(wb, 'Groups', G_HEAD, groups, [10, 34, 9, 10, 44, 50, 30, 30, 44, 34, 28, 30, 30, 30, 34, 50, 34, 50], wrap='EFHIJPR')
choices(g, 'D', '"red,rose,orange,gold,green,teal,blue,indigo,slate,brown"')
m = sheet(wb, 'Meetings', M_HEAD, meetings, [18, 32, 28, 12, 14, 11, 12, 14, 14, 10, 10, 11, 32, 30, 20, 10, 44, 11, 34, 34, 34], dates='HI', times='JK', wrap='MQ')
choices(m, 'B', 'Groups!$B$2:$B$200')
choices(m, 'D', '"meeting,social,volunteer shift,training,forum or call"')
choices(m, 'E', '"every week,every other week,monthly,one time"')
choices(m, 'F', '"1st,2nd,3rd,4th,last,except 1st,except last"')
choices(m, 'G', '"Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday"')
choices(m, 'L', '"Eastern,Central,Mountain,Arizona,Pacific,Alaska,Hawaii"')
choices(m, 'P', '"yes,no"')
choices(m, 'R', '"official,reported"')
c = sheet(wb, 'Changes', C_HEAD, changes, [22, 14, 16, 14, 11, 11, 28, 44], dates='BD', times='EF', wrap='H')
choices(c, 'A', 'Meetings!$A$2:$A$300')
choices(c, 'C', '"cancelled,moved"')
s = sheet(wb, 'Settings', ['setting', 'value'], settings, [28, 90], wrap='B')
dvz = DataValidation(type='list', formula1='"Eastern,Central,Mountain,Arizona,Pacific,Alaska,Hawaii"', allow_blank=True)
dvz.add('B5')
s.add_data_validation(dvz)
dvy = DataValidation(type='list', formula1='"yes,no"', allow_blank=True)
dvy.add('B7')
s.add_data_validation(dvy)
sheet(wb, 'FAQ', ['question', 'answer'], faq, [44, 90], wrap='AB')
sheet(wb, 'Links', ['label', 'link'], links, [50, 60])
e = sheet(wb, 'Elections', E_HEAD, elections, [10, 36, 14, 10, 15, 60, 44, 13, 13, 13, 13, 32, 34, 30, 8], dates='CHIJK', wrap='BFGN')
choices(e, 'D', '"general,primary,city,runoff,special"')
choices(e, 'E', '"posted,set by state law"')
choices(e, 'O', '"yes,no"')
o = sheet(wb, 'Officials', O_HEAD, officials, [14, 24, 22, 9, 13, 16, 13, 13, 13, 13, 13, 16, 30, 34, 40, 30, 44, 34, 8, 14, 26, 14, 12], dates='JK', wrap='OPQ')
choices(o, 'C', OFFICE_RANGE)
choices(o, 'E', '"Republican,Democrat,Independent,Nonpartisan"')
choices(o, 'S', '"yes,no"')
choices(o, 'V', '"Republican,Democrat,Independent"')
ca = sheet(wb, 'Candidates', CA_HEAD, candidates, [12, 24, 10, 28, 14, 10, 34, 34, 8])
choices(ca, 'B', OFFICE_RANGE)
choices(ca, 'E', '"Republican,Democrat,Independent,Nonpartisan"')
choices(ca, 'F', '"yes,no"')
choices(ca, 'I', '"yes,no"')
le = sheet(wb, 'Leaders', LE_HEAD, leaders, [34, 26, 40, 8, 40, 14, 8], dates='F', wrap='C')
choices(le, 'A', 'Groups!$B$2:$B$200')
choices(le, 'G', '"yes,no"')
sheet(wb, 'Change log', L_HEAD, [], [12, 12, 6, 50, 30, 30, 40, 16], wrap='DEFG')
wb.save(XLSX)

# Test-only extras: a meeting row with no start time, to check that problems are reported.
with open(os.path.join(FIX, 'meetings.csv'), 'a', newline='') as f:
    csv.writer(f, quoting=csv.QUOTE_ALL).writerow(['mystery', 'Hamilton County Republican Party', 'Mystery meeting', 'meeting', 'monthly', '4th', 'Friday', '', '', '', '', '', 'Somewhere', '', '', 'no', '', '', ''])
# Test-only candidates for the March 2028 primaries, so the app's "Who's running" list can be checked.
with open(os.path.join(FIX, 'candidates.csv'), 'a', newline='') as f:
    w = csv.writer(f, quoting=csv.QUOTE_ALL)
    w.writerow(['e2028-03', 'School Board', '4', 'Test Candidate A', 'Democrat', 'yes', 'https://example.org/a', '', ''])
    w.writerow(['e2028-03', 'School Board', '4', 'Test Candidate B', 'Republican', '', '', '', ''])
    w.writerow(['e2028-03', 'School Board', '1', 'Test Candidate C', 'Republican', '', '', '', ''])
    w.writerow(['e2028-03', 'Dogcatcher', '', 'Test Candidate D', '', '', '', '', ''])
print('ok', XLSX, sorted(os.listdir(FIX)))
