// A fake 11-player WoW: Forever raid night, served by a stubbed fetch so the UI can be previewed without an API client.
// Only used by tests/preview.html. Boss, ability and item names are made up (apart from Onyxia); real Forever logs
// haven't been seen yet.

const PLAYERS = [
  [1, 'Bulwark', 'Warrior', 'Protection'], [2, 'Ursoc', 'Druid', 'Guardian'],
  [3, 'Lumen', 'Priest', 'Holy'], [4, 'Lightwell', 'Paladin', 'Holy'], [5, 'Tidecall', 'Shaman', 'Restoration'],
  [6, 'Frostbyte', 'Mage', 'Frost'], [7, 'Shank', 'Rogue', 'Combat'], [8, 'Quiver', 'Hunter', 'BeastMastery'],
  [9, 'Hexxa', 'Warlock', 'Destruction'], [10, 'Rageclaw', 'Warrior', 'Fury'], [11, 'Glacia', 'Mage', 'Frost'],
];
const ROLE = { Protection: 'tank', Guardian: 'tank', Holy: 'healer', Restoration: 'healer' };
const ids = PLAYERS.map((p) => p[0]);

const ABILITIES = [
  [1, 'Melee', 'ability_meleedamage.jpg'], [116, 'Frostbolt', 'spell_frost_frostbolt02.jpg'],
  [12472, 'Icy Veins', 'spell_frost_coldhearted.jpg'], [55342, 'Mirror Image', 'spell_magic_lesserinvisibilty.jpg'],
  [116281, 'Grave Spike', 'inv_misc_gem_sapphire_01.jpg'], [130395, 'Binding Chains', 'ability_warlock_fireandbrimstone.jpg'],
  [115861, 'Bone Nova', 'spell_shadow_unholyfrenzy.jpg'], [116157, 'Tomb Slam', 'ability_warrior_shockwave.jpg'],
  [116784, 'Barrow Flame', 'spell_fire_felflamering.jpg'], [117558, 'Soul Leech', 'spell_shadow_lifedrain02.jpg'],
  [116161, 'Wandering Spirit', 'spell_shadow_soulgem.jpg'], [2061, 'Flash Heal', 'spell_holy_flashheal.jpg'],
  [105691, 'Flask of the Titans', 'inv_potion_62.jpg'], [104277, 'Well Fed', 'spell_misc_food.jpg'],
  [17538, 'Elixir of the Mongoose', 'inv_potion_32.jpg'], [17539, 'Greater Arcane Elixir', 'inv_potion_25.jpg'],
  [105702, 'Mighty Rage Potion', 'inv_potion_41.jpg'], [1766, 'Kick', 'ability_kick.jpg'],
  [116835, 'Shadow Bolt Volley', 'spell_shadow_shadowbolt.jpg'], [3, 'Falling', 'ability_rogue_quickrecovery.jpg'],
  [122336, 'Deep Breath', 'spell_fire_selfdestruct.jpg'], [1126, 'Mark of the Wild', 'spell_nature_regeneration.jpg'],
  [21562, 'Power Word: Fortitude', 'spell_holy_wordfortitude.jpg'], [6673, 'Battle Shout', 'ability_warrior_battleshout.jpg'],
  [1459, 'Arcane Brilliance', 'spell_holy_magicalsentry.jpg'], [113742, "Swiftblade's Cunning", 'ability_rogue_slicedice.jpg'],
  [116956, 'Grace of Air', 'spell_nature_windfury.jpg'], [114239, 'Nether Tempest', 'spell_mage_nethertempest.jpg'],
  [116257, 'Invocation', 'spell_arcane_arcane03.jpg'], [113746, 'Weakened Armor', 'ability_warrior_sunder.jpg'],
  [84617, 'Revealing Strike', 'inv_sword_97.jpg'], [5171, 'Slice and Dice', 'ability_rogue_slicedice.jpg'],
  [32182, 'Heroism', 'ability_shaman_heroism.jpg'], [64843, 'Divine Hymn', 'spell_holy_divinehymn.jpg'],
  [98008, 'Spirit Link Totem', 'spell_shaman_spiritlink.jpg'], [120, 'Cone of Cold', 'spell_frost_glacier.jpg'],
  [23881, 'Bloodthirst', 'spell_nature_bloodlust.jpg'], [1752, 'Sinister Strike', 'spell_shadow_ritualofsacrifice.jpg'],
  [2643, 'Multi-Shot', 'ability_upgrademoonglaive.jpg'], [686, 'Shadow Bolt', 'spell_shadow_shadowbolt.jpg'],
  [331, 'Healing Wave', 'spell_nature_magicimmunity.jpg'], [635, 'Holy Light', 'spell_holy_holybolt.jpg'],
  [6807, 'Maul', 'ability_druid_maul.jpg'], [7386, 'Sunder Armor', 'ability_warrior_sunder.jpg'],
  [81326, 'Physical Vulnerability', 'ability_warrior_colossussmash.jpg'], [115798, 'Weakened Blows', 'ability_warrior_thunderclap.jpg'],
];

