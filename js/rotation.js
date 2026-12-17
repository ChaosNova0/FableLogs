// Rotation checks that need no game data, so they work for every class and spec straight away: how a player's casts
// compare with others of the same spec in the same pull, how quickly they started, and where they stopped casting.
// Nothing here knows which abilities matter: they're compared by what the log shows other players doing. Spells are
// grouped by name, because on a Classic-era client each rank of a spell has its own id. Pure, like analysis.js: takes
// plain event lists, returns plain objects.

import { fmtTime } from './analysis.js';

// casts: every player's Casts events in one pull (fetchFightCasts): { timestamp, type: 'cast' | 'begincast',
// sourceID, abilityGameID }. A 'begincast' opens a cast with a cast time and the 'cast' with the same ability closes
// it; instants only have the 'cast'.

const MIN_GAP_MS = 5000;
const MAX_GAPS = 5;
// A comparison row needs this many casts a minute, and at least MIN_BEST_CASTS casts, from the top same-spec player
// before a shortfall is worth a tip, so rarely used spells (a racial, a trinket, a once-a-fight cooldown) and short
// pulls don't produce noise.
const TIP_CPM = 1;
const MIN_BEST_CASTS = 3;
const MIN_PEER_ALIVE_MS = 20000;  // a peer who died sooner isn't a fair comparison
const MAX_PAIR_MS = 10000;        // longest believable cast time between a begincast and its cast
const SHORT = 0.6;          // under 60% of the best same-spec player's rate is flagged
const MAJOR_SHORT = 0.4;    // under 40% is a major tip
const MAX_TIPS = 3;

const perMinute = (n, ms) => n / Math.max(ms / 60000, 1 / 60);

// When each player stopped being alive in the pull (first death), or the pull's end.
function aliveUntil(fight, deaths, pid) {
  const d = deaths.filter((x) => x.targetID === pid).sort((a, b) => a.timestamp - b.timestamp)[0];
  return d ? Math.max(fight.startTime, d.timestamp) : fight.endTime;
}

// The spans a player was busy casting: [start, end] in ms. Instants are a single moment. A begincast is only paired
// with a cast of the same ability that lands within MAX_PAIR_MS; a cast started again or never finished (moved,
// interrupted) still counts as a moment of trying.
function busySpans(events) {
  const spans = [];
  const open = new Map();
  const moment = (ability, t) => spans.push({ start: t, end: t, ability });
  for (const e of [...events].sort((a, b) => a.timestamp - b.timestamp)) {
    if (e.type === 'begincast') {
      if (open.has(e.abilityGameID)) moment(e.abilityGameID, open.get(e.abilityGameID));
      open.set(e.abilityGameID, e.timestamp);
      continue;
    }
    if (e.type !== 'cast') continue;
    const start = open.get(e.abilityGameID);
    open.delete(e.abilityGameID);
    if (start != null && e.timestamp - start <= MAX_PAIR_MS) spans.push({ start, end: e.timestamp, ability: e.abilityGameID });
    else {
      if (start != null) moment(e.abilityGameID, start);
      moment(e.abilityGameID, e.timestamp);
    }
  }
  // A cast begun but never finished (moved, interrupted) still shows they were trying.
  for (const [ability, start] of open) spans.push({ start, end: start, ability });
  return spans.sort((a, b) => a.start - b.start);
}

/**
 * Times a player cast nothing for MIN_GAP_MS or more while alive, longest first (at most MAX_GAPS).
 * Each gap says what they cast just before it (a long channel such as Evocation also shows up as a gap) and whether
 * most of the rest of the raid also stopped casting then (a phase where nobody can attack, say).
 * Returns [{ from, to, length, after, raidIdle }] with from/to relative to the pull start.
 */
