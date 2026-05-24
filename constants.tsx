
import { PlayerClass, BiomeType, Rarity, InventoryItem, NPCData } from './types';

export const GRID_SIZE = 10;
export const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

export const CLASS_DATA = {
  [PlayerClass.KNIGHT]: {
    description: 'A terrifying colossus in obsidian plate, with burning red eyes and a massive greatsword stained in old blood.',
    color: '#ef4444',
    glow: 'glow-knight',
    portraitUrl : '/knight.png',
    icon : '/knight.png',
    baseHp: 150,
    baseMana: 50,
    baseDamage: 12,
    baseDefense: 14,
    damageDie: 10,
    skill: 'Taunt',
    skillDesc: 'Forces the enemy to focus on you and boosts defense.',
    skillCost: 20,
  },
  [PlayerClass.MAGE]: {
    description: 'An ancient void-weaver with eyes like frozen stars, channeling catastrophic starlight through a radiant arcane staff.',
    color: '#06b6d4',
    glow: 'glow-mage',
    portraitUrl : '/mage.png',
    icon : '/mage.png',
    baseHp: 90,
    baseMana: 100,
    baseDamage: 18,
    baseDefense: 10,
    damageDie: 8,
    skill: 'Fireball',
    skillDesc: 'Deals massive arcane damage to the enemy.',
    skillCost: 40,
  },
  [PlayerClass.ASSASSIN]: {
    description: 'A hooded wraith emerging from the moonlit mist, wielding twin daggers of living flame and deathly bone.',
    color: '#a855f7',
    glow: 'glow-assassin',
    portraitUrl : '/assassin.png',
    icon : '/assassin.png',
    baseHp: 100,
    baseMana: 60,
    baseDamage: 15,
    baseDefense: 12,
    damageDie: 12,
    skill: 'Shadowstep',
    skillDesc: 'Guarantees a critical hit for massive damage.',
    skillCost: 30,
  },
  [PlayerClass.HEALER]: {
    description: 'A celestial herald of the golden dawn, clad in sacred wings and divine plate, purging darkness with pure holy radiance.',
    color: '#f59e0b',
    glow: 'glow-healer',
    portraitUrl : '/healer.png',
    icon : '/healer.png',
    baseHp: 110,
    baseMana: 80,
    baseDamage: 10,
    baseDefense: 11,
    damageDie: 6,
    skill: 'Sanctuary',
    skillDesc: 'Restores HP to all party members.',
    skillCost: 35,
  }
};

export const LOOT_TABLE: InventoryItem[] = [
  { id: 'hp_pot', name: 'Healing Draught', art: 'potion', rarity: Rarity.COMMON, description: 'Mends minor wounds.', bonusHp: 25 },
  { id: 'stone', name: 'Sharpening Stone', art: 'whetstone', rarity: Rarity.COMMON, description: 'A keener edge.', bonusDamage: 5 },
  { id: 'eclipse', name: 'Eclipse Blade', art: 'eclipse', rarity: Rarity.LEGENDARY, description: 'Strikes twice in the dark.', bonusDamage: 15, effect: 'double_roll' },
  { id: 'ring', name: 'Cursed Ring', art: 'ring', rarity: Rarity.LEGENDARY, description: 'Power at a price.', bonusDamage: 25, bonusHp: -10 }
];

export const NPC_POOL: NPCData[] = [
  {
    id: 'seer',
    name: "Blind Seer",
    art: 'seer',
    greeting: "I see a path of blood and bone... but the mist parts for you, traveler.",
    giftLine: "The spirits favor you. Let my sight reveal what the dark conceals.",
    betrayalLine: "The spirits want your blood, and I am their vessel!",
    isTraitor: false,
    gift: { hp: 15, revealCount: 14 }
  },
  {
    id: 'merchant',
    name: "Cursed Merchant",
    art: 'merchant',
    greeting: "Gold is useless in the grave. Why not trade it for something... sharper?",
    giftLine: "A fair trade. May this edge guide your strikes.",
    betrayalLine: "Actually, your equipment is worth more if I take it from your corpse!",
    isTraitor: false,
    gift: { hp: 5, damage: 4 }
  },
  {
    id: 'wanderer',
    name: "Lantern Wanderer",
    art: 'wanderer',
    greeting: "Few souls still wander these halls. Rest a moment by my lantern's glow.",
    giftLine: "Take this warmth with you into the dark. You will need it.",
    betrayalLine: "The lantern hungers, and your light will feed it!",
    isTraitor: false,
    gift: { hp: 30 }
  }
];

