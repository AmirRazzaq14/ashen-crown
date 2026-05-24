
export enum PlayerClass {
  KNIGHT = 'Knight',
  MAGE = 'Mage',
  ASSASSIN = 'Assassin',
  HEALER = 'Healer'
}

export enum GamePhase {
  SELECTION = 'selection',
  EXPLORATION = 'exploration',
  COMBAT = 'combat',
  GAME_OVER = 'gameOver'
}

export enum BiomeType {
  DARK_FOREST = 'Dark Forest',
  ECHOING_CAVES = 'Echoing Caves',
  CURSED_CASTLE = 'The Cursed Castle'
}

export enum Rarity {
  COMMON = 'Common',
  LEGENDARY = 'Legendary'
}

export interface InventoryItem {
  id: string;
  name: string;
  art: string;
  icon?: string;
  rarity: Rarity;
  description: string;
  bonusHp?: number;
  bonusDamage?: number;
  effect?: 'double_roll';
}

export interface FloatingNumber {
  id: string;
  value: string;
  x: number;
  y: number;
  isCrit: boolean;
  type: 'player' | 'enemy';
}

export interface Player {
  id: number;
  name: string;
  class: PlayerClass | null;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  damage: number;
  defense: number;
  position: number;
  inventory: InventoryItem[];
  color: string;
  movementPoints: number;
  lastRoll: number | null;
  isRolling: boolean;
  level: number;
  threat: number;
}

export type CellType = 'empty' | 'wall' | 'combat' | 'npc' | 'loot' | 'boss';

export interface GridCell {
  index: number;
  type: CellType;
  revealed: boolean;
  isVisible: boolean;
  terrainVariant: number;
}

export interface NPCData {
  id: string;
  name: string;
  art: string;
  portraitUrl?: string;
  greeting: string;
  betrayalLine?: string;
  giftLine?: string;
  isTraitor: boolean;
  gift?: {
    hp?: number;
    revealCount?: number;
  };
}

export interface Enemy {
  name: string;
  hp: number;
  maxHp: number;
  damage: number;
  defense: number;
  description: string;
  isBoss: boolean;
  art: string;
  portraitUrl?: string;
}

export interface GameState {
  players: Player[];
  phase: GamePhase;
  victory: boolean;
  currentTurn: number;
  combatActivePlayerIdx: number;
  map: GridCell[];
  biome: BiomeType;
  activeNPC: NPCData | null;
  activeEnemy: Enemy | null;
  combatLog: string[];
  damageNumbers: FloatingNumber[];
}