export function castGaps({ fight, pid, casts, deaths = [], isPlayer }) {
  const end = aliveUntil(fight, deaths, pid);
  const mine = busySpans(casts.filter((c) => c.sourceID === pid));
  const gaps = [];
  let last = fight.startTime;
  let started = false;   // false: the gap runs from the pull, nothing cast yet
  let after = null;
  for (const s of [...mine, { start: end, end, ability: null, stop: true }]) {
    if (s.start - last >= MIN_GAP_MS && last < end) {
      gaps.push({ from: last, to: Math.min(s.start, end), after: started ? after : null, fromPull: !started });
    }
    if (s.stop) break;
    if (s.end >= last) { last = s.end; after = s.ability ?? after; }
    started = true;
  }
  const longest = gaps.sort((a, b) => (b.to - b.from) - (a.to - a.from)).slice(0, MAX_GAPS);
  // Was the rest of the raid casting in that window? Only players alive for the whole gap count, and someone only
  // "kept casting" if they had no pause of their own longer than half the gap (one cast at either edge isn't enough).
  const timesOf = new Map();
  for (const c of casts) {
    if (c.sourceID === pid || (isPlayer && !isPlayer(c.sourceID))) continue;
    if (!timesOf.has(c.sourceID)) timesOf.set(c.sourceID, []);
    timesOf.get(c.sourceID).push(c.timestamp);
  }
  for (const list of timesOf.values()) list.sort((a, b) => a - b);
  const keptCasting = (times, g) => {
    let prev = g.from;
    let longestPause = 0;
    for (const t of times) {
      if (t <= g.from) continue;
      if (t >= g.to) break;
      longestPause = Math.max(longestPause, t - prev);
      prev = t;
    }
    return Math.max(longestPause, g.to - prev) < (g.to - g.from) / 2;
  };
  return longest.map((g) => {
    const alive = [...timesOf.keys()].filter((id) => aliveUntil(fight, deaths, id) >= g.to);
    const busy = alive.filter((id) => keptCasting(timesOf.get(id), g));
    return {
      from: g.from - fight.startTime, to: g.to - fight.startTime, length: g.to - g.from, after: g.after, fromPull: g.fromPull,
      raidIdle: alive.length >= 2 && busy.length < alive.length / 2,
    };
  });
}

/**
 * How long after the pull the player's first cast came, and the raid's typical (median) first cast.
 * @param pids  the raid's players to compare with (the caller leaves healers out, who wait for damage); the median is
 *              over those who cast at all
 */
export function opener({ fight, pid, casts, pids }) {
  const first = (id) => {
    const t = casts.filter((c) => c.sourceID === id && (c.type === 'cast' || c.type === 'begincast')).reduce((m, c) => Math.min(m, c.timestamp), Infinity);
    return Number.isFinite(t) ? Math.max(0, t - fight.startTime) : null;
  };
  const raid = pids.map(first).filter((t) => t != null).sort((a, b) => a - b);
  return { mine: first(pid), raidMedian: raid.length ? raid[Math.floor(raid.length / 2)] : null };
}

/**
 * The player's casts a minute (while alive) for each ability, next to the other players of the same spec in the pull.
 * Only casts before each player's first death count, and peers alive under MIN_PEER_ALIVE_MS are left out.
 * @param peers   [{ pid, output }] other players with the same "Class-Spec" (output: their DPS, or HPS for healers)
 * @param nameOf  ability id → name; ranks of one spell share a name and are counted together
 * Returns null without peers; else { rows: [{ id, name, mine, avg, best, bestCasts }], best: { pid, output } } where
 * best is the highest-output peer, id is one of the spell's ids (for links) and rows are sorted by how much the others
 * use the ability.
 */
export function peerComparison({ fight, pid, casts, deaths = [], peers, nameOf = String }) {
  const ids = new Map();
  const tally = (id) => {
    const until = aliveUntil(fight, deaths, id);
    return { counts: tallyCasts(casts, id, until, nameOf, ids), alive: until - fight.startTime };
  };
  const theirs = peers.map((p) => ({ ...p, ...tally(p.pid) })).filter((p) => p.alive >= MIN_PEER_ALIVE_MS);
  if (!theirs.length) return null;
  const best = theirs.reduce((b, p) => (!b || (p.output || 0) > (b.output || 0) ? p : b), null);
  return { rows: compareRows(tally(pid), theirs, best, ids), best: { pid: best.pid, output: best.output } };
}

/**
 * How many times one player cast each spell (by name, so ranks count together) up to `until`. ids collects one
 * spell id per name, for links. Returns Map name → count.
 */