const BOSSES = {
  1395: ['Gravewarden Thal', 100], 1390: ['The Hollow Matron', 101], 1434: ['Bonecaller Ruul', 102],
  1507: ['Onyxia', 103],
};
// Named MSV and HOF from when this was a MoP fixture: the first raid and the second.
const MSV = { id: 1008, name: 'Barrow Deeps' };
const HOF = { id: 1009, name: "Onyxia's Lair" };
const ZONE_OF = { 1395: MSV, 1390: MSV, 1434: MSV, 1507: HOF };

// [encounterID, kill, durationSec, bossPct]. The last pull is in a second raid, to show raid grouping.
const PULLS = [[1395, false, 192, 41.2], [1395, false, 245, 12.8], [1395, true, 301, 0], [1390, false, 160, 55], [1390, true, 352, 0], [1434, false, 210, 22.4], [1434, false, 277, 6.1], [1507, true, 330, 0]];
let t = 60_000;
const FIGHTS = PULLS.map(([enc, kill, dur, pct], i) => {
  const f = { id: i + 1, encounterID: enc, name: BOSSES[enc][0], kill, startTime: t, endTime: t + dur * 1000, size: 10, difficulty: 3,
    bossPercentage: pct, fightPercentage: pct, friendlyPlayers: ids };
  t += dur * 1000 + 120_000;
  return f;
});

// Deaths per fight: [playerId, secondsIn, abilityId, pattern]
const DEATHS = {
  1: [[7, 41, 116281, 'spike'], [9, 63, 130395, 'attrition'], [6, 70, 115861, 'burst'], [1, 150, 1, 'tank'], [3, 160, 115861, 'burst'], [8, 165, 115861, 'burst'], [10, 170, 1, 'burst']],
  2: [[9, 88, 3, 'fall'], [2, 200, 1, 'tank'], [5, 210, 115861, 'burst'], [6, 215, 115861, 'burst'], [7, 220, 130395, 'attrition']],
  3: [[8, 140, 116281, 'spike']],
  4: [[6, 30, 116784, 'spike'], [7, 95, 116157, 'burst'], [3, 120, 116835, 'attrition'], [1, 130, 1, 'tank'], [4, 140, 116157, 'burst'], [9, 150, 116157, 'burst']],
  6: [[10, 55, 116161, 'attrition'], [7, 80, 117558, 'spike'], [5, 160, 1, 'burst'], [9, 170, 117558, 'burst'], [6, 180, 117558, 'burst'], [1, 195, 1, 'tank']],
  7: [[7, 200, 117558, 'burst'], [6, 230, 117558, 'burst'], [3, 245, 117558, 'burst'], [9, 255, 117558, 'burst'], [10, 262, 1, 'burst'], [2, 270, 1, 'tank']],
};

const boss = (f) => BOSSES[f.encounterID][1];
const deathEvents = [];
const windowEvents = {};
for (const f of FIGHTS) {
  windowEvents[f.id] = [];
  for (const [pid, sec, ab, pattern] of DEATHS[f.id] || []) {
    const ts = f.startTime + sec * 1000;
    deathEvents.push({ timestamp: ts, type: 'death', sourceID: -1, targetID: pid, fight: f.id, killerID: boss(f), killingAbilityGameID: ab });
    const W = windowEvents[f.id];
    const hit = (dt, ability, amount, extra = {}) => W.push({ timestamp: ts - dt, type: 'damage', sourceID: ability === 3 ? -1 : boss(f), targetID: pid,
      abilityGameID: ability, amount, fight: f.id, maxHitPoints: 450_000, resourceActor: 2, ...extra });
    if (pattern === 'spike') { hit(6000, 1, 20_000, { hitPoints: 430_000 }); hit(0, ab, 520_000, { overkill: 90_000, hitPoints: 0 }); }
    if (pattern === 'fall') hit(0, 3, 600_000, { overkill: 150_000, hitPoints: 0 });
    if (pattern === 'attrition') for (let k = 9; k >= 0; k--) hit(k * 1000, ab, 46_000, { overkill: k === 0 ? 4000 : 0, hitPoints: Math.max(0, 450_000 - (10 - k) * 46_000) });
    if (pattern === 'burst') { hit(8000, 1, 30_000); hit(2000, ab, 180_000); hit(1000, ab, 160_000); hit(0, ab, 150_000, { overkill: 40_000, hitPoints: 0 }); }
    if (pattern === 'tank') for (let k = 7; k >= 0; k--) hit(k * 900, 1, 70_000, { overkill: k === 0 ? 12_000 : 0 });
    if (pattern !== 'burst' && pattern !== 'tank') W.push({ timestamp: ts - 7000, type: 'heal', sourceID: 3, targetID: pid, abilityGameID: 2061, amount: 60_000, fight: f.id });
  }
}

