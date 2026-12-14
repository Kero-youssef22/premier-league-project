/* ============================================================================
   Premier League Hub — team detail page (team.js)
   Vanilla JavaScript only. Reads the team ID from the URL (?id=133604).
   If no valid ID is given, Arsenal (133604) is used as the default.
   ----------------------------------------------------------------------------
   This app uses exactly 2 endpoints, and no others:
     1. search_all_teams.php?l=English_Premier_League
        -> all teams in the league. This page finds the team by its ID
           in that list — no separate team lookup call.
     2. lookup_all_players.php?id=<team id>
        -> the team's squad, including coaching staff.
   This page makes 2 requests in total, well under the 30/minute
   free-key limit. Squad search/filter are client-side, over the
   squad already loaded — no extra API calls.

   Loading order: the embedded FALLBACK_TEAMS list renders the
   team header synchronously first; data/teams.json (small cleaned
   local copy, ~13 KB) and the live API then refresh it in the
   background, independently. The squad stays live-only (cached in
   localStorage for 10 minutes). If both team refreshes fail, the
   fallback header stays on screen with a note + Retry.
   ========================================================================== */

'use strict';

var API_BASE = 'https://www.thesportsdb.com/api/v1/json/123/';
var LOCAL_TEAMS_URL = 'data/teams.json';
var DEFAULT_TEAM_ID = '133604'; // Arsenal

/* ---------- embedded fallback team list ----------
   Copied verbatim from data/teams.json (badge URLs, stadiums,
   founded years and short descriptions as returned by the API).
   This renders SYNCHRONOUSLY on page load, before any fetch, so
   the page never sits on skeleton cards waiting for a download
   that may fail (file:// blocks local fetch; the shared free
   key 123 is often 429 / very slow). Live data then refreshes
   it in the background. */
