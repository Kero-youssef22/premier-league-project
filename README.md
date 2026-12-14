# Premier League Hub — Final Project

**REST API + HTML + Bootstrap + Vanilla JavaScript**

A simple web app that fetches English Premier League teams from
**TheSportsDB** and displays them in a responsive Bootstrap interface.
No JavaScript framework, no build step — plain static files that work
on GitHub Pages.

- **Author:** Kirilos Youssef (Kero) — CUNY College of Staten Island
- **GitHub:** [Kero-youssef22](https://github.com/Kero-youssef22)
- **Live site:** https://kero-youssef22.github.io/index.html
- **Repo:** https://github.com/Kero-youssef22/premier-league-project

---

## What the app does

| Page | What you get |
|---|---|
| `index.html` (Home) | A grid of Premier League teams (badge, name, stadium, founded year). Search teams by name, sort by name (A–Z / Z–A). Click a team to open its detail page. |
| `team.html?id=133604` (Team detail) | Badge, stadium, location, founded year, club description, and the squad. Search players by name, filter by position (Goalkeeper / Defender / Midfield / Forward / Staff). Try Arsenal: `team.html?id=133604`. |
| `about.html` (Docs) | How to use the app, the API and the two endpoints, technology used, known limitations. |

Every page has loading states, clear error messages with a Retry button,
and empty states — a failed or rate-limited API call never leaves a
blank page.

---

## The API

**TheSportsDB** — https://www.thesportsdb.com/ — docs: https://www.thesportsdb.com/documentation

- **Base URL:** `https://www.thesportsdb.com/api/v1/json/123/`
- **Authentication:** the free key is the number **`123`** in the URL path.
  No signup, no secret — the key is public by design.
- **Rate limit (free):** 30 requests per minute. A 429 response makes the app
  show "wait a minute and retry" instead of failing silently.
- **League:** English Premier League.

### Endpoints used — exactly 2 (the assignment needs at least 2)

| Endpoint | Page | Purpose |
|---|---|---|
| `search_all_teams.php?l=English_Premier_League` | Home + team page | All teams in the league (badge, name, stadium, location, founded year, description). Example: https://www.thesportsdb.com/api/v1/json/123/search_all_teams.php?l=English_Premier_League — the team page finds its team by ID in this same list. |
| `lookup_all_players.php?id=<team id>` | Team page | A team's squad: player name, position, shirt number, nationality, photo. Example: https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=133604 — Arsenal includes Bukayo Saka (#7, Right Winger) and Ben White (#4, Right-Back). |

That is it — no other API calls anywhere in the app. The home page
makes **1 request**; a team page makes **2 requests** — well under the
30/minute free limit. Search and sort are done in the browser, over data
already loaded.

**Speed — instant first load, even with no network:** both API responses are very large (every
team carries descriptions in many languages, every player a long bio), so
waiting for the download before showing anything made the first load feel
very slow — and on `file://` (or if the local file is missing) the download
never started at all, leaving only skeleton cards. The app now renders an
embedded saved team list (`FALLBACK_TEAMS` in `app.js` / `team.js`, copied
verbatim from `data/teams.json`) **synchronously on page load, before any
fetch** — the 20 teams are on screen and the spinner is hidden immediately,
even if every fetch fails. Then it loads a cleaned local copy in the
background: `data/teams.json`
(~13 KB) holds just the 20 Premier League teams, with only the fields the
UI uses — `idTeam`, `strTeam`, `strBadge`, `strStadium`, `intFormedYear`,
`strLocation`, `strLeague`, and a short English description (first 300
characters of `strDescriptionEN`). No other languages, no fanart/logo/
banner/social fields, no other leagues. It was built from live TheSportsDB
responses read on 2026-12-03 (9 teams from the team-list endpoint, plus
per-team lookups for the other 11, because the free key's team
list returns only 10 teams) — badge URLs, stadiums and founded years are
copied from the API, never invented. The page renders from that file
instantly, then the live API runs in the background and merges fresh data
into the same 20 teams. If the download fails or times out, the saved list
stays on screen with a Retry button — never a blank page. The app also
saves only the small fields it actually uses in `localStorage` for 10
minutes — the team list (`plh_teams_v1`) and each squad
(`plh_squad_v1_<team id>`). `localStorage` survives closing the tab and
opening a new tab, so repeat visits in any tab are instant; after 10
minutes the cache expires and the app fetches fresh data. One honest
detail: the live team list on the free key returns only 10 teams and
includes Coventry City, so the live refresh *updates* the 20 saved teams
instead of replacing them — otherwise 11 teams would disappear.
Loading screens, spinners and skeleton cards say so, so the page never
looks blank.

---

## File structure

```text
final-project-soccer/
├── index.html      Home: team grid + search by name / sort by name
├── team.html       Team detail: ?id=<team id> (e.g. ?id=133604 Arsenal)
├── about.html      Documentation page (same content as this README, in the app)
├── app.js          Home-page logic — fetch(), render, search, sort (Vanilla JS)
├── team.js         Team-page logic — fetch(), render, squad search/filter
├── data/teams.json Cleaned team list (20 teams, UI fields only) — loads first
├── styles.css      Small custom styles on top of Bootstrap
├── .nojekyll       Tells GitHub Pages not to run Jekyll (serve files as-is)
└── README.md       This file
```

## Technology

- **HTML** — semantic pages.
- **Bootstrap 5.3.3 via CDN** — navbar, cards, grid, alerts, spinners,
  badges. The only Bootstrap JS used is the navbar toggle (bundle CDN).
- **Vanilla JavaScript only** — `app.js` and `team.js`. All data is fetched
  with `fetch()`; no framework, no build step, no bundler.
- **Custom CSS** — `styles.css` (team cards, badges, player photos).

## How to run locally

```bash
cd final-project-soccer
python3 -m http.server 8000
# then open http://localhost:8000/index.html
```

**How to open it — do NOT just double-click `index.html` in a file preview,
and do NOT open it in the Muse file preview: multi-page links only work in
a real browser over http.** Run `python3 -m http.server 8000` in this folder
and open `http://localhost:8000/index.html`, or push to GitHub Pages and open
`https://kero-youssef22.github.io/index.html` — that is why it can work on a
phone browser and not in a laptop file preview. In a file preview the
`team.html?id=...` link has nowhere to navigate to, so pressing a team
appears to do nothing — even though the link itself is correct. Every team
card now also has a visible "View squad →" button (a plain link, not a
JavaScript click handler), so the click works even before JavaScript loads.

## How to deploy to GitHub Pages

The live URL must be `https://kero-youssef22.github.io/index.html`, so the
files go in the special `kero-youssef22.github.io` repository (not a
project repo — a project repo would live under a sub-path).

```bash
# 1. Clone the site repo (or create it on GitHub first if it does not exist)
git clone https://github.com/Kero-youssef22/kero-youssef22.github.io.git
cd kero-youssef22.github.io

# 2. Copy these files into the repo root (the -r keeps data/teams.json)
cp -r ~/workspace/final-project-soccer/. .

# 3. Commit and push
git add .
git commit -m "Final project: Premier League Hub (TheSportsDB API)"
git push origin main

# 4. On GitHub: Settings > Pages > Build and deployment
#    Source: "Deploy from a branch", Branch: main, Folder: / (root)
#    Wait 1-2 minutes, then open https://kero-youssef22.github.io/index.html
```

Verify after deploying: the home page loads the team grid, a team card
opens `team.html?id=...`, and the About page renders. "It worked on my
machine" does not count — check the live `github.io` URL, not just localhost.

## Known limitations (honest list)

1. **Team list is a cleaned snapshot, refreshed live.** `data/teams.json`
   holds the 20 teams; the live `search_all_teams.php` call on the free
   key returns only 10 teams and includes Coventry City, so the live
   refresh updates those 20 instead of replacing them. The API also
   lists Burnley, West Ham United and Wolverhampton Wanderers under the
   Championship (relegated after 2025-26) — `strLeague` in `teams.json`
   shows the API's value for each team, exactly as returned.
2. **Squad lists include staff.** `lookup_all_players.php` returns coaches as
   well as players. The position filter lets you narrow it down.
3. **Free-key rate limit (30/min, shared by everyone using key `123`).**
   Home = 1 request, team page = 2. If the limit is hit, the app shows a
   clear error and a Retry button instead of a blank page.
4. **Data can be stale or quirky.** TheSportsDB is community-edited. Team
   details are shown exactly as returned — this app adds no data of its own.

---

## Brightspace submission checklist

- [ ] Project code + this documentation submitted on Brightspace
- [ ] Google Slides link included: **(add link here — slides are a separate deliverable, to be updated to match this 2-endpoint version)**
- [ ] GitHub repo URL: https://github.com/Kero-youssef22/kero-youssef22.github.io
- [ ] GitHub Pages URL: https://kero-youssef22.github.io/index.html
- [ ] Live `github.io` URL checked — team grid and a team detail page
      all load with live API data (not just on localhost)
