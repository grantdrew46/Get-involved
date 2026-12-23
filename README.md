# Get involved: local groups hub

**The app:** https://grantdrew46.github.io/Get-involved/

An installable web app for getting involved in Chattanooga and Hamilton County politics. It works on iPhone and Android and keeps working offline. It has five tabs:

- **Events:** meetings from party, civic and government groups, as a list or a month calendar. Tap a meeting to mark "I'm going" (it joins **My plan**), get a calendar reminder, text it to a friend, get directions, or open the agenda and livestream for government meetings. **Suggest an event** at the bottom sends the organizers a meeting that's missing.
- **Groups:** each group's page, plus the **Start here** guide for newcomers. Groups without a regular schedule say how they announce meetings instead.
- **Vote:** the next election, then every regular election through March 2033 in one table, each with reminders and, after the qualifying deadline, **who's running**. Enter an address or zip code (or pick districts yourself) to see your districts and which elections you can vote in. Also: how to sign up to work the polls, Tennessee voting rules and official links.
- **Officials:** city, county, school board, state and federal officials, with party, who elects or appoints them, term, time in office, next election and office contact info, plus **Write to them** message starters. **Everyone** is folded by level; **Yours** shows only the people who represent you. People who have won but not yet started show as **Takes office**, and the app switches them in on their first day.
- **Learn:** how each level of government works, for people who are new to all this, with an **On this page** menu and a 13-question **Who chooses whom?** quiz. Names, party counts and next elections are filled in from the Officials and Vote data, so this tab stays current by itself.

Every meeting, official and election keeps its source link and a **Report a mistake** button, meetings from a party page or news story are marked **Confirm time**, and the Vote, Officials and Learn tabs show when the data was last checked.

## What's in this folder

| File | What it does |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | The app, with a built-in copy of the data inside `index.html` |
| `source/` | The code and content the app is built from, for changes and for adding other states (see `source/SOURCE.md`) |
| `config.js` | Your settings: the link to the Google Sheet, its tab IDs, and the address-lookup services |
| `sw.js` | Offline support |
| `manifest.webmanifest`, `icons/`, `fonts/` | What lets phones install it like an app |
| `sheet/get-involved-schedule-and-civic-info.xlsx` | A backup copy of the sheet's data |

## 1. Your Google Sheet

