
import { GRID_SIZE, TOTAL_CELLS } from '../constants';
import { GridCell } from '../types';

export const generateLevel = (): GridCell[] => {
  const map: GridCell[] = Array.from({ length: TOTAL_CELLS }, (_, i) => ({
    index: i,
    type: 'empty',
    revealed: false,
    isVisible: false,
    terrainVariant: Math.floor(Math.random() * 4),
  }));

  const spawnPoints = [0, 9, 90, 99];
  
  // Reveal spawns immediately
  spawnPoints.forEach(idx => {
    map[idx].revealed = true;
    map[idx].isVisible = true;
  });

  map.forEach((cell, i) => {
    if (spawnPoints.includes(i)) return;

    const rand = Math.random();
    // Improved weights for more interaction
    if (rand < 0.12) cell.type = 'wall' as any;
    else if (rand < 0.38) cell.type = 'combat'; // 26% combat
    else if (rand < 0.50) cell.type = 'npc';    // 12% NPC
    else if (rand < 0.60) cell.type = 'loot';   // 10% Loot
    else cell.type = 'empty';
  });

  // Boss Placement
  let bossPlaced = false;
  let attempts = 0;
  while (!bossPlaced && attempts < 100) {
    const idx = Math.floor(Math.random() * TOTAL_CELLS);
    const row = Math.floor(idx / GRID_SIZE);
    const col = idx % GRID_SIZE;

    const isFarEnough = spawnPoints.every(sIdx => {
      const sRow = Math.floor(sIdx / GRID_SIZE);
      const sCol = sIdx % GRID_SIZE;
      return Math.abs(row - sRow) + Math.abs(col - sCol) >= 6;
    });

    if (isFarEnough && !spawnPoints.includes(idx)) {
      map[idx].type = 'boss';
      bossPlaced = true;
    }
    attempts++;
  }

  return map;
};
