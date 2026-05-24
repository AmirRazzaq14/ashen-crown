
import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { GameState, GamePhase, Player, PlayerClass, GridCell, BiomeType, NPCData, Enemy, FloatingNumber } from '../types';
import { CLASS_DATA, GRID_SIZE, LOOT_TABLE, NPC_POOL, BIOME_ORDER } from '../constants';
import { generateLevel } from '../services/mapGenerator';
import { rollEnemy } from '../services/gameLogic';

interface GameContextType extends GameState {
  selectClass: (playerIdx: number, pClass: PlayerClass) => void;
  rollDice: () => void;
  movePlayer: (targetIndex: number) => void;
  endTurn: () => void;
  closeNPC: () => void;
  npcBetrayal: () => Promise<void>;
  npcGift: () => void;
  startGame: () => void;
  performCombatAction: (actionType: 'attack' | 'skill') => Promise<void>;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const rng = (sides: number) => Math.floor(Math.random() * sides) + 1;
const firstAliveIdx = (ps: Player[]) => {
  const i = ps.findIndex(p => p.hp > 0);
  return i === -1 ? 0 : i;
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.SELECTION);
  const [victory, setVictory] = useState<boolean>(false);
  const [currentTurn, setCurrentTurn] = useState<number>(0);
  const [combatActivePlayerIdx, setCombatActivePlayerIdx] = useState<number>(0);
  const [biome, setBiome] = useState<BiomeType>(BiomeType.DARK_FOREST);
  const [activeNPC, setActiveNPC] = useState<NPCData | null>(null);
  const [activeEnemy, setActiveEnemy] = useState<Enemy | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>([]);
  const [damageNumbers, setDamageNumbers] = useState<FloatingNumber[]>([]);

  // Tile the active explorer triggered combat on, so we can clear it on victory.
  const combatCellRef = useRef<number | null>(null);

  const [players, setPlayers] = useState<Player[]>(
    Array.from({ length: 4 }, (_, i) => ({
      id: i,
      name: `Player ${i + 1}`,
      class: null,
      hp: 100, maxHp: 100,
      mana: 50, maxMana: 50,
      damage: 10, defense: 10,
      position: i === 0 ? 0 : i === 1 ? 9 : i === 2 ? 90 : 99,
      inventory: [],
      color: '#ffffff',
      movementPoints: 0, lastRoll: null,
      isRolling: false,
      level: 1, threat: 0
    }))
  );

  const [map, setMap] = useState<GridCell[]>([]);

  useEffect(() => {
    if (map.length === 0) setMap(generateLevel());
  }, [map.length]);

  // Defeat: the whole party has fallen. (Victory is triggered explicitly on the final boss.)
  useEffect(() => {
    if (phase === GamePhase.SELECTION || phase === GamePhase.GAME_OVER) return;
    if (players.length > 0 && players.every(p => p.hp <= 0)) {
      setVictory(false);
      setPhase(GamePhase.GAME_OVER);
    }
  }, [players, phase]);

  const addLog = (msg: string) => setCombatLog(prev => [msg, ...prev].slice(0, 15));

  const spawnDamageNumber = (value: string, isCrit: boolean, type: 'player' | 'enemy') => {
    const id = Math.random().toString(36);
    const num: FloatingNumber = {
      id, value, isCrit, type,
      x: (type === 'player' ? 25 : 72) + (Math.random() * 14 - 7),
      y: 44 + (Math.random() * 16 - 8)
    };
    setDamageNumbers(prev => [...prev, num]);
    setTimeout(() => {
      setDamageNumbers(prev => prev.filter(n => n.id !== id));
    }, 1500);
  };

  const updateVisibility = (newPlayers: Player[], currentMap: GridCell[]) => {
    const updatedMap = [...currentMap];
    updatedMap.forEach(c => c.isVisible = false);

    newPlayers.forEach(p => {
      if (p.hp <= 0) return;
      const pRow = Math.floor(p.position / GRID_SIZE);
      const pCol = p.position % GRID_SIZE;
      updatedMap.forEach((cell, idx) => {
        const cRow = Math.floor(idx / GRID_SIZE);
        const cCol = idx % GRID_SIZE;
        const dist = Math.abs(pRow - cRow) + Math.abs(pCol - cCol);
        if (dist <= 2) {
          cell.isVisible = true;
          cell.revealed = true;
        }
      });
    });
    return updatedMap;
  };

