// Spec-specific checks, keyed by "Class-Spec" as Warcraft Logs writes it (e.g. "Mage-Frost").
// Each is a list of uptimes the spec is expected to keep, judged against the time the player was alive:
//   { kind: 'buff' | 'debuff', names: [...], label?, target, tip, talent? }
// names: aura names that count (several are combined, e.g. two versions of one curse); label defaults to the first.
// kind 'buff' is an aura on the player; 'debuff' is one they apply to enemies (time on at least one enemy).
// talent: only judged when the player had it at all, since we can't see talents.
// Uptimes come from the player's Buffs table and their debuff events on enemies (fetchPlayerAuras), matched by name.
//
// WoW: Forever's spec names and abilities haven't been checked against a real log yet, so there are no checks yet and
// the player page shows only the general ones. Add a spec once a real log shows its spec name (the Players tab) and
// aura names (Settings › Show raw API data), e.g.:
//   'Warlock-Affliction': [debuff('Corruption', 0.9, 'Keep it ticking on the boss.')],

const buff = (names, target, tip, extra = {}) => ({ kind: 'buff', names: [].concat(names), target, tip, ...extra });
const debuff = (names, target, tip, extra = {}) => ({ kind: 'debuff', names: [].concat(names), target, tip, ...extra });

export const SPEC_MODULES = {};