const gear = (pid, missing = []) => Array.from({ length: 19 }, (_, slot) => {
  if (slot === 3 || slot === 18 || (slot === 16 && [6, 9, 10].includes(pid))) return { id: 0, slot };
  return { id: 86000 + slot * 10 + pid, slot, quality: slot === 1 && pid === 8 ? 3 : 4, icon: 'inv_helmet_96.jpg',
    itemLevel: 66 + ((pid * 7 + slot * 3) % 14), permanentEnchant: missing.includes(slot) ? 0 : 4400 + slot };
});
const MISSING = { 7: [6, 7], 9: [14] };
const combatants = FIGHTS.flatMap((f) => ids.map((pid) => ({
  timestamp: f.startTime, type: 'combatantinfo', sourceID: pid, fight: f.id, gear: gear(pid, MISSING[pid]),
  auras: [
    ...((pid === 9 && f.id > 3) || (pid === 7 && f.id % 2) || pid === 11 ? [] : [{ source: pid, ability: 105691, stacks: 1 }]),
    // Elixirs: Shank and Quiver run Mongoose, the casters Greater Arcane (Glacia skips her flask for it).
    ...([7, 8].includes(pid) ? [{ source: pid, ability: 17538, stacks: 1 }] : []),
    ...([6, 9, 11].includes(pid) ? [{ source: pid, ability: 17539, stacks: 1 }] : []),
    ...(pid === 10 && f.id === 6 ? [] : [{ source: pid, ability: 104277, stacks: 1 }]),
    // Raid buffs. Nobody brings spell haste; Shank missed Mark of the Wild on the first pull.
    ...[[1126, 2], [21562, 3], [6673, 1], [1459, 6], [113742, 7], [116956, 5]].filter(([ab]) => !(ab === 1126 && pid === 7 && f.id === 1))
      .map(([ability, source]) => ({ source, ability, stacks: 1 })),
  ],
})));
const potions = FIGHTS.flatMap((f) => ids.filter((pid) => pid !== 9 && !ROLE[PLAYERS[pid - 1][3]]).flatMap((pid) => [
  { timestamp: f.startTime - 1000, type: 'cast', sourceID: pid, fight: f.id, abilityGameID: 105702 },
  ...(f.kill ? [{ timestamp: f.startTime + 40_000, type: 'cast', sourceID: pid, fight: f.id, abilityGameID: 105702 }] : []),
]));

function table(f, kind) {
  const secs = f ? (f.endTime - f.startTime) / 1000 : 1800;
  return {
    totalTime: secs * 1000,
    entries: PLAYERS.filter(([, , , spec]) => (kind === 'heal' ? ROLE[spec] === 'healer' : ROLE[spec] !== 'healer')).map(([id, name, cls, spec]) => {
      const base = kind === 'heal' ? 85_000 + id * 4000 : ROLE[spec] === 'tank' ? 45_000 + id * 2000 : 120_000 + id * 6000;
      return { id, name, type: cls, icon: `${cls}-${spec}`, total: base * secs, activeTime: secs * 1000 * (0.78 + (id % 5) * 0.05),
        ...(kind === 'heal' ? { overheal: base * secs * (0.25 + id * 0.04) } : {}) };
    }),
  };
}

// Every player's casts in a pull, for the player page's rotation checks. Everyone stops 120–132s in (the boss is
// away), Frostbyte also stops 60–75s in on their own and casts Frostbolt slower than Glacia, the other Frost Mage,
// and never casts Cone of Cold. Frostbolt has a cast time (begincast, then cast); the rest are instants.
const FILLER = { 1: 7386, 2: 6807, 3: 2061, 4: 635, 5: 331, 7: 1752, 8: 2643, 9: 686, 10: 23881 };
const fightCasts = (f) => {
  const out = [];
  const secs = (f.endTime - f.startTime) / 1000;
  const away = (s) => s >= 120 && s < 132;
  const add = (pid, s, ability, castTime = 0) => {
    if (castTime) out.push({ timestamp: f.startTime + (s - castTime) * 1000, type: 'begincast', sourceID: pid, abilityGameID: ability, fight: f.id });
    out.push({ timestamp: f.startTime + s * 1000, type: 'cast', sourceID: pid, abilityGameID: ability, fight: f.id });
  };
  for (const [pid, ability] of Object.entries(FILLER)) for (let s = 1 + (pid % 3) * 0.4; s < secs; s += 2) if (!away(s)) add(Number(pid), s, ability);
  add(6, 1.5, 12472);
  for (let s = 5.5; s < secs; s += 3.2) if (!away(s) && !(s >= 60 && s < 75)) add(6, s, 116, 2.5);
  add(11, 1, 12472);
  if (secs > 200) add(11, 190, 12472);
  for (let s = 3.5; s < secs; s += 2.6) if (!away(s)) add(11, s, Math.round(s / 2.6) % 5 === 0 ? 120 : 116, Math.round(s / 2.6) % 5 === 0 ? 0 : 2.5);
  return out.sort((a, b) => a.timestamp - b.timestamp);
};