  /* ------------------------------- combat -------------------------------- */

  const handleEnemyDefeated = (enemy: Enemy) => {
    addLog(`${enemy.name} is vanquished!${enemy.isBoss ? ' The way deepens...' : ''}`);
    setPlayers(prev => prev.map(pl => pl.hp > 0 ? {
      ...pl,
      level: pl.level + 1,
      maxHp: pl.maxHp + 10,
      hp: Math.min(pl.maxHp + 10, pl.hp + 25),
      mana: Math.min(pl.maxMana, pl.mana + 20),
      threat: 0,
    } : pl));
    setActiveEnemy(null);

    setTimeout(() => {
      if (enemy.isBoss) {
        const idx = BIOME_ORDER.indexOf(biome);
        if (idx >= BIOME_ORDER.length - 1) {
          setVictory(true);
          setPhase(GamePhase.GAME_OVER);
          return;
        }
        const nextBiome = BIOME_ORDER[idx + 1];
        setBiome(nextBiome);
        const fresh = generateLevel();
        setMap(updateVisibility(players, fresh));
        addLog(`The party descends into ${nextBiome}...`);
      } else if (combatCellRef.current !== null) {
        const cell = combatCellRef.current;
        setMap(m => { const nm = [...m]; if (nm[cell]) nm[cell] = { ...nm[cell], type: 'empty' }; return nm; });
      }
      combatCellRef.current = null;
      setPhase(GamePhase.EXPLORATION);
    }, 1200);
  };

  const enemyStrike = (enemy: Enemy, snapshot: Player[]) => {
    const living = snapshot.filter(p => p.hp > 0);
    if (living.length === 0) return;
    // The enemy lunges at whoever holds the most threat (Knight's Taunt), else the frontmost soul.
    const target = living.reduce((a, b) => (b.threat > a.threat ? b : a), living[0]);
    const raw = Math.floor(Math.random() * enemy.damage) + Math.ceil(enemy.damage / 2);
    const dmg = Math.max(1, raw - Math.floor(target.defense / 2));
    setPlayers(prev => prev.map(p => p.id === target.id ? { ...p, hp: Math.max(0, p.hp - dmg) } : p));
    spawnDamageNumber(dmg.toString(), false, 'player');
    addLog(`${enemy.name} strikes ${target.name} for ${dmg}!`);
  };

  const advanceCombat = (snapshot: Player[], enemyAfter: Enemy) => {
    const order = snapshot.map((p, i) => ({ p, i })).filter(x => x.p.hp > 0).map(x => x.i);
    if (order.length === 0) return; // defeat handled by effect
    const pos = order.indexOf(combatActivePlayerIdx);
    const lastInRound = pos === -1 || pos === order.length - 1;
    if (lastInRound) {
      enemyStrike(enemyAfter, snapshot);
      // small focus regen each round
      setPlayers(prev => prev.map(p => p.hp > 0 ? { ...p, mana: Math.min(p.maxMana, p.mana + 5) } : p));
      setCombatActivePlayerIdx(order[0]);
    } else {
      setCombatActivePlayerIdx(order[pos + 1]);
    }
  };