/** A single enemy archetype. `art` keys into the SVG bestiary in CreatureArt. */
export interface EnemyTemplate {
  name: string;
  art: string;
  baseHp: number;
  damage: number;
  defense: number;
  description: string;
}

export const BESTIARY: Record<BiomeType, { common: EnemyTemplate[]; boss: EnemyTemplate }> = {
  [BiomeType.DARK_FOREST]: {
    common: [
      { name: 'Bog Wraith', art: 'wraith', baseHp: 70, damage: 12, defense: 11, description: 'A drowned spirit that drifts between the rotting trees.' },
      { name: 'Famished Ghoul', art: 'ghoul', baseHp: 85, damage: 14, defense: 10, description: 'Skin stretched over hunger, it gnaws on the buried dead.' },
      { name: 'Antlered Stalker', art: 'beast', baseHp: 95, damage: 16, defense: 12, description: 'A horned predator that has tasted the blood of pilgrims.' },
      { name: 'Grove Cultist', art: 'cultist', baseHp: 75, damage: 13, defense: 11, description: 'A zealot who feeds the forest with stolen souls.' },
    ],
    boss: { name: 'Gorehoof, the Hollow Stag', art: 'behemoth', baseHp: 480, damage: 30, defense: 16, description: 'The forest\'s rotted god, antlers dripping with embered sap.' },
  },
  [BiomeType.ECHOING_CAVES]: {
    common: [
      { name: 'Crawling Shade', art: 'shade', baseHp: 90, damage: 15, defense: 12, description: 'A formless dark that pours from the cracks in the stone.' },
      { name: 'Drowned Revenant', art: 'revenant', baseHp: 110, damage: 17, defense: 14, description: 'An armoured corpse still clutching its shattered blade.' },
      { name: 'Echo Wraith', art: 'wraith', baseHp: 85, damage: 16, defense: 12, description: 'It screams with a thousand voices lost in the deep.' },
      { name: 'Pallid Ghoul', art: 'ghoul', baseHp: 100, damage: 15, defense: 11, description: 'Blind and pale, it hunts by the sound of beating hearts.' },
    ],
    boss: { name: 'Vael, the Drowned Lich', art: 'lich', baseHp: 620, damage: 36, defense: 18, description: 'A sorcerer-king who traded his flesh for cold blue fire.' },
  },
  [BiomeType.CURSED_CASTLE]: {
    common: [
      { name: 'Pale Courtier', art: 'vampire', baseHp: 120, damage: 19, defense: 14, description: 'An eternal noble who drinks the warmth from the living.' },
      { name: 'Royal Revenant', art: 'revenant', baseHp: 135, damage: 20, defense: 16, description: 'A knight sworn to a throne that fell to ruin centuries ago.' },
      { name: 'Mad Acolyte', art: 'cultist', baseHp: 110, damage: 21, defense: 13, description: 'Driven insane by the whispers behind the throne.' },
      { name: 'Throne Shade', art: 'shade', baseHp: 115, damage: 22, defense: 13, description: 'The lingering grief of every soul the crown devoured.' },
    ],
    boss: { name: 'The Ashen King', art: 'hellknight', baseHp: 820, damage: 44, defense: 20, description: 'He who wore the Ashen Crown, now wreathed in undying flame.' },
  },
};

/** Order of descent through the biomes; reaching the end of the last one wins the run. */
export const BIOME_ORDER: BiomeType[] = [
  BiomeType.DARK_FOREST,
  BiomeType.ECHOING_CAVES,
  BiomeType.CURSED_CASTLE,
];

export const BIOME_DATA = {
  [BiomeType.DARK_FOREST]: {
    backdrop: 'forest',
    accent: '#10b981',
    description: 'Ancient gnarled trees whisper secrets of the dead.'
  },
  [BiomeType.ECHOING_CAVES]: {
    backdrop: 'caves',
    accent: '#38bdf8',
    description: 'Dripping water masks the footsteps of things that should not be.'
  },
  [BiomeType.CURSED_CASTLE]: {
    backdrop: 'castle',
    accent: '#f43f5e',
    description: 'The halls of the mad king still resonate with his final scream.'
  }
};