const interrupts = FIGHTS.flatMap((f) => [7, 7, 7, 10, 1].map((pid, i) => ({ timestamp: f.startTime + 20_000 * (i + 1), type: 'interrupt', sourceID: pid, fight: f.id, abilityGameID: 1766, extraAbilityGameID: 116835 })));
const dispels = FIGHTS.flatMap((f) => [3, 4, 3].map((pid, i) => ({ timestamp: f.startTime + 30_000 * (i + 1), type: 'dispel', sourceID: pid, fight: f.id, abilityGameID: 527, extraAbilityGameID: 117558 })));

// Parses vary a little by pull and by code (night), so the player trend page has something to show.
const rankings = (f, code = '') => ({ data: [{ fightID: f.id, roles: { dps: { characters: PLAYERS.map(([id, name]) => ({
  name, rankPercent: (id * 37 + f.id * 11 + code.length * 3 + (code.charCodeAt(code.length - 3) || 0) * 7) % 100, amount: 150_000 + id * 9000 + f.id * 2000 })) } } }] });

const REPORT = {
  code: 'PreviewReport0001', title: 'Barrow Deeps — Thursday', startTime: Date.UTC(2026, 9, 29, 9, 30), endTime: Date.UTC(2026, 9, 29, 12, 0),
  zone: { id: 1008, name: 'Barrow Deeps' }, owner: { name: 'ChaosNova' }, guild: { name: 'Fable', server: { name: 'Mirage Raceway' } },
  fights: FIGHTS,
  masterData: {
    actors: [
      ...PLAYERS.map(([id, name, cls]) => ({ id, gameID: 0, name, type: 'Player', subType: cls, server: 'Mirage Raceway' })),
      { id: 100, name: 'Gravewarden Thal', type: 'NPC', subType: 'Boss' }, { id: 101, name: 'The Hollow Matron', type: 'NPC', subType: 'Boss' },
      { id: 102, name: 'Bonecaller Ruul', type: 'NPC', subType: 'Boss' },
      { id: 103, name: 'Onyxia', type: 'NPC', subType: 'Boss' },
    ],
    abilities: ABILITIES.map(([gameID, name, icon]) => ({ gameID, name, icon, type: 1 })),
  },
};

const fightsIn = (q) => {
  const m = q.match(/fightIDs: \[([\d,]+)\]/);
  return m ? m[1].split(',').map(Number) : null;
};

// ---------- guild: eight raid nights of Barrow Deeps progression, then Onyxia's Lair ----------