  const performCombatAction = async (actionType: 'attack' | 'skill') => {
    if (!activeEnemy) return;
    const snapshot = players;
    const p = snapshot[combatActivePlayerIdx];
    if (!p || p.hp <= 0 || !p.class) return;
    const classData = CLASS_DATA[p.class];

    let isHit = false;
    let isCrit = false;
    let damage = 0;
    const roll = rng(20);

    if (actionType === 'skill') {
      if (p.mana < classData.skillCost) {
        addLog('Not enough focus!');
        return;
      }
      setPlayers(prev => prev.map((pl, i) => i === combatActivePlayerIdx ? { ...pl, mana: pl.mana - classData.skillCost } : pl));
      switch (p.class) {
        case PlayerClass.KNIGHT:
          setPlayers(prev => prev.map((pl, i) => i === combatActivePlayerIdx ? { ...pl, threat: pl.threat + 50, defense: pl.defense + 5 } : pl));
          addLog(`${p.name} roars a TAUNT!`);
          isHit = true; damage = 8;
          break;
        case PlayerClass.MAGE:
          isHit = true; damage = p.damage + rng(30) + 10;
          addLog(`${p.name} casts FIREBALL!`);
          break;
        case PlayerClass.ASSASSIN:
          isHit = true; isCrit = true; damage = (p.damage + 15) * 2;
          addLog(`${p.name} performs SHADOWSTEP!`);
          break;
        case PlayerClass.HEALER:
          isHit = true; damage = 0;
          setPlayers(prev => prev.map(pl => pl.hp > 0 ? { ...pl, hp: Math.min(pl.maxHp, pl.hp + 30) } : pl));
          addLog(`${p.name} invokes SANCTUARY!`);
          break;
      }
    } else {
      isCrit = roll === 20;
      isHit = isCrit || (roll + 5 + Math.floor(p.damage / 6)) >= activeEnemy.defense;
      if (isHit) {
        damage = p.damage + rng(classData.damageDie);
        // Eclipse Blade: strikes twice in the dark.
        if (p.inventory.some(it => it.effect === 'double_roll')) {
          damage += p.damage + rng(classData.damageDie);
        }
        if (isCrit) damage *= 2;
      }
    }

    let enemyAfter = activeEnemy;
    if (isHit && damage > 0) {
      const newHp = Math.max(0, activeEnemy.hp - damage);
      enemyAfter = { ...activeEnemy, hp: newHp };
      setActiveEnemy(enemyAfter);
      spawnDamageNumber(damage.toString(), isCrit, 'enemy');
      addLog(`${p.name} deals ${damage} damage.`);
      if (newHp <= 0) {
        handleEnemyDefeated(activeEnemy);
        return;
      }
    } else if (!isHit) {
      addLog(`${p.name} misses!`);
    }

    advanceCombat(snapshot, enemyAfter);
  };

  /* ----------------------------- exploration ----------------------------- */

  const startCombat = (enemy: Enemy) => {
    setActiveEnemy(enemy);
    setCombatActivePlayerIdx(firstAliveIdx(players));
    setPhase(GamePhase.COMBAT);
    addLog(`Battle with ${enemy.name}!`);
  };

  const movePlayer = useCallback((targetIndex: number) => {
    const targetCell = map[targetIndex];
    if (!targetCell) return;
    let updatedPlayers: Player[] = [];
    setPlayers(prev => {
      updatedPlayers = prev.map((pl, i) => i === currentTurn ? { ...pl, position: targetIndex, movementPoints: pl.movementPoints - (targetCell.revealed ? 1 : 2) } : pl);
      return updatedPlayers;
    });

    setMap(m => updateVisibility(updatedPlayers, m));

    if (targetCell.type === 'npc') {
      const baseNpc = NPC_POOL[Math.floor(Math.random() * NPC_POOL.length)];
      setActiveNPC({ ...baseNpc, isTraitor: Math.random() < 0.2 });
      setMap(m => { const nm = [...m]; nm[targetIndex] = { ...nm[targetIndex], type: 'empty' }; return nm; });
    } else if (targetCell.type === 'loot') {
      const item = LOOT_TABLE[Math.floor(Math.random() * LOOT_TABLE.length)];
      setPlayers(prev => prev.map((pl, i) => {
        if (i !== currentTurn) return pl;
        const newMaxHp = Math.max(1, pl.maxHp + (item.bonusHp || 0));
        return {
          ...pl,
          inventory: [...pl.inventory, item].slice(-4),
          damage: pl.damage + (item.bonusDamage || 0),
          maxHp: newMaxHp,
          hp: Math.max(1, Math.min(newMaxHp, pl.hp + (item.bonusHp || 0))),
        };
      }));
      addLog(`${players[currentTurn].name} claims the ${item.name}!`);
      setMap(m => { const nm = [...m]; nm[targetIndex] = { ...nm[targetIndex], type: 'empty' }; return nm; });
    } else if (targetCell.type === 'combat' || targetCell.type === 'boss') {
      combatCellRef.current = targetIndex;
      const depth = Math.max(0, BIOME_ORDER.indexOf(biome));
      startCombat(rollEnemy(biome, targetCell.type === 'boss', depth));
    }
  }, [currentTurn, map, players, biome]);

