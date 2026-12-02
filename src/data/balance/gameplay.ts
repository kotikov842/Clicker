import type { GameState } from '@/types/game';

export const BALANCE = {
  clickBasePower: 1,
  comboWindowMs: 700,
  comboMax: 25,
  comboStepPerClick: 1,
  comboDecay: 1,

  taxMin: 0,
  taxMax: 50,
  taxMoneyMultBase: 0.5,
  supportTaxPenalty: 0.8,

  supportDriftPerSec: 0.6,
  stabilityDriftPerSec: 0.5,
  stabilityFromSupport: 0.8,

  warUpkeepPerEnemyStrength: 0.15,
  enemyRegenPerSec: 0.004,
  enemyCounterattackChance: 0.02,
  enemyCounterattackPower: 0.12,

  captureWinMin: 20,
  captureWinMax: 35,
  captureLossPenalty: 10,
  enemyStrengthLossOnDefeat: 0.12,
  peaceThreshold: 0.35,
  peaceBaseCostPerStrength: 2,

  eventBaseChancePerSec: 0.012,
  eventCooldownMin: 25,

  electionIntervalSec: 180,
  electionPassSupport: 45,
  electionFailInfluenceLoss: 0.35,
  electionFailStabilityLoss: 10,

  crisisInfluenceLoss: 0.5,
  crisisMoneyLoss: 0.4,
  crisisStabilityReset: 30,

  offlineCapSeconds: 3600 * 4,
  offlineEfficiency: 0.5,

  tradeDealBonusPerCountry: 0.08,
  allyAttitudeMin: 65,
  allyArmyBonus: 0.15,
  threatTributeChance: 0.45,
  threatAttitudeHit: 12,
  giftCostMoney: 120,
  giftAttitudeGain: 8,
  tradeDealCostInfluence: 60,
  tradeDealAttitudeMin: 30,
  allianceCostInfluence: 150,
  threatenCostInfluence: 40,
  attackStabilityCost: 2,
  logicTickCapSeconds: 5,
} as const;

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'rpdcg-save-v1';

export function createInitialState(): GameState {
  return {
    version: SAVE_VERSION,
    startedAt: Date.now(),
    lastTick: Date.now(),
    tickCount: 0,
    totalClicks: 0,
    clickPowerLevel: 0,
    combo: 0,
    lastClickAt: 0,
    resources: {
      money: 100,
      influence: 20,
      materiel: 0,
      stability: 60,
      support: 55,
    },
    taxRate: 15,
    buildings: {},
    clickUpgrades: {},
    policies: [],
    units: {},
    countries: {},
    log: [],
    pendingEventId: null,
    eventCooldown: 20,
    electionTimer: BALANCE.electionIntervalSec,
    crisisCount: 0,
    battlesWon: 0,
    battlesLost: 0,
  };
}