var FALLBACK_TEAMS = [
  {"idTeam": "133604", "strTeam": "Arsenal", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png", "strStadium": "Emirates Stadium", "intFormedYear": "1892", "strLocation": "Holloway, London, England", "strLeague": "English Premier League", "strDescriptionEN": "Arsenal Football Club is a professional football club based in Islington, London, England, that plays in the Premier League, the top flight of English football. The club has won 13 League titles, a record 13 FA Cups, 2 League Cups, 15 FA Community Shields, 1 League Centenary Trophy, 1 UEFA Cup Winne"},
  {"idTeam": "133601", "strTeam": "Aston Villa", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/uwzw561787679026.png", "strStadium": "Villa Park", "intFormedYear": "1874", "strLocation": "Aston, Birmingham", "strLeague": "English Premier League", "strDescriptionEN": "Aston Villa Football Club is a professional football club based in Aston, Birmingham, England. The club competes in the Premier League, the top tier of the English football league system. Founded in 1874, they have played at their home ground, Villa Park, since 1897. Aston Villa are one of the oldes"},
  {"idTeam": "134301", "strTeam": "Bournemouth", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/y08nak1534071116.png", "strStadium": "Vitality Stadium", "intFormedYear": "1890", "strLocation": "AFCB, Bournemouth, England", "strLeague": "English Premier League", "strDescriptionEN": "AFC Bournemouth is a professional football club based in Kings Park, Boscombe, a suburb of Bournemouth, Dorset, England. The club compete in the Premier League, the top tier of English football. Formed in 1899 as Boscombe St. John's Institute, the club adopted their current name in 1971."},
  {"idTeam": "134355", "strTeam": "Brentford", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/grv1aw1546453779.png", "strStadium": "Brentford Community Stadium", "intFormedYear": "1889", "strLocation": "Brentford, London, England", "strLeague": "English Premier League", "strDescriptionEN": "Brentford Football Club is a professional football club based in Brentford, West London, England. They currently compete in the Premier League, the highest tier of English football, having gained promotion via the playoffs at the end of the 2020–21 Championship season. Nicknamed \"the Bees\", the club"},
  {"idTeam": "133619", "strTeam": "Brighton and Hove Albion", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/ywypts1448810904.png", "strStadium": "American Express Stadium", "intFormedYear": "1901", "strLocation": "Falmer, Brighton, East Sussex, England", "strLeague": "English Premier League", "strDescriptionEN": "Brighton & Hove Albion Football Club, commonly referred to as Brighton, is a professional football club based in Brighton and Hove, East Sussex, England. The club competes in the Premier League, the top tier of English football. The club's home ground is the Falmer Stadium."},
  {"idTeam": "133623", "strTeam": "Burnley", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/ql7nl31686893820.png", "strStadium": "Turf Moor", "intFormedYear": "1882", "strLocation": "Burnley, Lancashire", "strLeague": "English League Championship", "strDescriptionEN": "Burnley Football is a professional football club based in Burnley, Lancashire, England. The team compete in the EFL Championship, the second tier of English football, following relegation from the Premier League in the 2025–26 season. Founded on 18 May 1882, it was one of the first to become profess"},
  {"idTeam": "133610", "strTeam": "Chelsea", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/pbf4ul1782638263.png", "strStadium": "Stamford Bridge", "intFormedYear": "1905", "strLocation": "Fulham, London", "strLeague": "English Premier League", "strDescriptionEN": "Chelsea Football Club are a professional football club based in Fulham, London, who play in the Premier League, the highest level of English football. Founded in 1905, the club have spent most of their history in the top tier of English football. The club's home ground is the 41,837-seat Stamford Br"},
  {"idTeam": "133632", "strTeam": "Crystal Palace", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/ia6i3m1656014992.png", "strStadium": "Selhurst Park", "intFormedYear": "1905", "strLocation": "South Norwood, London", "strLeague": "English Premier League", "strDescriptionEN": "Crystal Palace Football Club is an English professional football club based in South Norwood, London. They currently play in the highest level in English football, the Premier League. Since 1964, the club have mostly played in the top two leagues of English football. The club was founded in 1905 at"},
  {"idTeam": "133615", "strTeam": "Everton", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/eqayrf1523184794.png", "strStadium": "Hill Dickinson Stadium", "intFormedYear": "1878", "strLocation": "Walton, Liverpool", "strLeague": "English Premier League", "strDescriptionEN": "Everton Football Club is a professional association football club based in Liverpool, England. The club competes in the Premier League, the top tier of English football. Founded in 1878, the club was a founding member of the Football League in 1888, and was a founding member of the Premier League in"},
  {"idTeam": "133600", "strTeam": "Fulham", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/xwwvyt1448811086.png", "strStadium": "Craven Cottage", "intFormedYear": "1879", "strLocation": "Fulham, London, England", "strLeague": "English Premier League", "strDescriptionEN": "Fulham Football Club is a professional football club based in Fulham, West London, England. The club competes in the Premier League, the top tier of English football. Founded in 1879, they are London's oldest football club playing professionally."},
  {"idTeam": "133635", "strTeam": "Leeds United", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/jcgrml1756649030.png", "strStadium": "Elland Road", "intFormedYear": "1919", "strLocation": "Beeston, Leeds, England", "strLeague": "English Premier League", "strDescriptionEN": "Leeds United Football Club is a professional football club based in Leeds, West Yorkshire, England. The club competes in the Premier League, the top tier of English football. The club was formed in 1919 following the disbanding of Leeds City F.C. by the Football League and took over their Elland Roa"},
  {"idTeam": "133602", "strTeam": "Liverpool", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/kfaher1737969724.png", "strStadium": "Anfield", "intFormedYear": "1892", "strLocation": "Anfield, Liverpool", "strLeague": "English Premier League", "strDescriptionEN": "Liverpool Football Club is a professional football club based in Liverpool, England, that competes in the Premier League, the top tier of English football. Founded in 1892, the club joined the Football League the following year and has played at Anfield since its formation."},
  {"idTeam": "133613", "strTeam": "Manchester City", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png", "strStadium": "Etihad Stadium", "intFormedYear": "1880", "strLocation": "Etihad Campus, Manchester", "strLeague": "English Premier League", "strDescriptionEN": "Manchester City Football Club is an English football club based in Manchester that competes in the Premier League, the top flight of English football. Founded in 1880 as St. Mark's (West Gorton), it became Ardwick Association Football Club in 1887 and Manchester City in 1894. The club's home ground"},
  {"idTeam": "133612", "strTeam": "Manchester United", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/xzqdr11517660252.png", "strStadium": "Old Trafford", "intFormedYear": "1878", "strLocation": "Trafford, Greater Manchester", "strLeague": "English Premier League", "strDescriptionEN": "Manchester United Football Club is an English professional football club, based in Old Trafford, Greater Manchester that plays in the Premier League. Founded as Newton Heath LYR Football Club in 1878, the club changed its name to Manchester United in 1902 and moved to Old Trafford in 1910. They are"},
  {"idTeam": "134777", "strTeam": "Newcastle United", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/kwaz8w1793219401.png", "strStadium": "St James Park", "intFormedYear": "1892", "strLocation": "Newcastle upon Tyne", "strLeague": "English Premier League", "strDescriptionEN": "Newcastle United Football Club (often abbreviated to NUFC) is an English professional association football club based in Newcastle upon Tyne. The club was founded in 1892 by the merger of Newcastle East End and Newcastle West End, and has played at its current home ground, St James' Park, ever since"},
  {"idTeam": "133720", "strTeam": "Nottingham Forest", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/sar2y41781740886.png", "strStadium": "City Ground", "intFormedYear": "1865", "strLocation": "City Ground, Nottingham", "strLeague": "English Premier League", "strDescriptionEN": "Nottingham Forest Football Club is a professional football club based in West Bridgford, Nottinghamshire, England. The club competes in the Premier League, the top tier of English football. The club, often referred to simply as Forest or Nottm Forest have played home matches at the City Ground since"},
  {"idTeam": "133603", "strTeam": "Sunderland", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/tprtus1448813498.png", "strStadium": "Stadium of Light", "intFormedYear": "1879", "strLocation": "Sunderland, Tyne and Wear", "strLeague": "English Premier League", "strDescriptionEN": "Sunderland Association Football Club is an English professional football club based in Sunderland that plays in the Premier League. Since its formation in 1879, the club has won six First Division titles—in 1892, 1893, 1895, 1902, 1913, and 1936, the FA Cup twice, in 1937 and 1973 and the FA Communi"},
  {"idTeam": "133616", "strTeam": "Tottenham Hotspur", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/dfyfhl1604094109.png", "strStadium": "Tottenham Hotspur Stadium", "intFormedYear": "1882", "strLocation": "Bill Nicholson Way, Tottenham, London", "strLeague": "English Premier League", "strDescriptionEN": "Tottenham Hotspur Football Club, commonly referred to as simply Tottenham or Spurs, is a professional football club based in Tottenham, North London, England. The club itself has stated that it should always be called \"Tottenham Hotspur\" or \"Spurs\", as Tottenham is the area of London and not the nam"},
  {"idTeam": "133636", "strTeam": "West Ham United", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/yutyxs1467459956.png", "strStadium": "London Stadium", "intFormedYear": "1895", "strLocation": "London Stadium, Queen Elizabeth Olympic Park, London", "strLeague": "English League Championship", "strDescriptionEN": "West Ham United Football Club is a professional football club based in Stratford, East London, England. The club will compete in the EFL Championship in the 2026–27 season following relegation from the Premier League. The club was founded in 1895 as Thames Ironworks and reformed in 1900 as West Ham"},
  {"idTeam": "133599", "strTeam": "Wolverhampton Wanderers", "strBadge": "https://r2.thesportsdb.com/images/media/team/badge/u9qr031621593327.png", "strStadium": "Molineux Stadium", "intFormedYear": "1877", "strLocation": "Waterloo Road, Wolverhampton, England", "strLeague": "English League Championship", "strDescriptionEN": "Wolverhampton Wanderers Football Club commonly referred to as Wolves, is a professional football club based in Wolverhampton, England. The club competes in the EFL Championship, the second tier of English football, following relegation from the Premier League in the 2025–26 season. The club was orig"},
];

/* ---------- cache (localStorage, 10 minutes) ----------
   Same problem as home: both payloads are huge (the team list
   carries descriptions in many languages; the squad has 50+
   players with long bios). We cache only the small fields the UI
   uses, for 10 minutes, in localStorage, so the cache survives
   closing the tab and opening a new tab. So a
   team page opened from Home re-uses the team list Home already
   fetched — it only fetches the squad. */
var CACHE_TTL_MS = 10 * 60 * 1000;
var TEAMS_CACHE_KEY = 'plh_teams_v1';

function readCache(key) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) return null;
    var entry = JSON.parse(raw);
    if (!entry || !entry.data || Date.now() - entry.savedAt > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch (e) { return null; }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data: data }));
  } catch (e) { /* storage full / private mode — just skip caching */ }
}

function slimTeam(t) {
  return {
    idTeam: t.idTeam, strTeam: t.strTeam, strBadge: t.strBadge || '',
    strStadium: t.strStadium, intFormedYear: t.intFormedYear,
    strLocation: t.strLocation, strLeague: t.strLeague,
    strDescriptionEN: (t.strDescriptionEN || '').slice(0, 300)
  };
}

function slimPlayer(p) {
  return {
    idPlayer: p.idPlayer, strPlayer: p.strPlayer, strPosition: p.strPosition,
    strNumber: p.strNumber, strNationality: p.strNationality,
    strStatus: p.strStatus, strCutout: p.strCutout, strThumb: p.strThumb
  };
}

var teamId = null;
var allPlayers = [];

function $(id) { return document.getElementById(id); }

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fetchJson(url) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 15000);
  return fetch(url, { signal: controller.signal })
    .then(function (response) {
      clearTimeout(timer);
      if (response.status === 429) {
        throw new Error('Rate limit (HTTP 429): the free key allows 30 requests per minute. Please wait a minute and try again.');
      }
      if (!response.ok) throw new Error('Request failed (HTTP ' + response.status + ')');
      return response.json();
    })
    .catch(function (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') throw new Error('Request timed out after 15 seconds.');
      throw err;
    });
}

function showError(containerId, err, retryFn) {
  var el = $(containerId);
  el.classList.remove('d-none');
  el.innerHTML = '<strong>Could not load data.</strong> ' + escapeHtml(err.message || err) + ' ';
  if (retryFn) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-outline-dark ms-2';
    btn.textContent = 'Retry';
    btn.addEventListener('click', function () {
      el.classList.add('d-none');
      retryFn();
    });
    el.appendChild(btn);
  }
}

function showTeamLiveNote(text) {
  var el = $('teamLiveNote');
  el.textContent = text;
  el.classList.remove('d-none');
}

function hideTeamLiveNote() {
  $('teamLiveNote').classList.add('d-none');
}

function findTeam(list, id) {
  for (var i = 0; i < list.length; i++) {
    if (String(list[i].idTeam) === String(id)) return list[i];
  }
  return null;
}

/* Render the fallback team header SYNCHRONOUSLY — no download.
   Returns true if this team is in the embedded list. */
function renderFallbackTeam() {
  var fallback = findTeam(FALLBACK_TEAMS, teamId);
  if (!fallback) return false;
  $('teamLoading').classList.add('d-none');
  renderTeam(fallback, false);
  showTeamLiveNote('Showing saved details — loading live data…');
  return true;
}

/* ---------- team header: find the team in the team list ---------- */

function renderTeam(team, isFallback) {
  document.title = team.strTeam + ' — Premier League Hub';
  $('teamName').textContent = team.strTeam || 'Team';
  var badge = $('teamBadge');
  if (team.strBadge) {
    badge.src = team.strBadge;
    badge.alt = (team.strTeam || 'Team') + ' badge';
    badge.style.display = '';
  } else {
    badge.style.display = 'none';
  }
  $('teamMeta').textContent =
    (team.strStadium ? team.strStadium + ' · ' : '') +
    (team.strLocation || '');
  $('teamLeague').textContent = team.strLeague || '';
  $('teamFounded').textContent = team.intFormedYear ? 'Founded ' + team.intFormedYear : '';
  var desc = (team.strDescriptionEN || '').trim();
  // The cleaned local file has a real short description, so a team
  // shown from it is not a fallback with no description.
  $('teamDescription').textContent = desc ||
    (isFallback ? 'Club description will load with the live data.'
                : 'No English description was returned by the API for this team.');
  $('teamDetail').classList.remove('d-none');
}

/* Load the cleaned local file. Returns the team list, or [] if it
   could not be loaded (e.g. opened via file://). */
function loadLocalTeams() {
  return fetchJson(LOCAL_TEAMS_URL)
    .then(function (data) {
      return (data.teams || []).filter(function (t) { return t && t.idTeam; }).map(slimTeam);
    })
    .catch(function () { return []; });
}

/* Merge live teams into the local 20 by idTeam. The free key's live
   list returns only 10 teams (and includes Coventry City, not one
   of the 20), so a wholesale replace would lose teams. Live data
   updates the teams we already show; the rest keep saved details. */
function mergeLiveTeams(baseTeams, liveTeams) {
  var byId = {};
  liveTeams.forEach(function (t) { byId[String(t.idTeam)] = slimTeam(t); });
  if (!baseTeams.length) return liveTeams.map(slimTeam);
  return baseTeams.map(function (t) {
    return byId[String(t.idTeam)] || t;
  });
}

/* Fetch the live team list in the background and refresh the team
   shown (or fill in a team the local file does not have). */
function fetchLiveTeam(baseTeams) {
  return fetchJson(API_BASE + 'search_all_teams.php?l=English_Premier_League')
    .then(function (data) {
      var seen = {};
      var live = (data.teams || []).filter(function (t) {
        if (!t || !t.idTeam || seen[t.idTeam]) return false;
        seen[t.idTeam] = true;
        return true;
      });
      var merged = mergeLiveTeams(baseTeams, live);
      writeCache(TEAMS_CACHE_KEY, merged);
      var team = findTeam(merged, teamId);
      if (!team) throw new Error('No team with ID ' + teamId + ' was found in the team list.');
      $('teamLoading').classList.add('d-none');
      hideTeamLiveNote();
      renderTeam(team);
    })
    .catch(function (err) {
      $('teamLoading').classList.add('d-none');
      if ($('teamDetail').classList.contains('d-none')) {
        // Nothing on screen yet (team not in the local file):
        // show the error with a Retry that starts over.
        showError('teamError', err, loadTeam);
      } else {
        // The saved details are already on screen — keep them.
        showTeamLiveNote('Showing saved details — live data unavailable.');
        showError('teamError', err, function () { fetchLiveTeam(baseTeams); });
      }
    });
}

function loadTeam() {
  // 1. Fresh localStorage copy (under 10 minutes old) — instant,
  //    in any tab, with no fetch at all.
  var cached = readCache(TEAMS_CACHE_KEY);
  if (cached && cached.length) {
    var fromCache = findTeam(cached, teamId);
    if (fromCache) {
      $('teamLoading').classList.add('d-none');
      hideTeamLiveNote();
      renderTeam(fromCache);
      return;
    }
  }
  // 2. Embedded fallback — renders SYNCHRONOUSLY, before any fetch.
  //    The team header is on screen even if every fetch below fails.
  renderFallbackTeam();
  // 3. Background refreshes, independent of each other and of the
  //    render above: the cleaned local file, then the live API.
  //    Neither blocks the other or the fallback already on screen.
  loadLocalTeams().then(function (localTeams) {
    var local = findTeam(localTeams, teamId);
    if (local) {
      $('teamLoading').classList.add('d-none');
      renderTeam(local, false);
      showTeamLiveNote('Showing saved details — loading live data…');
    }
  });
  fetchLiveTeam(FALLBACK_TEAMS);
}

/* ---------- squad ---------- */

/* Group the API's many position strings (e.g. "Right-Back",
   "Defensive Midfield", "Right Winger") into five filter buckets. */
function positionGroup(player) {
  var pos = (player.strPosition || '').toLowerCase();
  var status = (player.strStatus || '').toLowerCase();
  if (status !== 'active' || /coach|manager|staff|physio|scout/.test(pos)) return 'staff';
  if (/goalkeeper/.test(pos)) return 'goalkeeper';
  if (/back|centre-back|center-back|defender|full-back|wing-back/.test(pos)) return 'defender';
  if (/midfield/.test(pos)) return 'midfield';
  if (/forward|winger|striker|centre-forward|center-forward|attack/.test(pos)) return 'forward';
  return 'staff';
}

function playerCard(player) {
  var img = player.strCutout || player.strThumb || '';
  var photo = img
    ? '<img src="' + escapeHtml(img) + '" class="player-photo" alt="' + escapeHtml(player.strPlayer) + '" loading="lazy">'
    : '<div class="player-photo-placeholder" aria-hidden="true">&#9917;</div>';
  var number = player.strNumber ? '#' + escapeHtml(player.strNumber) : '—';
  return '<div class="col">' +
    '<div class="card h-100"><div class="card-body text-center">' + photo +
      '<h3 class="h6 card-title mt-2 mb-1">' + escapeHtml(player.strPlayer || '') + '</h3>' +
      '<p class="mb-1"><span class="badge bg-primary">' + escapeHtml(number) + '</span> ' +
      '<span class="badge bg-light text-dark border">' + escapeHtml(player.strPosition || 'Position not listed') + '</span></p>' +
      '<p class="card-text text-muted small mb-0">' + escapeHtml(player.strNationality || '') + '</p>' +
    '</div></div>' +
  '</div>';
}

function applyPlayerFilters() {
  var query = ($('playerSearch').value || '').trim().toLowerCase();
  var position = $('positionFilter').value;
  // Search by player name only, filter by position only.
  var filtered = allPlayers.filter(function (p) {
    if (position !== 'all' && positionGroup(p) !== position) return false;
    if (!query) return true;
    return (p.strPlayer || '').toLowerCase().indexOf(query) !== -1;
  });
  $('playersGrid').innerHTML = filtered.map(playerCard).join('');
  $('playerCount').textContent = filtered.length + ' of ' + allPlayers.length + ' people';
  $('playersEmpty').classList.toggle('d-none', filtered.length !== 0);
}

function loadPlayers() {
  // Cached squad for this team (under 10 min old) renders instantly.
  var squadKey = 'plh_squad_v1_' + teamId;
  var cached = readCache(squadKey);
  if (cached && cached.length) {
    allPlayers = cached;
    $('playersLoading').classList.add('d-none');
    $('squadSection').classList.remove('d-none');
    applyPlayerFilters();
    return Promise.resolve();
  }
  return fetchJson(API_BASE + 'lookup_all_players.php?id=' + teamId)
    .then(function (data) {
      allPlayers = (data.player || []).filter(Boolean).map(slimPlayer);
      writeCache(squadKey, allPlayers);
      $('playersLoading').classList.add('d-none');
      $('squadSection').classList.remove('d-none');
      if (!allPlayers.length) {
        $('playersEmpty').classList.remove('d-none');
        $('playersEmpty').textContent = 'The API returned no squad members for this team.';
        $('playerCount').textContent = '0 people';
        return;
      }
      applyPlayerFilters();
    })
    .catch(function (err) {
      $('playersLoading').classList.add('d-none');
      $('squadSection').classList.remove('d-none');
      showError('playersError', err, loadPlayers);
    });
}

/* ---------- start: 2 requests ---------- */

document.addEventListener('DOMContentLoaded', function () {
  var params = new URLSearchParams(window.location.search);
  var rawId = (params.get('id') || '').trim();
  teamId = /^\d+$/.test(rawId) ? rawId : DEFAULT_TEAM_ID;

  loadTeam();
  loadPlayers();

  $('playerSearch').addEventListener('input', applyPlayerFilters);
  $('positionFilter').addEventListener('change', applyPlayerFilters);
});