  const selectClass = useCallback((playerIdx: number, pClass: PlayerClass) => {
    setPlayers(prev => {
      const nps = [...prev];
      const stats = CLASS_DATA[pClass];
      nps[playerIdx] = { ...nps[playerIdx], class: pClass, hp: stats.baseHp, maxHp: stats.baseHp, mana: stats.baseMana, maxMana: stats.baseMana, damage: stats.baseDamage, defense: stats.baseDefense, color: stats.color };
      return nps;
    });
  }, []);

  const rollDice = useCallback(() => {
    setPlayers(prev => prev.map((p, i) => i === currentTurn ? { ...p, isRolling: true } : p));
    setTimeout(() => {
      setPlayers(prev => prev.map((p, i) => {
        if (i !== currentTurn) return p;
        const roll = rng(20);
        return { ...p, lastRoll: roll, isRolling: false, movementPoints: roll };
      }));
    }, 800);
  }, [currentTurn]);

  const endTurn = useCallback(() => {
    setPlayers(prev => prev.map((p, i) => {
      const manaUp = p.hp > 0 ? Math.min(p.maxMana, p.mana + 8) : p.mana;
      if (i === currentTurn) return { ...p, lastRoll: null, movementPoints: 0, mana: manaUp };
      return { ...p, mana: manaUp };
    }));
    setCurrentTurn(prev => {
      let n = (prev + 1) % 4;
      let guard = 0;
      while (players[n] && players[n].hp <= 0 && guard < 4) { n = (n + 1) % 4; guard++; }
      return n;
    });
  }, [currentTurn, players]);

  const startGame = useCallback(() => {
    setPhase(GamePhase.EXPLORATION);
    setMap(m => updateVisibility(players, m));
    addLog('Your party descends into the depths...');
  }, [players]);

  const resetGame = () => window.location.reload();
  const closeNPC = () => setActiveNPC(null);

  const npcGift = () => {
    const npc = activeNPC;
    setActiveNPC(null);
    if (!npc?.gift) { addLog('A hollow blessing fades into the mist.'); return; }
    const { hp, damage, revealCount } = npc.gift;
    if (hp) {
      setPlayers(prev => prev.map(p => p.hp > 0 ? { ...p, hp: Math.min(p.maxHp, p.hp + hp) } : p));
      addLog(`The party is mended for ${hp} vitality.`);
    }
    if (damage) {
      setPlayers(prev => prev.map(p => p.hp > 0 ? { ...p, damage: p.damage + damage } : p));
      addLog(`The party's might rises by ${damage}.`);
    }
    if (revealCount) {
      setMap(prev => {
        const nm = prev.map(c => ({ ...c }));
        const hidden = nm.filter(c => !c.revealed).map(c => c.index).sort(() => Math.random() - 0.5);
        hidden.slice(0, revealCount).forEach(idx => { nm[idx].revealed = true; });
        return nm;
      });
      addLog('Hidden paths are laid bare before you.');
    }
  };

  const npcBetrayal = async () => {
    const npc = activeNPC;
    setActiveNPC(null);
    const depth = Math.max(0, BIOME_ORDER.indexOf(biome));
    const ambush = rollEnemy(biome, false, depth + 2);
    if (npc) {
      ambush.name = `${npc.name} Unmasked`;
      ambush.description = npc.betrayalLine || ambush.description;
    }
    startCombat(ambush);
  };

  const value = useMemo(() => ({
    players, phase, victory, currentTurn, combatActivePlayerIdx, map, biome, activeNPC, activeEnemy, combatLog, damageNumbers,
    selectClass, rollDice, movePlayer, endTurn, closeNPC, startGame, performCombatAction, resetGame, npcGift, npcBetrayal
  }), [players, phase, victory, currentTurn, combatActivePlayerIdx, map, biome, activeNPC, activeEnemy, combatLog, damageNumbers]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
