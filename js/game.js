// WoW: Forever specifics (forever.warcraftlogs.com). Matching is by name so it survives spell ID differences between
// ranks. Forever's potion names haven't been seen in a real log yet, so the list starts empty: while it is, the site
// doesn't judge potions at all rather than telling everyone they skipped one. Add names here once a real log shows
// them (Settings › Show raw API data).

// { name, dps }: dps marks throughput potions, the ones a raider is expected to use on a boss pull. Mana and healing
// potions still count as having used a potion.
export const POTIONS = [];

export const potionNames = () => POTIONS.map((p) => p.name);
export const tracksPotions = () => POTIONS.length > 0;
export const isPotion = (name = '') => POTIONS.some((p) => p.name === name);
export const isDpsPotion = (name = '') => POTIONS.some((p) => p.dps && p.name === name);

// Flask buffs whose names don't say "Flask": in Forever, as in the original game, the buff is named after its effect.
// "Supreme Power" (Flask of Supreme Power) is confirmed on a real Forever log (Dec 2026). The rest are the original
// game's names and not yet seen in a Forever log; a wrong name here only fails to match, it never flags anyone.
// Guides (Dec 2026) also list four new level-55 Natural flasks (Accuracy, Aggression, Precision, Swiftness); add
// their buff names once a log shows them.
export const FLASK_BUFFS = [
  'Supreme Power',          // Flask of Supreme Power, confirmed
  'Distilled Wisdom',       // Flask of Distilled Wisdom
  'Flask of the Titans',
  'Chromatic Resistance',   // Flask of Chromatic Resistance
  'Petrification',          // Flask of Petrification
];

// Elixir buffs whose names don't say "Elixir" (in the original game, Elixir of Greater Agility's buff is
// "Greater Agility" and Mageblood's is "Mana Regeneration"). Empty until a real Forever log shows them: Prep & gear's
// "Buffs at the pull" list (with Show raw API data on) is where to find them.
export const ELIXIR_BUFFS = [];

// Flasks and elixirs are shown, never judged: in Forever only a few flasks exist and many raiders run several
// elixirs instead (one per stat), so "no flask" isn't a mistake. An elixir is a listed elixir buff or anything with
// "Elixir" in its name or icon. Food is a "Well Fed" buff or a food icon. Food names haven't been checked on a real
// Forever log yet: in the original game many foods aren't "Well Fed", so add real names here when a log shows someone
// wrongly flagged (Warcraft Logs › the pull › Buffs tab › the player).
export function isFlask(name = '', icon = '') {
  return FLASK_BUFFS.includes(name) || /^flask of /i.test(name) || /flask/i.test(icon);
}

export function isElixir(name = '', icon = '') {
  return !isFlask(name, icon) && (ELIXIR_BUFFS.includes(name) || /\belixir\b/i.test(name) || /elixir/i.test(icon));
}

export function isFood(name = '', icon = '') {
  return /^well fed$/i.test(name) || /^food$/i.test(name) || /misc_food/i.test(icon);
}

// Forever has the nine original classes.
export const CLASS_COLORS = {
  Druid: '#FF7C0A', Hunter: '#AAD372', Mage: '#3FC7EB', Paladin: '#F48CBA', Priest: '#FFFFFF',
  Rogue: '#FFF468', Shaman: '#0070DD', Warlock: '#8788EE', Warrior: '#C69B6D',
};

export function classColor(subType) {
  return CLASS_COLORS[String(subType || '').replace(/\s+/g, '')] || 'var(--text)';
}
