// Test tables for tests/analysis.html. NOT game data: most entries are the old Mists of Pandaria lists, kept so the
// rules behind each list (raid buffs, mechanics, cooldowns, spec uptimes, potions, enchants) stay tested while the
// site's WoW: Forever lists are still empty. loadTestTables() fills the site's live (empty) lists in place, so call it
// only after the "empty lists" tests have run.
import { POTIONS } from '../js/game.js';
import { RAID_BUFFS, RAID_DEBUFFS } from '../js/buffs.js';
import { COOLDOWNS } from '../js/cooldowns.js';
import { RAID_COOLDOWNS } from '../js/compare.js';
import { SPEC_MODULES } from '../js/specs/index.js';
import { BOSS_MECHANICS } from '../js/mechanics.js';
import { ENCHANT_SLOTS } from '../js/prep.js';

const buff = (names, target, tip, extra = {}) => ({ kind: 'buff', names: [].concat(names), target, tip, ...extra });
const debuff = (names, target, tip, extra = {}) => ({ kind: 'debuff', names: [].concat(names), target, tip, ...extra });
const FRONTAL = 'A frontal cone: only the tank should be in front of the boss.';
const POOL = 'Move out of it straight away; it keeps ticking while you stand in it.';

const TEST_RAID_BUFFS = [
  { key: 'stats', label: '5% stats', names: ['Mark of the Wild', 'Blessing of Kings', 'Legacy of the Emperor', 'Embrace of the Shale Spider'], ids: [1126, 117666], from: ['Druid', 'Paladin', 'Monk'], pet: true },
  { key: 'stamina', label: '10% stamina', names: ['Power Word: Fortitude', 'Commanding Shout', 'Blood Pact', 'Qiraji Fortitude'], ids: [21562], from: ['Priest', 'Warrior', 'Warlock'], pet: true },
  { key: 'ap', label: '10% attack power', names: ['Horn of Winter', 'Trueshot Aura', 'Battle Shout'], ids: [57330, 19506, 6673], from: ['DeathKnight', 'Hunter', 'Warrior'] },
  { key: 'sp', label: '10% spell power', names: ['Arcane Brilliance', 'Arcane Intellect', 'Dalaran Brilliance', 'Dalaran Intellect', 'Dark Intent', 'Burning Wrath', 'Still Water'], ids: [1459, 77747], from: ['Mage', 'Warlock', 'Shaman'], pet: true },
  { key: 'haste', label: '10% melee & ranged haste', names: ['Unholy Aura', "Swiftblade's Cunning", 'Unleashed Rage', 'Cackling Howl', "Serpent's Swiftness"], ids: [55610, 113742, 128432], from: ['DeathKnight-Frost', 'DeathKnight-Unholy', 'Rogue', 'Shaman-Enhancement'], pet: true },
  { key: 'spellHaste', label: '5% spell haste', names: ['Moonkin Aura', 'Shadowform', 'Elemental Oath', 'Mind Quickening'], ids: [51470, 49868], from: ['Druid-Balance', 'Priest-Shadow', 'Shaman-Elemental'], pet: true },
  { key: 'crit', label: '5% critical strike', names: ['Leader of the Pack', 'Arcane Brilliance', 'Arcane Intellect', 'Dalaran Brilliance', 'Dalaran Intellect', 'Legacy of the White Tiger', 'Bellowing Roar', 'Furious Howl', 'Terrifying Roar', 'Fearless Roar', 'Still Water'], ids: [1459, 116781], from: ['Druid-Feral', 'Druid-Guardian', 'Mage', 'Monk-Windwalker'], pet: true },
  { key: 'mastery', label: 'Mastery', names: ['Blessing of Might', 'Grace of Air', 'Roar of Courage', 'Spirit Beast Blessing'], ids: [19740, 116956], from: ['Paladin', 'Shaman'], pet: true },
];

