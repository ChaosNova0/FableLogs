# FableLogs

A static HTML5 site: paste a WoW: Forever Warcraft Logs report link and get a plain-language summary of the raid.

- **Report summary:** kills and wipes per boss, best wipe %, who died most, who died first on wipes, most common killing blows.
- **Per pull:** what happened, how the wipe started, and a recap of each death built from the 10 seconds before it
  (one-shot, single big hit, burst, worn down, fall damage, no healing, repeated hits from the same ability, melee from a boss).
- **Prep:** each player's flask and elixirs at the pull (shown, not scored), missing food; interrupts and dispels;
  damage and healing done.
- **Raid prep & gear:** the flasks and elixirs each player used across the night, food rates, average item level, and
  a gear grid with Wowhead tooltips. With Show raw API data on, a "Buffs at the pull" list shows every buff players
  had at the pull and how the site reads it, for filling the name lists from a real log.
- **Kudos:** per pull (top damage and healing, most interrupts and dispels, always casting, top parses, fully prepared,
  deathless kill or last standing) and for the night (never died, last standing most often, night-wide totals).
- **Guilds:** paste a guild link (`/guild/id/123` or `/guild/us/server/Name`) for a raid progress gallery (boss
  portraits, crossed out in red once killed), the raid team by role and spec, progression per raid (first kills,
  wipes to kill, fastest kills), raid-night trends, and a roster (members, attendance, raiding/lapsed status, class
  make-up). The latest tier always loads (at most 25 logs); older history loads only while under 60% of your hourly
  API budget and fills in over later visits, since each log's pulls are cached once fetched.
- **Per player:** active time, overhealing, parse percentile, cast counts, and a ranked list of tips. Click any player
  on a pull page. A Rotation card compares each spell's casts a minute with the other players of the same spec in the
  pull, and shows how quickly they started and their longest gaps in casting (leaving out gaps the whole raid shared).
  It needs no game data, so it works for every spec straight away. A button compares the player with the top 5
  ranked players of their spec on that boss (from Warcraft Logs' rankings): a few API points the first time, then
  cached.
- **Progression charts:** fight left at the end of each pull, per boss tonight and across nights on the guild page.
- **Player trends:** pick anyone on the guild page's raid team or roster for their last 4–12 raid nights: average
  parse per night, deaths and avoidable hits per pull (older half vs newer half), and parse by boss night by night.
- **Compare two pulls:** any two pulls of a boss, in the same log or across logs (paste the other log on a pull page),
  side by side: outcome, deaths, per-player output per second alive with the biggest drops first, roster changes, plus
  boss health and raid DPS over time on a shared time axis.

Run the rule tests by serving the folder and opening `/tests/analysis.html`.
To see the UI without a Warcraft Logs client, open `/tests/preview.html`. It serves a made-up raid night through a stubbed API
(add `?debug` to list each query). `/tests/phone.html#<preview path>` shows it at phone width.

Built for WoW: Forever (`forever.warcraftlogs.com`); a bare report code is looked up there. It used to be built for
Mists of Pandaria Classic; that version is in the git history.

### Waiting on real Forever logs

Some features need lists of game names (potions, raid buffs and debuffs, class cooldowns, spec uptimes, boss
mechanics, enchantable slots). Forever's names haven't been checked against a real log yet, so those lists are empty
and their sections stay hidden; the code behind them is kept and tested. Fill a list in from what **Show raw API data**
shows on a real log and its section appears:

| List | File |
| --- | --- |
| Potions | `js/game.js` (`POTIONS`) |
| Raid buffs and debuffs | `js/buffs.js` |
| Class cooldowns | `js/cooldowns.js` (per player) and `js/compare.js` (`RAID_COOLDOWNS`, raid-wide) |
| Buff and DoT uptimes per spec | `js/specs/index.js` |
| Avoidable damage and interrupts per boss | `js/mechanics.js` |
| Slots to enchant | `js/prep.js` (`ENCHANT_SLOTS`) |

Flasks and elixirs are shown but never scored: Forever has few flasks, and many raiders run several elixirs (one per
stat) instead. Food is still checked. Flask buffs named after their effect (like "Supreme Power", confirmed on a real
Forever log) are listed in `js/game.js` (`FLASK_BUFFS`); elixir buffs that don't say "Elixir" go in `ELIXIR_BUFFS`,
which is empty until a real log shows them. Food names haven't been checked against a real log yet.

## Setup

1. Create an API client at <https://www.warcraftlogs.com/api/clients>:
   - Redirect URL: `http://localhost:8000/` (add your hosted URL too once it's deployed)
   - Mark it as a **public client** (PKCE). The site never uses a client secret.
2. Run the local server from this folder:
   ```powershell
   .\serve.ps1
   ```
3. Open <http://localhost:8000/>, click ⚙, paste the client ID, then **Connect Warcraft Logs**.
4. Paste a report link.

## Hosting

The site is published to GitHub Pages at <https://chaosnova0.github.io/FableLogs/> by
[.github/workflows/pages.yml](.github/workflows/pages.yml) on every push to `main`. Only `index.html`, `css/` and `js/` are
published; `tests/` is left out because the preview page writes a fake login token into the browser.

- Set `clientId` in [js/config.js](js/config.js) so visitors don't have to enter one. The client ID isn't a secret: the site
  uses the PKCE flow, which has no client secret. Never commit a client secret.
- Register `https://chaosnova0.github.io/FableLogs/` (trailing slash included) as a redirect URL on the Warcraft Logs client.

## How it works

- Login uses OAuth with PKCE. The access token stays in the browser's localStorage.
- Queries go straight from the browser to `https://<site>.warcraftlogs.com/api/v2/user`, and every response is cached in IndexedDB.
  Use **Refresh** on a report to re-fetch a live log, or **Clear cache** in Settings.
- Each user spends their own Warcraft Logs API budget. The footer shows how much is left this hour.

| File | Purpose |
| --- | --- |
| `js/auth.js` | PKCE login and token storage |
| `js/api.js` | Link parsing, GraphQL queries, paging, caching |
| `js/analysis.js` | Rules that turn events into findings (no DOM, no network) |
| `js/game.js` | Forever potion names, flask, elixir and food detection, class colours |
| `js/cooldowns.js` | Major cooldowns per class and spec, and role detection |
| `js/guild.js` | Guild synopsis: progression, raid-night trends, roster and attendance |
| `js/items.js` | Item names from Wowhead tooltip data, cached and filled in after render |
| `js/performance.js` | Per-player breakdown: active time, cooldown usage, overheal, tips |
| `js/rotation.js` | Rotation checks with no game data: casts a minute next to same-spec players and the top 5 ranked, opener, casting gaps |
| `js/specs/` | Buff and DoT uptime targets per spec, keyed `Class-Spec` |
| `js/mechanics.js` | Avoidable abilities and interrupts per boss |
| `js/buffs.js` | Raid buff and debuff coverage |
| `js/charts.js` | Inline SVG progression charts |
| `js/compare.js` | Two pulls of a boss side by side |
| `js/timeline.js` | Raid DPS and boss health over a pull, from graph data |
| `js/trend.js` | One player across their recent raid nights |
| `js/app.js` | Routing and rendering |

Turn on **Show raw API data** in Settings to see exactly what Warcraft Logs returned. This helps when tuning a rule.
