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
export const FLASK_BUFFS = [
  'Supreme Power',          // Flask of Supreme Power, confirmed
  'Distilled Wisdom',       // Flask of Distilled Wisdom
  'Flask of the Titans',
  'Chromatic Resistance',   // Flask of Chromatic Resistance
  'Petrification',          // Flask of Petrification
];

// Flask, elixir and food detection: a listed flask buff, a "Flask of …" / "Elixir of …" name, or a flask or elixir
// icon; and "Well Fed" or a food icon. Food and elixir names haven't been checked on a real Forever log yet: in the
// original game many foods aren't "Well Fed", so add real names here when a log shows someone wrongly flagged
// (Warcraft Logs › the pull › Buffs tab › the player).
export function isFlask(name = '', icon = '') {
  return FLASK_BUFFS.includes(name) || /^(flask|elixir) of /i.test(name) || /flask|elixir/i.test(icon);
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