const GUILD = { id: 777, name: 'Fable', faction: { name: 'Alliance' }, server: { name: 'Mirage Raceway', slug: 'mirage-raceway', region: { slug: 'us' } } };
// Per night: [encounterID, wipes, kill, killSeconds, bestWipePct]
const NIGHT_PLAN = [
  [[1395, 4, false, 0, 18]],
  [[1395, 2, true, 330], [1390, 3, false, 0, 40]],
  [[1395, 1, true, 310], [1390, 2, true, 390]],
  [[1395, 0, true, 298], [1390, 1, true, 360], [1434, 5, false, 0, 22]],
  [[1395, 0, true, 290], [1390, 0, true, 352], [1434, 4, false, 0, 9]],
  [[1395, 0, true, 284], [1390, 0, true, 340], [1434, 3, true, 420], [1507, 3, false, 0, 30]],
  [[1395, 0, true, 279], [1390, 0, true, 335], [1434, 1, true, 401], [1507, 2, false, 0, 12]],
  [[1395, 0, true, 270], [1390, 0, true, 330], [1434, 0, true, 395], [1507, 1, true, 330], [1395, 2, true, 360, 25, 4]],
];
const GUILD_REPORTS = NIGHT_PLAN.map((plan, n) => {
  const start = Date.UTC(2026, 8, 3 + Math.floor(n / 2) * 7 + (n % 2) * 2, 9, 30);
  let t = 60_000;
  let id = 1;
  const fights = [];
  for (const [enc, wipes, kill, killSecs, best, diff = 3] of plan) {
    for (let w = 0; w < wipes; w++) {
      const dur = 150_000 + w * 20_000;
      fights.push({ id: id++, encounterID: enc, name: BOSSES[enc][0], kill: false, bossPercentage: best + (wipes - 1 - w) * 7, startTime: t, endTime: t + dur, difficulty: diff, size: 10 });
      t += dur + 90_000;
    }
    if (kill) {
      fights.push({ id: id++, encounterID: enc, name: BOSSES[enc][0], kill: true, bossPercentage: 0, startTime: t, endTime: t + killSecs * 1000, difficulty: diff, size: 10 });
      t += killSecs * 1000 + 90_000;
    }
  }
  const zone = plan.some(([enc]) => enc === 1507) ? HOF : MSV;
  return { code: n === NIGHT_PLAN.length - 1 ? 'PreviewReport0001' : `GuildNight000${n + 1}xx`, title: `${zone.name} — night ${n + 1}`, startTime: start, endTime: start + t, zone, fights };
}).reverse();
const ATTENDANCE = GUILD_REPORTS.map((r, n) => ({
  code: r.code, startTime: r.startTime, zone: r.zone,
  // n = 0 is the newest raid. Rageclaw stopped coming three raids ago, so shows as lapsed.
  players: PLAYERS.map(([id, name, cls]) => ({ name, type: cls, presence: (id === 9 && n % 3 === 0) ? 0 : (id === 5 && n % 4 === 1) ? 2 : (id === 10 && n < 3) ? 0 : 1 })),
}));
// Thirty older raids, so the 50-report window needs more than one 25-raid attendance page.
for (let n = 0; n < 30; n++) {
  const startTime = GUILD_REPORTS[GUILD_REPORTS.length - 1].startTime - (n + 1) * 3.5 * 86_400_000;
  ATTENDANCE.push({ code: `OldRaid${String(n).padStart(2, '0')}xxxxxxx`, startTime, zone: MSV,
    players: PLAYERS.map(([id, name, cls]) => ({ name, type: cls, presence: id === 6 && n % 2 ? 0 : 1 })) });
}
// Every boss in each raid, as worldData.zone.encounters returns them.
const ZONE_ENCOUNTERS = {
  1008: [[1395, 'Gravewarden Thal'], [1390, 'The Hollow Matron'], [1434, 'Bonecaller Ruul'], [1436, 'The Drowned Host'], [1500, 'Mother of Barrows'], [1407, 'The Deep King']],
  1009: [[1507, 'Onyxia']],
};
// Warcraft Logs class ids are alphabetical. Hexxa raids but isn't in the guild; three alts never raid.
const CLASS_IDS = { Druid: 2, Hunter: 3, Mage: 4, Paladin: 6, Priest: 7, Rogue: 8, Shaman: 9, Warlock: 10, Warrior: 11 };
const CLASS_LIST = Object.entries(CLASS_IDS).map(([name, id]) => ({ id, name }));
const MEMBERS = [
  ...PLAYERS.filter(([id]) => id !== 9).map(([id, name, cls]) => ({ id: 1000 + id, name, guildRank: id === 1 ? 0 : id <= 5 ? 1 : 3, classID: CLASS_IDS[cls], level: 60 })),
  { id: 2001, name: 'Bulwarkalt', guildRank: 4, classID: CLASS_IDS.Paladin, level: 58 },
  { id: 2002, name: 'Lumenbank', guildRank: 5, classID: CLASS_IDS.Priest, level: 1 },
  { id: 2003, name: 'Oldfriend', guildRank: 3, classID: CLASS_IDS.Druid, level: 60 },
];

