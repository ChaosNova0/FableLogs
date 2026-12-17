// Raid buff and debuff coverage. Buffs come from each player's auras at the pull (CombatantInfo); debuffs from the
// uptime of debuffs on enemies over the pull. Matching is by name or spell id, because Warcraft Logs sometimes shows an
// aura under another name than the game does, so list the ids seen in real logs too.
//
// WoW: Forever's raid buffs and debuffs haven't been checked against a real log yet, so both lists start empty, and
// while a list is empty its section isn't shown at all. Add entries once a real log shows the names
// (Settings › Show raw API data). Entry shapes:
//   buff:   { key, label, names: [...], ids?: [...], from: ['Class' or 'Class-Spec', ...], pet? }
//   debuff: { key, label, names: [...], ids?: [...], from: [...], target: 0–1, tip, pet? }
// from: classes (or "Class-Spec") that can provide it. pet: a hunter pet can provide it too.

export const RAID_BUFFS = [];

export const RAID_DEBUFFS = [];

const auraName = (a, lk) => a.name || lk.abilities.get(a.ability)?.name || '';
const matches = (entry, id, name) => (entry.ids || []).includes(id) || entry.names.includes(name);

// Can anyone in this raid provide it? classSpecs: ["Druid-Balance", ...] for the players in the pull.
function providers(entry, classSpecs) {
  const who = classSpecs.filter((cs) => entry.from.some((f) => (f.includes('-') ? cs === f : cs.split('-')[0] === f)));
  const hunter = entry.pet && classSpecs.some((cs) => cs.startsWith('Hunter'));
  return { who, hunter };
}

// Every raid buff name, for one filtered Buffs events query.
export const raidBuffNames = () => [...new Set(RAID_BUFFS.flatMap((b) => b.names))];

// A buff whose first event on a player in the pull is it fading or being refreshed was already up at the pull.
const WAS_UP = new Set(['removebuff', 'refreshbuff', 'removebuffstack', 'applybuffstack']);

/**
 * Raid buffs at the pull.
 * @param pids        players in the pull
 * @param combatants  CombatantInfo events for the pull
 * @param classSpecs  ["Class-Spec"] for those players (spec may be missing: "Class-")
 * @param buffEvents  raid buff events in the pull (fetchRaidBuffEvents). On a real (MoP Classic) log the pull
 *                    snapshot left out a buff that the player's buff history showed up from the first second, so a
 *                    buff also counts when its first event in the pull shows it was already up.
 * Returns null without combatant info or with no buffs listed; else [{ key, label, have, total, pct, providers, canProvide, hunter }].
 */
export function buffCoverage(pids, combatants, lk, classSpecs, buffEvents = []) {
  const infos = pids.map((pid) => combatants.find((c) => c.sourceID === pid)).filter(Boolean);
  if (!infos.length || !RAID_BUFFS.length) return null;
  const first = new Map();
  for (const e of [...buffEvents].sort((x, y) => x.timestamp - y.timestamp)) {
    const key = `${e.targetID}:${e.abilityGameID}`;
    if (!first.has(key)) first.set(key, e);
  }
  const upAtPull = (b, pid) => [...first.values()].some((e) => e.targetID === pid && WAS_UP.has(e.type) && matches(b, e.abilityGameID, lk.abilityName(e.abilityGameID)));
  return RAID_BUFFS.map((b) => {
    const have = infos.filter((c) => (c.auras || []).some((a) => matches(b, a.ability, auraName(a, lk))) || upAtPull(b, c.sourceID)).length;
    const { who, hunter } = providers(b, classSpecs);
    return { key: b.key, label: b.label, have, total: infos.length, pct: have / infos.length, canProvide: who.length > 0, hunter };
  });
}

/**
 * Raid debuffs on enemies over the pull, from a Debuffs table (hostilityType Enemies).
 * Uptime is the longest single debuff's uptime in each group, capped at 100% (several enemies can stack it up).
 */
export function debuffCoverage(table, fight, lk, classSpecs) {
  const auras = table?.auras || table?.data?.auras || [];
  if (!table || !RAID_DEBUFFS.length) return null;
  const duration = Math.max(1, fight.endTime - fight.startTime);
  return RAID_DEBUFFS.map((d) => {
    const found = auras.filter((a) => matches(d, a.guid, a.name || lk.abilities.get(a.guid)?.name));
    const uptime = found.length ? Math.min(1, Math.max(...found.map((a) => (a.totalUptime || 0) / duration))) : 0;
    const { who, hunter } = providers(d, classSpecs);
    return { key: d.key, label: d.label, tip: d.tip, target: d.target, uptime, canProvide: who.length > 0, hunter };
  });
}

// Buff coverage across a night: per buff, how many pulls had it on everyone. pulls: [{ fight, coverage }].
export function nightBuffCoverage(pulls) {
  const withInfo = pulls.filter((p) => p.coverage);
  if (!withInfo.length || !RAID_BUFFS.length) return null;
  return RAID_BUFFS.map((b) => {
    const rows = withInfo.map((p) => p.coverage.find((c) => c.key === b.key));
    const full = rows.filter((c) => c.pct >= 1).length;
    const missing = withInfo.filter((p, i) => rows[i].have === 0).map((p) => p.fight);
    return {
      key: b.key, label: b.label, full, pulls: withInfo.length, missing,
      avg: rows.reduce((t, c) => t + c.pct, 0) / rows.length,
      canProvide: rows.some((c) => c.canProvide), hunter: rows.some((c) => c.hunter),
    };
  });
}
