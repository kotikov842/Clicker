import { BALANCE } from '@/data/balance/gameplay';
import type { GameState } from '@/types/game';
import { computeRates } from './economy';

export interface BattleResult {
  win: boolean;
  rollPlayer: number;
  rollEnemy: number;
  unitsLost: string[];
  captureGain: number;
}

export function rollBattle(): number {
  return 0.8 + Math.random() * 0.4;
}

export function resolveBattle(state: GameState, enemyStrength: number): BattleResult {
  const { armyPower } = computeRates(state);
  const rollPlayer = Math.max(1, armyPower) * rollBattle();
  const rollEnemy = Math.max(1, enemyStrength) * rollBattle();

  const win = rollPlayer >= rollEnemy;
  const unitsLost: string[] = [];

  if (win) {
    const captureGain = BALANCE.captureWinMin
      + Math.random() * (BALANCE.captureWinMax - BALANCE.captureWinMin);
    return {
      win,
      rollPlayer,
      rollEnemy,
      unitsLost,
      captureGain,
    };
  }

  const owned = Object.entries(state.units).filter(([, n]) => (n ?? 0) > 0);
  const losses = Math.min(owned.length, 1 + Math.floor(Math.random() * 3));
  for (let i = 0; i < losses; i++) {
    const pick = owned[Math.floor(Math.random() * owned.length)];
    if (pick) unitsLost.push(pick[0]);
  }
  const captureLoss = -(BALANCE.captureLossPenalty + Math.random() * 5);

  return {
    win,
    rollPlayer,
    rollEnemy,
    unitsLost: [...new Set(unitsLost)],
    captureGain: captureLoss,
  };
}

export function peaceCost(enemyStrength: number, baseStrength: number): number {
  const weakness = 1 - Math.min(1, enemyStrength / Math.max(1, baseStrength));
  const strengthFactor = enemyStrength * BALANCE.peaceBaseCostPerStrength;
  return Math.round(strengthFactor * (1.4 - weakness));
}

export function canForcePeace(enemyStrength: number, baseStrength: number): boolean {
  return enemyStrength <= baseStrength * BALANCE.peaceThreshold;
}
