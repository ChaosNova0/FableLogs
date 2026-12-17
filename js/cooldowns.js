// Major throughput and raid cooldowns per class, matched by spell name.
// WoW: Forever's cooldowns haven't been checked against a real log yet, so the list starts empty and the player page
// leaves cooldowns out until it has some. Entry shape, under the class name as Warcraft Logs writes it (no spaces):
//   { name, cd, specs?, talent?, kind?, prefix? }
// cd is in seconds and deliberately errs long: a value that's too long only makes the "possible uses" count
// lenient, and analysis shortens it to what the player actually achieved if they cast it more often.
// specs: limits the cooldown to those specs (omit for every spec of the class).
// talent: only judged if the player cast it at least once, since we can't see talents.
// kind: 'defensive' for survival cooldowns. prefix: match any ability whose name starts with name.

export const COOLDOWNS = {};

export const HEALER_SPECS = new Set(['Holy', 'Discipline', 'Restoration']);
export const TANK_SPECS = new Set(['Protection', 'Guardian']);

export function roleOf(className, spec) {
  if (TANK_SPECS.has(spec)) return 'tank';
  // Holy and Restoration are healer specs on every class that has them.
  if (HEALER_SPECS.has(spec)) return 'healer';
  return 'dps';
}

export const tracksCooldowns = () => Object.values(COOLDOWNS).some((list) => list.length);

export function cooldownsFor(className, spec) {
  const list = COOLDOWNS[String(className || '').replace(/\s+/g, '')] || [];
  return list.filter((c) => !c.specs || c.specs.includes(spec));
}

export function matchesCooldown(cd, abilityName) {
  return cd.prefix ? abilityName.startsWith(cd.name) : abilityName === cd.name;
}
