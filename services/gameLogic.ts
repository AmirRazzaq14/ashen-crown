
import { GRID_SIZE, TOTAL_CELLS, BESTIARY } from '../constants';
import { BiomeType, Enemy } from '../types';

/**
 * Picks a themed enemy for the current biome from the local bestiary and adds a
 * little stat variance plus scaling for how deep the party has descended.
 * Fully offline — no API call — so combat always works and stays on-theme.
 */
export const rollEnemy = (biome: BiomeType, isBoss: boolean, depth: number = 0): Enemy => {
  const table = BESTIARY[biome] ?? BESTIARY[BiomeType.DARK_FOREST];
  const t = isBoss
    ? table.boss
    : table.common[Math.floor(Math.random() * table.common.length)];

  const scale = 1 + depth * 0.12;
  const variance = (base: number, spread: number) =>
    Math.round((base + Math.floor(Math.random() * spread)) * scale);

  const hp = variance(t.baseHp, isBoss ? 60 : 20);
  return {
    name: t.name,
    art: t.art,
    hp,
    maxHp: hp,
    damage: variance(t.damage, isBoss ? 6 : 4),
    defense: t.defense,
    description: t.description,
    isBoss,
  };
};

export const getValidMoves = (pos: number): number[] => {
  const moves: number[] = [];
  const row = Math.floor(pos / GRID_SIZE);
  const col = pos % GRID_SIZE;

  if (row > 0) moves.push(pos - GRID_SIZE); // Up
  if (row < GRID_SIZE - 1) moves.push(pos + GRID_SIZE); // Down
  if (col > 0) moves.push(pos - 1); // Left
  if (col < GRID_SIZE - 1) moves.push(pos + 1); // Right

  return moves;
};

export const isAdjacent = (pos1: number, pos2: number): boolean => {
  const row1 = Math.floor(pos1 / GRID_SIZE);
  const col1 = pos1 % GRID_SIZE;
  const row2 = Math.floor(pos2 / GRID_SIZE);
  const col2 = pos2 % GRID_SIZE;
  
  return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
};