export function tallyCasts(casts, pid, until, nameOf = String, ids = new Map()) {
  const counts = new Map();
  for (const c of casts) {
    if (c.sourceID !== pid || c.type !== 'cast' || c.timestamp > until || c.abilityGameID == null) continue;
    const name = nameOf(c.abilityGameID) || String(c.abilityGameID);
    if (!ids.has(name)) ids.set(name, c.abilityGameID);
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return counts;
}

// Rows for a comparison table: { id, name, mine, avg, best, bestCasts } (casts a minute), most used by the others first.
function compareRows(mine, theirs, best, ids) {
  const rate = (t, name) => perMinute(t.counts.get(name) || 0, t.alive);
  return [...ids.keys()].map((name) => ({
    id: ids.get(name),
    name,
    mine: rate(mine, name),
    avg: theirs.reduce((t, p) => t + rate(p, name), 0) / theirs.length,
    best: rate(best, name),
    bestCasts: best.counts.get(name) || 0,
  })).filter((r) => r.mine + r.avg > 0.2).sort((a, b) => b.avg + b.best - (a.avg + a.best));
}

/**
 * The player next to the top-ranked players of their spec on this boss (from other reports).
 * @param mine  { counts, alive } for the player (tallyCasts, ms alive)
 * @param tops  [{ name, rank, amount, counts, alive, ids }] in rank order; ids: name → spell id from their report
 * Returns { usable } (the tops kept, in rank order) with rows: null under MIN_TOPS usable players; else also
 * rows (like peerComparison's, `avg` over the usable tops and `best` the highest-ranked usable one), top: { name,
 * amount } and count.
 */
export const MIN_TOPS = 3;
export function topComparison({ mine, tops, ids = new Map() }) {
  const usable = tops.filter((t) => t.alive >= MIN_PEER_ALIVE_MS);
  if (usable.length < MIN_TOPS) return { usable, rows: null };
  const all = new Map(ids);
  for (const t of usable) for (const [name, id] of t.ids || []) if (!all.has(name)) all.set(name, id);
  const best = usable[0];
  return { usable, rows: compareRows(mine, usable, best, all), top: { name: best.name, amount: best.amount }, count: usable.length };
}

/**
 * Tips from topComparison: spells the top players cast clearly more often (avg and #1 both), at most MAX_TIPS.
 * Healers get none, like rotationTips.
 */
export function topTips({ comparison, role, spec }) {
  if (!comparison?.rows || role === 'healer') return [];
  return comparison.rows
    .filter((r) => r.avg >= TIP_CPM && r.bestCasts >= MIN_BEST_CASTS && r.mine < r.avg * SHORT && r.mine < r.best * SHORT)
    .sort((a, b) => (a.mine / a.avg) - (b.mine / b.avg))
    .slice(0, MAX_TIPS)
    .map((r) => ({
      level: r.mine < r.avg * MAJOR_SHORT ? 'major' : 'minor',
      text: r.mine === 0
        ? `You never cast ${r.name}. The top ${comparison.count} ${spec} players on this boss cast it ${r.avg.toFixed(1)} times a minute.`
        : `You cast ${r.name} ${r.mine.toFixed(1)} times a minute; the top ${comparison.count} ${spec} players on this boss cast it ${r.avg.toFixed(1)} times a minute.`,
    }));
}

/**
 * Tips from the three checks. who: pid → player name; spec: e.g. "Frost Mage".
 * Healers get none: how much a healer casts, and when they start, depends on their assignment and the damage taken.
 * Gaps never become tips when most of the raid was idle too.
 */
export function rotationTips({ comparison, gaps = [], start, role, who, spec }) {
  const tips = [];
  if (role === 'healer') return tips;
  const fmt = fmtTime;
  if (comparison) {
    const bestName = who(comparison.best.pid);
    const short = comparison.rows
      .filter((r) => r.best >= TIP_CPM && r.bestCasts >= MIN_BEST_CASTS && r.mine < r.best * SHORT)
      .sort((a, b) => (a.mine / a.best) - (b.mine / b.best))
      .slice(0, MAX_TIPS);
    for (const r of short) {
      const name = r.name;
      tips.push({
        level: r.mine < r.best * MAJOR_SHORT ? 'major' : 'minor',
        text: r.mine === 0
          ? `You never cast ${name}. ${bestName}, the top ${spec} in this pull, cast it ${r.best.toFixed(1)} times a minute.`
          : `You cast ${name} ${r.mine.toFixed(1)} times a minute; ${bestName}, the top ${spec} in this pull, cast it ${r.best.toFixed(1)} times a minute.`,
      });
    }
  }
  if (start?.mine != null && start.raidMedian != null && start.mine > 4000 && start.mine > start.raidMedian + 3000) {
    tips.push({ level: 'minor', text: `Your first cast came ${fmt(start.mine)} into the pull; most of the raid had started by ${fmt(start.raidMedian)}. The opening seconds are when buffs and cooldowns are all up.` });
  }
  // The wait before the first cast is the opener's tip, not a gap.
  const own = gaps.filter((g) => !g.raidIdle && g.length >= 8000 && !g.fromPull);
  if (own.length) {
    const g = own[0];
    tips.push({
      level: g.length >= 15000 ? 'major' : 'minor',
      text: `You cast nothing for ${Math.round(g.length / 1000)} seconds (${fmt(g.from)}–${fmt(g.to)}) while most of the raid kept casting.${own.length > 1 ? ` There ${own.length === 2 ? 'was 1 more gap' : `were ${own.length - 1} more gaps`} of 8 seconds or longer.` : ''}`,
    });
  }
  return tips;
}