function respond(query, variables) {
  const rate = { rateLimitData: { limitPerHour: 3600, pointsSpentThisHour: 212, pointsResetIn: 1800 } };
  const fid = variables.f?.[0] ?? fightsIn(query)?.[0];
  const fight = FIGHTS.find((x) => x.id === fid);
  const wrap = (report) => ({ data: { reportData: { report } } });
  if (/r\d+: report\(code:/.test(query) && query.includes('fights(') && !query.includes('playerDetails')) {
    // Boss pulls for a batch of guild logs, aliased r0, r1, …
    const reps = {};
    for (const m of query.matchAll(/(r\d+): report\(code: "([^"]+)"\)/g)) reps[m[1]] = { fights: GUILD_REPORTS.find((x) => x.code === m[2])?.fights || [] };
    return { data: { ...rate, reportData: reps } };
  }
  if (query.includes('characterRankings')) {
    // The top five of a spec on a boss: made-up players whose logs are copies of Glacia in pull 3.
    const names = ['Rimefang', 'Shiverlight', 'Coldwater', 'Frostmourn', 'Icewhisper', 'Snowdrift'];
    return { data: { ...rate, worldData: { encounter: { characterRankings: { page: 1, hasMorePages: true, count: 6,
      rankings: names.map((name, i) => ({ name, class: variables.c, spec: variables.s, amount: 2000 - i * 50, report: { code: `TopLog000${i + 1}`, fightID: 3, startTime: 0 } })) } } } } };
  }
  if (query.includes('worldData')) {
    const zones = [...query.matchAll(/z(\d+): zone/g)].map((m) => [`z${m[1]}`, {
      id: Number(m[1]), difficulties: [{ id: 3, name: 'Normal' }, { id: 4, name: 'Heroic' }],
      encounters: (ZONE_ENCOUNTERS[m[1]] || []).map(([id, name]) => ({ id, name })),
      expansion: { id: 1100, name: 'Forever' },
    }]);
    return { data: { worldData: Object.fromEntries(zones) } };
  }
  if (query.includes('playerDetails')) {
    // Shaped like Warcraft Logs' playerDetails JSON: players grouped by role, "Class-Spec" icons.
    const byRole = { tanks: [], healers: [], dps: [] };
    for (const [id, name, cls, spec] of PLAYERS) {
      const role = ROLE[spec] === 'tank' ? 'tanks' : ROLE[spec] === 'healer' ? 'healers' : 'dps';
      byRole[role].push({ name, id, type: cls, icon: `${cls}-${spec}`, specs: [{ spec, count: 1 }] });
    }
    const reps = {};
    for (const m of query.matchAll(/(r\d+): report/g)) reps[m[1]] = { playerDetails: { data: { playerDetails: byRole } } };
    return { data: { reportData: reps } };
  }
  if (query.includes('members(')) {
    return { data: { gameData: { classes: CLASS_LIST }, guildData: { guild: { members: { data: MEMBERS, has_more_pages: false } } } } };
  }
  if (query.includes('attendance(')) {
    // Like the real API: more than 25 per request is refused.
    if (variables.limit > 25) return { errors: [{ message: 'limit must be 25 or less' }] };
    const page = variables.page || 1;
    const data = ATTENDANCE.slice((page - 1) * variables.limit, page * variables.limit);
    return { data: { guildData: { guild: { attendance: { data, has_more_pages: page * variables.limit < ATTENDANCE.length } } } } };
  }
  if (query.includes('reports(guildID')) {
    const page = variables.page || 1;
    const data = GUILD_REPORTS.slice((page - 1) * variables.limit, page * variables.limit);
    return { data: { reportData: { reports: { data, has_more_pages: page * variables.limit < GUILD_REPORTS.length } } } };
  }
  if (query.includes('guildData')) return { data: { guildData: { guild: GUILD } } };
  if (query.includes('actors(type: "Player")') && variables.code?.startsWith('TopLog')) {
    // A ranked player's pull in someone else's log: pull 3, with the ranked player as actor 11.
    const name = ['Rimefang', 'Shiverlight', 'Coldwater', 'Frostmourn', 'Icewhisper', 'Snowdrift'][Number(variables.code.slice(-1)) - 1];
    return wrap({ fights: [{ id: 3, startTime: FIGHTS[2].startTime, endTime: FIGHTS[2].endTime }],
      masterData: { actors: [{ id: 11, name }], abilities: REPORT.masterData.abilities } });
  }
  if (query.includes('masterData')) {
    // Every log is the same night's pulls, but under its own code, title and date so pages across logs can tell them apart.
    const g = variables.code !== REPORT.code && GUILD_REPORTS.find((x) => x.code === variables.code);
    return { data: { ...rate, reportData: { report: g ? { ...REPORT, code: g.code, title: g.title, startTime: g.startTime } : REPORT } } };
  }
  if (query.includes('gameZone')) return wrap({ fights: FIGHTS.map((x) => ({ id: x.id, gameZone: ZONE_OF[x.encounterID] })) });
  if (/^\{\s*rateLimitData/.test(query.trim())) return { data: rate };
  if (query.includes('dataType: Deaths')) return wrap({ events: { data: deathEvents, nextPageTimestamp: null } });
  if (query.includes('d0:')) {
    const r = {};
    for (const m of query.matchAll(/([dh])(\d+): events/g)) r[`${m[1]}${m[2]}`] = { data: m[2] === '0' ? windowEvents[fid].filter((e) => (m[1] === 'd') === (e.type === 'damage')) : [] };
    return wrap(r);
  }
  if (query.includes('graph(dataType: DamageDone')) {
    // One pull over time: each player's DPS every second, and the boss's hit points falling to where the pull ended.
    const secs = Math.round((fight.endTime - fight.startTime) / 1000);
    const wave = (i, k) => 1 + 0.25 * Math.sin((i + k * 7) / 9) + (i < 40 ? 0.35 : 0);
    const series = PLAYERS.filter(([, , , spec]) => ROLE[spec] !== 'healer').map(([id, name, cls]) => ({
      name, type: cls, pointStart: fight.startTime, pointInterval: 1000,
      data: Array.from({ length: secs }, (_, i) => Math.round((120_000 + id * 6000) * wave(i, id) * (fight.kill ? 1.05 : 1))),
    }));
    const endPct = fight.kill ? 0 : fight.bossPercentage;
    const health = [{ name: BOSSES[fight.encounterID][0], type: 'Boss', pointStart: fight.startTime, pointInterval: 1000,
      data: Array.from({ length: secs }, (_, i) => Math.round(100e6 * (1 - (1 - endPct / 100) * Math.pow(i / secs, 0.9)))) }];
    return wrap({ damage: { data: { series } }, health: { data: { series: health } } });
  }
  if (query.includes('rankings(')) {
    const fights = (variables.f || []).map((id) => FIGHTS.find((x) => x.id === id)).filter(Boolean);
    return wrap({ rankings: { data: fights.flatMap((f) => rankings(f, variables.code).data) } });
  }
  if (query.includes('buffs: table(dataType: Buffs')) {
    // One player's aura uptimes (ms). Only asked for once a spec has checks (none yet for Forever).
    const span = fight.endTime - fight.startTime;
    const up = (name, share) => ({ name, guid: ABILITIES.find((a) => a[1] === name)?.[0] ?? 0, totalUptime: Math.round(span * share), totalUses: 3 });
    const buffs = { 6: [up('Invocation', 0.78)], 7: [up('Slice and Dice', 0.97)] }[variables.p] || [];
    return wrap({ buffs: { data: { auras: buffs } } });
  }
  if (query.includes('dataType: Buffs') && query.includes('filterExpression')) {
    // Raid buff events: Shank's Mark of the Wild is missing from the first pull's snapshot but refreshed mid-pull,
    // so it was really up at the pull.
    const want = fightsIn(query) || [];
    const f1 = FIGHTS[0];
    const events = want.includes(f1.id) ? [{ timestamp: f1.startTime + 30_000, type: 'refreshbuff', sourceID: 2, targetID: 7, abilityGameID: 1126, fight: f1.id }] : [];
    return wrap({ events: { data: events, nextPageTimestamp: null } });
  }
  if (query.includes('dataType: Debuffs') && query.includes('filterExpression')) {
    // Debuffs on the boss by name, from everyone (the app keeps the player's own): Frostbyte's Nether Tempest with one
    // gap, Shank's Revealing Strike patchy, and a second rogue's Revealing Strike that must not count for Shank.
    const f = FIGHTS.find((x) => x.id === fightsIn(query)[0]);
    const span = f.endTime - f.startTime;
    const plans = [[6, 114239, [[0.01, 0.5], [0.57, 1]]], [7, 84617, [[0.05, 0.3], [0.4, 0.6], [0.75, 0.95]]], [99, 84617, [[0, 1]]]];
    const events = plans.flatMap(([pid, ab, spans]) => spans.flatMap(([a, b]) => [
      { timestamp: f.startTime + Math.round(span * a), type: 'applydebuff', sourceID: pid, targetID: boss(f), abilityGameID: ab, fight: f.id },
      ...(b < 1 ? [{ timestamp: f.startTime + Math.round(span * b), type: 'removedebuff', sourceID: pid, targetID: boss(f), abilityGameID: ab, fight: f.id }] : []),
    ]));
    return wrap({ events: { data: events.sort((x, y) => x.timestamp - y.timestamp), nextPageTimestamp: null } });
  }
  if (query.includes('debuffs: table(dataType: Debuffs')) {
    // Raid debuffs on the boss: armor and Weakened Blows kept up, Physical Vulnerability patchy, no spell debuff.
    const span = fight.endTime - fight.startTime;
    const up = (name, share) => ({ name, totalUptime: Math.round(span * share) });
    return wrap({ debuffs: { data: { auras: [up('Weakened Armor', 0.98), up('Physical Vulnerability', 0.62), up('Weakened Blows', 0.93)] } } });
  }
  if (query.includes('dataType: DamageTaken') && query.includes('filterExpression')) {
    // Avoidable hits: only asked for once a boss has a mechanics list (none yet for Forever).
    const want = fightsIn(query) || [];
    const hits = [];
    for (const f of FIGHTS.filter((x) => want.includes(x.id))) {
      const plan = f.encounterID === 1390 ? [116157, [7, 7, 9, 4, 7]] : f.encounterID === 1507 ? [122336, [6, 8]] : null;
      if (!plan) continue;
      plan[1].forEach((pid, i) => hits.push({ timestamp: f.startTime + 15_000 * (i + 1), type: 'damage', sourceID: boss(f), targetID: pid, abilityGameID: plan[0], amount: 95_000, fight: f.id }));
    }
    return wrap({ events: { data: hits, nextPageTimestamp: null } });
  }
  if (query.includes('hostilityType: Enemies')) return wrap({ events: { data: [], nextPageTimestamp: null } });
  if (query.includes('combatants:')) {
    return wrap({
      combatants: { data: combatants.filter((c) => c.fight === fid) }, interrupts: { data: interrupts.filter((e) => e.fight === fid) },
      dispels: { data: dispels.filter((e) => e.fight === fid) }, potions: { data: potions.filter((e) => e.fight === fid) },
      damage: { data: table(fight, 'dmg') }, healing: { data: table(fight, 'heal') },
    });
  }
  if (/\bd\d+: table\(/.test(query)) {
    // Per-fight tables, aliased d<fightId> / h<fightId>.
    const r = {};
    for (const m of query.matchAll(/\b([dh])(\d+): table\(/g)) {
      const f = FIGHTS.find((x) => x.id === Number(m[2]));
      r[`${m[1]}${m[2]}`] = { data: f ? table(f, m[1] === 'd' ? 'dmg' : 'heal') : null };
    }
    return wrap(r);
  }
  if (query.includes('damage: table')) return wrap({ damage: { data: table(null, 'dmg') }, healing: { data: table(null, 'heal') }, interrupts: { data: interrupts }, dispels: { data: dispels } });
  if (query.includes('dataType: CombatantInfo')) return wrap({ events: { data: combatants, nextPageTimestamp: null } });
  if (query.includes('dataType: Casts') && query.includes('Divine Hymn')) {
    // Raid cooldowns: Heroism at every pull; Divine Hymn late on the first wipe, early on the kill; Spirit Link only
    // on the kill.
    const want = fightsIn(query) || [];
    const cds = FIGHTS.filter((f) => want.includes(f.id)).flatMap((f) => [
      { timestamp: f.startTime + 2000, type: 'cast', sourceID: 5, abilityGameID: 32182, fight: f.id },
      { timestamp: f.startTime + (f.kill ? 60_000 : 150_000), type: 'cast', sourceID: 3, abilityGameID: 64843, fight: f.id },
      ...(f.kill ? [{ timestamp: f.startTime + 120_000, type: 'cast', sourceID: 5, abilityGameID: 98008, fight: f.id }] : []),
    ]);
    return wrap({ events: { data: cds, nextPageTimestamp: null } });
  }
  if (query.includes('dataType: Casts') && query.includes('filterExpression')) return wrap({ events: { data: potions, nextPageTimestamp: null } });
  if (query.includes('dataType: Casts')) {
    const all = fightCasts(FIGHTS.find((x) => x.id === fightsIn(query)[0]));
    const source = Number((query.match(/sourceID: (\d+)/) || [])[1]);
    return wrap({ events: { data: source ? all.filter((e) => e.sourceID === source) : all, nextPageTimestamp: null } });
  }
  return { errors: [{ message: `preview fixture has no answer for: ${query.slice(0, 80)}` }] };
}

const ITEM_NAMES = {
  0: 'Barrowguard Helm', 1: 'Amulet of the Hollow', 2: "Gravewarden's Spaulders", 4: 'Chestguard of the Deep',
  5: 'Girdle of Binding', 6: 'Leggings of the Drowned', 7: 'Boots of the Bonecaller', 8: 'Bracers of the Matron',
  9: 'Gauntlets of Old Graves', 10: 'Band of the Barrow', 11: 'Ring of Whispers', 12: 'Talisman of Ashes',
  13: 'Charm of the Deep', 14: 'Cloak of Dust', 15: 'Gravecleaver', 16: 'Ward of Bones', 17: 'Barrow Longbow',
};

export function installFixture() {
  try { localStorage.setItem('fl.token', JSON.stringify({ access: 'preview', expires: null })); } catch { /* ignore */ }
  window.fetch = async (url, init = {}) => {
    // Wowhead tooltip data for item names. Fixture item ids encode the slot: 86000 + slot * 10 + player.
    const item = String(url).match(/nether\.wowhead\.com\/.*\/tooltip\/item\/(\d+)/);
    if (item) {
      const slot = Math.floor((Number(item[1]) - 86000) / 10);
      const name = ITEM_NAMES[slot] || `Item ${item[1]}`;
      return new Response(JSON.stringify({ name, quality: 4 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (!String(url).includes('/api/v2/')) return new Response('', { status: 404 });
    const { query, variables } = JSON.parse(init.body);
    let body;
    try { body = respond(query, variables || {}); } catch (err) { body = { errors: [{ message: `fixture error: ${err.message}` }] }; }
    log(`${query.replace(/\s+/g, ' ').slice(0, 120)} → ${body.errors ? body.errors[0].message : 'ok'}`);
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
}

// With ?debug, every query and its outcome is listed at the bottom of the page.
function log(line) {
  if (!new URLSearchParams(location.search).has('debug')) return;
  let pre = document.getElementById('fixture-log');
  if (!pre) {
    pre = document.createElement('pre');
    pre.id = 'fixture-log';
    document.body.appendChild(pre);
  }
  pre.textContent += `${line}\n`;
}
