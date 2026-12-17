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

// Flask, elixir and food detection, kept from the MoP version: "Flask of …" / "Elixir of …" names or flask and elixir
// icons, and "Well Fed" or a food icon. NOT yet checked on a real Forever log. In the original 2004 game many flask
// buffs aren't named "Flask of …" (Flask of Supreme Power's buff is "Supreme Power") and many foods aren't "Well Fed",
// so if Forever does the same, players could be wrongly flagged. Check against a real log (Settings › Show raw API
// data, the combatant info auras) and add the real names here.
export function isFlask(name = '', icon = '') {
  return /^(flask|elixir) of /i.test(name) || /flask|elixir/i.test(icon);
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