const TEST_RAID_DEBUFFS = [
  { key: 'armor', label: 'Weakened Armor (−12% armor)', names: ['Weakened Armor', 'Mystic Touch'], ids: [113746], from: ['Warrior', 'Druid', 'Rogue'], target: 0.95, tip: 'Sunder Armor, Faerie Fire or Expose Armor: a tank or melee should keep 3 stacks up.' },
  { key: 'physical', label: 'Physical Vulnerability (+4% physical damage)', names: ['Physical Vulnerability'], ids: [81326], from: ['Warrior', 'DeathKnight', 'Paladin-Retribution'], target: 0.9, tip: 'Colossus Smash, Brittle Bones or Judgments of the Bold.' },
  { key: 'magic', label: 'Magic vulnerability (+5% spell damage)', names: ['Curse of the Elements', 'Chaos Brand', 'Master Poisoner', 'Fire Breath', 'Lightning Breath'], ids: [1490, 93068], from: ['Warlock', 'Rogue'], target: 0.9, tip: 'Curse of the Elements or Master Poisoner.' },
  { key: 'blows', label: 'Weakened Blows (−10% damage done)', names: ['Weakened Blows'], ids: [115798], from: ['Warrior', 'DeathKnight', 'Druid', 'Paladin', 'Monk-Brewmaster', 'Shaman'], target: 0.9, tip: 'Usually the tanks\' job: Thunder Clap, Scarlet Fever, Thrash, Keg Smash or Hammer of the Righteous.' },
];

export function loadTestTables() {
  POTIONS.push({ name: 'Potion of the Jade Serpent', dps: true });
  RAID_BUFFS.push(...TEST_RAID_BUFFS);
  RAID_DEBUFFS.push(...TEST_RAID_DEBUFFS);
  Object.assign(COOLDOWNS, {
    Mage: [
      { name: 'Icy Veins', cd: 180, specs: ['Frost'] },
      { name: 'Mirror Image', cd: 180 },
    ],
  });
  RAID_COOLDOWNS.push('Rallying Cry', 'Tranquility', 'Divine Hymn');
  Object.assign(SPEC_MODULES, {
    'Mage-Frost': [
      debuff(['Living Bomb'], 0.85, 'Keep it ticking on the boss.', { talent: true }),
      debuff(['Nether Tempest'], 0.85, 'Keep it ticking on the boss.', { talent: true }),
      buff(['Invocation'], 0.85, 'Re-Evocate as soon as it drops.', { talent: true }),
      buff(['Rune of Power'], 0.85, 'Stand in your rune; place a new one when you have to move.', { talent: true }),
    ],
    'Rogue-Combat': [
      buff('Slice and Dice', 0.95, 'Refresh Slice and Dice before it drops.'),
      debuff('Revealing Strike', 0.9, 'Keep Revealing Strike up so your finishers hit harder.'),
    ],
    'Warlock-Demonology': [debuff(['Corruption', 'Doom'], 0.9, 'Keep Corruption up out of Metamorphosis and Doom up in it.', { label: 'Corruption / Doom' })],
  });
  Object.assign(BOSS_MECHANICS, {
    'Thok the Bloodthirsty': {
      avoid: [
        { name: 'Fearsome Roar', tip: FRONTAL, tanksOk: true },
        { name: 'Acid Breath', tip: FRONTAL, tanksOk: true },
        { name: 'Freezing Breath', tip: FRONTAL, tanksOk: true },
        { name: 'Scorching Breath', tip: FRONTAL, tanksOk: true },
      ],
    },
    'Garrosh Hellscream': {
      avoid: [
        { name: 'Desecrated', tip: POOL },
        { name: 'Iron Star Impact', tip: 'Get out of the Iron Star\'s path.' },
      ],
      interrupt: [{ name: 'Chain Heal', tip: 'Farseer Wolf Riders\' heals must be interrupted.' }, { name: 'Chain Lightning' }],
    },
  });
  ENCHANT_SLOTS.push(2, 4, 6, 7, 8, 9, 14, 15, 16);
}
