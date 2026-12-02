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
  const rates = computeRates(state);
  const rollPlayer = Math.max(1, rates.armyPower) * rollBattle();
  const rollEnemy = Math.max(1, enemyStrength) * rollBattle();

  const win = rollPlayer >= rollEnemy;
  const unitsLost: string[] = [];

  if (win) {
    const supplyBonus = Math.min(
      BALANCE.captureSupplyBonusMax,
      rates.armySupply / 400,
    );
    const captureGain = (BALANCE.captureWinMin
      + Math.random() * (BALANCE.captureWinMax - BALANCE.captureWinMin))
      * (1 + supplyBonus);
    return { win, rollPlayer, rollEnemy, unitsLost, captureGain };
  }

  const owned = Object.entries(state.units).filter(([, u]) => (u?.count ?? 0) > 0);
  let losses = Math.min(owned.length, 1 + Math.floor(Math.random() * 3));
  const defenseSave = Math.min(
    BALANCE.defenseLossReduction,
    rates.armyDefense / Math.max(1, enemyStrength),
  );
  losses = Math.max(1, Math.round(losses * (1 - defenseSave)));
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

export function counterattackChance(state: GameState, enemyStrength: number): number {
  const rates = computeRates(state);
  const radarGuard = 1 - BALANCE.radarCounterReduction * Math.min(1, rates.armyDefense / Math.max(1, enemyStrength));
  return BALANCE.enemyCounterattackChance * Math.max(0.2, radarGuard);
}

export function peaceCost(enemyStrength: number, baseStrength: number): number {
  const weakness = 1 - Math.min(1, enemyStrength / Math.max(1, baseStrength));
  const strengthFactor = enemyStrength * BALANCE.peaceBaseCostPerStrength;
  return Math.round(strengthFactor * (1.4 - weakness));
}

export function canForcePeace(enemyStrength: number, baseStrength: number): boolean {
  return enemyStrength <= baseStrength * BALANCE.peaceThreshold;
}
