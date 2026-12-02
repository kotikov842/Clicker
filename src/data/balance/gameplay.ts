import type { GameState } from '@/types/game';
import { COUNTRY_MAP } from '@/data/countries/countries';
import {
  DEFAULT_DIFFICULTY_ID,
  DEFAULT_SCENARIO_ID,
  DEFAULT_SPEED_ID,
  DIFFICULTY_MAP,
  SCENARIO_MAP,
  SPEED_MAP,
} from '@/data/balance/newGame';
import type { NewGameOptions } from '@/data/balance/newGame';

export const BALANCE = {
  clickBasePower: 1,
  clickInfluenceShare: 0.2,
  comboWindowMs: 700,
  comboMax: 25,
  comboStepPerClick: 1,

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
  captureSupplyBonusMax: 0.3,
  defenseLossReduction: 0.5,
  radarCounterReduction: 0.4,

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
  treatyIncomeShare: 0.4,
  allyAttitudeMin: 65,
  treatyAttitudeMin: 40,
  allyArmyBonus: 0.15,
  threatTributeChance: 0.45,
  threatAttitudeHit: 12,
  giftCostMoney: 120,
  giftAttitudeGain: 8,
  tradeDealCostInfluence: 60,
  tradeDealAttitudeMin: 30,
  allianceCostInfluence: 150,
  treatyCostInfluence: 90,
  threatenCostInfluence: 40,
  attackStabilityCost: 2,
  logicTickCapSeconds: 5,

  unitMaxLevel: 5,
  unitLevelMult: 0.25,

  bondRate: 0.1,
  bondDurationSec: 90,

  marketBasePrice: 5,
  marketVolatility: 0.035,
  marketPriceMin: 0.5,
  marketPriceMax: 2.2,

  gdpHoursPerYear: 8760,
  populationGrowthPerSec: 0.00002,

  moraleBase: 70,
  moraleDriftPerSec: 0.4,
  moraleFromSupportShare: 0.5,
  moraleWinGain: 4,
  moraleLossHit: 7,
  moraleAttackBonusMax: 0.25,
  moraleCounterReductionMax: 0.35,
  techPowerBonusPerLevel: 0.04,
  readinessSupplyMax: 0.25,

  aiTickChancePerSec: 0.05,
  aiEconomyGrowthPerTick: 0.4,
  aiArmyInvestChance: 0.35,
  aiStrengthPerAiLevel: 0.01,
  aiRelationDriftPerTick: 2,
  aiAllianceChance: 0.06,
  aiWarOnPlayerAttitude: -60,
  aiWarOnPlayerPowerRatio: 1.4,
  aiJoinWarAttitude: -45,
  aiSanctionsAttitude: -45,
  aiLiftSanctionsAttitude: -10,
  sanctionIncomePenalty: 0.05,
  playerSanctionStrengthCut: 0.12,
  playerSanctionCostInfluence: 80,
  aiWarEndMinTicks: 30,
  aiWarWinnerTerritoryShare: 0.15,
  aiWarLoserStrengthCut: 0.25,

} as const;

export const SAVE_VERSION = 3;
export const SAVE_KEY = 'rpdcg-save-v1';

export function createInitialState(countryId?: string, opts?: NewGameOptions): GameState {
  const def = countryId ? COUNTRY_MAP[countryId] : undefined;
  const diff = DIFFICULTY_MAP[opts?.difficultyId ?? DEFAULT_DIFFICULTY_ID] ?? DIFFICULTY_MAP.normal!;
  const speed = SPEED_MAP[opts?.speedId ?? DEFAULT_SPEED_ID] ?? SPEED_MAP.normal!;
  const scenarioId = opts?.scenarioId ?? DEFAULT_SCENARIO_ID;

  const state: GameState = {
    version: SAVE_VERSION,
    startedAt: Date.now(),
    lastTick: Date.now(),
    tickCount: 0,
    totalClicks: 0,
    combo: 0,
    lastClickAt: 0,
    profile: {
      name: opts?.stateName?.trim() || def?.name || 'Республика РПДПГ',
      flag: def?.flagEmoji ?? '🌍',
      territory: def?.territory ?? 250,
      population: def?.population ?? 10,
    },
    resources: {
      money: Math.round(150 * diff.startMoneyMult),
      influence: 20,
      materiel: 0,
      research: 0,
      stability: Math.max(0, Math.min(100, 60 + diff.startStability)),
      support: Math.max(0, Math.min(100, 55 + diff.startSupport)),
    },
    taxRate: 15,
    industryProgress: 0,
    buildings: {},
    clickUpgrades: {},
    policies: [],
    techs: [],
    units: {},
    countries: {},
    bonds: [],
    marketPrice: 1,
    government: 'republic',
    reforms: [],
    decisionCooldowns: {},
    morale: BALANCE.moraleBase,
    news: [],
    settings: { autosaveOn: true },
    log: [],
    pendingEventId: null,
    eventCooldown: 20,
    electionTimer: BALANCE.electionIntervalSec,
    crisisCount: 0,
    battlesWon: 0,
    battlesLost: 0,
    difficulty: diff.id,
    scenarioId,
    gameSpeed: speed.mult,
    savesCount: 0,
  };

  const scenario = SCENARIO_MAP[scenarioId];
  if (opts && scenario) scenario.apply(state);
  return state;
}