Your sheet, **Local groups hub schedule**, holds all the real data: groups, meetings, elections, candidates, officials, settings (the legislature's party split, the report inbox, the date the data was last checked) and a change log. Its **How to use** tab explains every column. `config.js` points to it, and it's shared as **Anyone with the link: Viewer**, which is what lets the app read it. If the sheet can't be reached, the app shows its built-in copy of the same data.

Everything in the sheet is public information, so link sharing exposes nothing private. Keep it that way: only office phone numbers, emails and addresses.

## 2. Who can fix the data

The sheet is the source of truth. Anyone you share it with as an **Editor** can correct or add information, and the app picks up the change within a few minutes.

To make fixes quick, editors can open the app, go to **Groups > Start here > For organizers** and tap **Show fix links**. Every official and election then gets a **Fix in the sheet** link that opens its exact row. The setting stays on that phone only.

- **Keep a row from being changed automatically:** put `yes` in its **lock** column.
- **See what changed:** the **Change log** tab lists each automatic change with the old value, the new value and the source.
- **Get reports from the app:** **Report a mistake** and **Suggest an event** open an email to the address in **report email** on the Settings tab, with a Copy button in case no email app opens. To collect reports in the sheet instead, make a Google Form (the **How to use** tab has the steps) and paste its pre-filled link into **report form link**; the form takes priority over the email. Form responses linked to this spreadsheet are reviewed by the scheduled checks, which change only what an official source confirms.

## 3. Automatic updates

Scheduled Claude tasks check official sources and update the sheet:

- **Every six months**, on June 15 and December 15 (the task called "Chattanooga app: data check every 6 months"): everything, including six months of government meeting dates. To run it early, open it in your scheduled tasks in Claude, or ask Claude to run it now.
- **Every January 20** (the start-of-year check): each body's new meeting calendar, broken links, the legislature's picks in odd-numbered years, and any March election's deadlines and candidates.
- **About seven weeks before** the November 2028, May 2030, November 2030 and November 2032 elections: posted deadlines and the candidates on the ballot.
- **The day after each election** through March 2033, plus **January 19, 2027**, after the new legislature picks its leaders and the new governor takes office.

What they do:

- **After an election:** winners are added once the race is called or certified, with a "takes office" date, and the person leaving gets a "leaves office" date. The app switches them over on that day.
- **Before an election:** when the Election Commission or Secretary of State posts a date or deadline, the row changes from "set by state law" to "posted" and the deadlines fill in, so reminders include them.
- **Every six months:** resignations, appointments, new contact info and missing start dates, the legislature's party split, government meeting changes for the next six months, reports people sent from the app, and a test of the address lookup against official district lists. Each run also updates **data last checked**.
- **Candidates:** once a qualifying deadline passes, the Candidates tab fills from the Election Commission's official list.

Election dates and deadlines only ever come from the Hamilton County Election Commission or the Tennessee Secretary of State. The tasks need the Google Sheets connector to stay connected in Claude. If a regular election within four years is missing from the Elections tab, the checks add it, so the table keeps going past 2033; new day-after checks for those later elections can be added in Claude any time.

You get a phone notification when a run changes something. Editors can still fix anything in the sheet at any time; they don't have to wait for a run.

## 4. Put it online (free)

It's online at https://grantdrew46.github.io/Get-involved/, served by GitHub Pages from this repository. To set up another copy, the app needs a web address that starts with `https://`. GitHub Pages is free:

1. Make a free GitHub account, then create a new **public** repository, for example `get-involved`.
2. Choose **Add file > Upload files** and drag in everything in this folder, keeping the `icons`, `fonts` and `sheet` folders.
3. Go to **Settings > Pages**. Under **Build and deployment**, pick **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. After a minute or two the app is live at `https://YOUR-USERNAME.github.io/get-involved/`.

Any other static host, such as Netlify or Cloudflare Pages, works the same way.

## 5. Install it on phones

- **iPhone:** open the link in Safari, tap **Share** (inside the **•••** menu on newer iPhones), then **Add to Home Screen**. The app's **Install** button shows these steps too.
- **Android:** open the link in Chrome and tap **Install** at the top of the app, or use Chrome's menu and choose **Install app**.

## How the address lookup works

When someone types an address on the Vote tab, the app asks public services straight from their phone:

1. The **U.S. Census Bureau geocoder** finds the county, city, State House, State Senate and U.S. House districts. In Hamilton County its "county subdivisions" are the County Commission districts, so it gives the commission district (which is also the school board district) too. That was checked against the Election Commission's precinct list in December 2026.
2. Inside Chattanooga, the **City of Chattanooga's council map** finds the City Council district.
3. **Hamilton County's map service** is the backup for both local districts. It was down in December 2026, which is why they weren't filling in.

The result is saved only on that phone. Nothing goes to you or to the sheet.

If a local district still can't be found, the app says which one and asks the person to pick it from a list, with links to the official maps. If a service moves, update the `lookup` settings in `config.js`. The six-month check tests the lookup against official lists and says so if anything stops matching. A zip code gives a quick county-level view, since zip codes cross district lines.

## Reminders

Reminders are calendar files with alerts built in. Meetings get alerts a day and an hour before; "Remind me every time" adds the next six months of a meeting's dates, so cancellations and moves stay right.

Elections get an alert before each posted deadline and on Election Day. For elections whose deadlines aren't posted yet, the file adds Election Day plus a "check your voter registration" reminder 35 days before. Google Calendar and Outlook links are offered too; those use each person's usual alert settings.

## The Learn tab

The explanations come from the state constitution, the city charter, the county's and city's advisory services and the guide you shared. The rules they describe (terms, who chooses whom, how a bill becomes law) only change when a constitution or charter does, so they're built in. Anything that changes more often comes from the sheet: who holds each office, party counts, the legislature's party split (Settings tab) and the next election for each seat.

## Adding another state

Each state's Learn content lives in its own file, `source/data/gov_tn.py`. To add a state, copy it, rewrite the text for that state, add its offices, officials and elections in `source/data/realdata.py`, and rebuild. `source/SOURCE.md` has the steps.

## Keeping the app itself up to date

- **Rows the app can't read:** they are listed under **For organizers** on the **Start here** page, with the reason, such as a missing start time.
- **App changes:** upload the new files, then change `VERSION` in `sw.js` (for example to `hub-v5`) so phones that installed the app get the new version.
- **New tabs in the sheet:** if you ever recreate the Elections or Officials tab, put its new tab ID (the number after `gid=` in the sheet's address) in `tabs` in `config.js`, so fix links open the right tab.

## Downloaded copies and the preview

A downloaded copy, or the preview inside the Claude app, is walled off from other websites, so it can't read the sheet, look up addresses or open some links: it shows the built-in data and says so, with a button to open the online version. Everything else works.

## Try it on your computer

From this folder, run `python3 -m http.server 8000`, then open `http://localhost:8000`.
