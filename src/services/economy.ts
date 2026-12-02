import { BALANCE } from '@/data/balance/gameplay';
import { BUILDINGS } from '@/data/buildings/buildings';
import { POLICY_MAP } from '@/data/politics/policies';
import { GOVERNMENT_MAP } from '@/data/politics/governments';
import { REFORM_MAP } from '@/data/politics/reforms';
import { UNITS } from '@/data/equipment/units';
import { COUNTRY_MAP } from '@/data/countries/countries';
import { CLICK_UPGRADE_MAP } from '@/data/upgrades/clickUpgrades';
import { TECH_MAP } from '@/data/techs/techs';
import { DIFFICULTY_MAP } from '@/data/balance/newGame';
import type { GameState } from '@/types/game';

export interface EconomyRates {
  moneyPerSec: number;
  incomeTotal: number;
  expensesTotal: number;
  grossMoneyPerSec: number;
  influencePerSec: number;
  materielPerSec: number;
  researchPerSec: number;
  armyPower: number;
  armyDefense: number;
  armySupply: number;
  sanctionsCount: number;
  armyUpkeep: number;
  warUpkeep: number;
  tributePerSec: number;
  treatyIncome: number;
  tradeBonus: number;
  supportTarget: number;
  stabilityTarget: number;
  clickPower: number;
  gdp: number;
  industryLevel: number;
  techLevel: number;
}

function techEffects(state: GameState) {
  const active = state.techs.map((id) => TECH_MAP[id]).filter(Boolean);
  return {
    moneyMult: active.reduce((s, t) => s + (t.effects.moneyMult ?? 0), 0),
    influenceMult: active.reduce((s, t) => s + (t.effects.influenceMult ?? 0), 0),
    materielMult: active.reduce((s, t) => s + (t.effects.materielMult ?? 0), 0),
    researchMult: active.reduce((s, t) => s + (t.effects.researchMult ?? 0), 0),
    armyMult: active.reduce((s, t) => s + (t.effects.armyMult ?? 0), 0),
    defenseMult: active.reduce((s, t) => s + (t.effects.defenseMult ?? 0), 0),
    clickMult: active.reduce((s, t) => s + (t.effects.clickMult ?? 0), 0),
    supportTarget: active.reduce((s, t) => s + (t.effects.supportTarget ?? 0), 0),
    stabilityTarget: active.reduce((s, t) => s + (t.effects.stabilityTarget ?? 0), 0),
  };
}

export function computeClickPower(state: GameState): number {
  let power = BALANCE.clickBasePower;
  for (const [id, level] of Object.entries(state.clickUpgrades)) {
    const def = CLICK_UPGRADE_MAP[id];
    if (!def || !level) continue;
    power += def.powerAdd * level;
  }
  return power * (1 + techEffects(state).clickMult);
}

export function unitMultiplier(level: number): number {
  return 1 + BALANCE.unitLevelMult * Math.max(0, level - 1);
}

export function computeRates(state: GameState): EconomyRates {
  const tech = techEffects(state);
  const activePolicies = state.policies.map((id) => POLICY_MAP[id]).filter(Boolean);
  const government = GOVERNMENT_MAP[state.government];
  const reforms = state.reforms.map((id) => REFORM_MAP[id]).filter(Boolean);

  const moneyMult = (1 + activePolicies.reduce((s, p) => s + (p.effects.moneyMult ?? 0), 0)
    + tech.moneyMult
    + (government?.effects.moneyMult ?? 0)
    + reforms.reduce((s, r) => s + (r.effects.moneyMult ?? 0), 0));
  const influenceMult = (1 + activePolicies.reduce((s, p) => s + (p.effects.influenceMult ?? 0), 0)
    + tech.influenceMult
    + (government?.effects.influenceMult ?? 0)
    + reforms.reduce((s, r) => s + (r.effects.influenceMult ?? 0), 0));
  const materielMult = (1 + activePolicies.reduce((s, p) => s + (p.effects.materielMult ?? 0), 0)
    + tech.materielMult
    + reforms.reduce((s, r) => s + (r.effects.materielMult ?? 0), 0));
  const researchMult = (1 + tech.researchMult
    + (government?.effects.researchMult ?? 0)
    + reforms.reduce((s, r) => s + (r.effects.researchMult ?? 0), 0));
  const armyMult = (1 + activePolicies.reduce((s, p) => s + (p.effects.armyMult ?? 0), 0)
    + tech.armyMult
    + (government?.effects.armyMult ?? 0)
    + reforms.reduce((s, r) => s + (r.effects.armyMult ?? 0), 0));
  const defenseMult = (1 + tech.defenseMult);
  const supplyMult = (1 + reforms.reduce((s, r) => s + (r.effects.supplyMult ?? 0), 0));
  const upkeepReduction = reforms.reduce((s, r) => s + (r.effects.upkeepReduction ?? 0), 0);

  let grossMoney = 0;
  let influence = 0.2;
  let materiel = 0;
  let research = 0;
  let industryProgress = 0;

  for (const b of BUILDINGS) {
    const level = state.buildings[b.id] ?? 0;
    if (level <= 0) continue;
    grossMoney += (b.produces.money ?? 0) * level;
    influence += (b.produces.influence ?? 0) * level;
    materiel += (b.produces.materiel ?? 0) * level;
    research += (b.produces.research ?? 0) * level;
    industryProgress += b.industryProgress * level;
  }

  const taxMult = BALANCE.taxMoneyMultBase + state.taxRate / 100;

  let tribute = 0;
  let treatyIncome = 0;
  for (const [id, c] of Object.entries(state.countries)) {
    const def = COUNTRY_MAP[id];
    if (!def) continue;
    if (c.controlled && !c.atWar) tribute += def.tribute;
    if (c.treaty && !c.atWar) treatyIncome += def.tribute * BALANCE.treatyIncomeShare;
  }

  let tradeBonus = 0;
  for (const c of Object.values(state.countries)) {
    if (c.tradeDeal && !c.atWar) tradeBonus += BALANCE.tradeDealBonusPerCountry;
  }
  tradeBonus *= grossMoney;

  let armyPower = 0;
  let armyDefense = 0;
  let armySupply = 0;
  let armyUpkeep = 0;
  for (const u of UNITS) {
    const us = state.units[u.id];
    if (!us || us.count <= 0) continue;
    const m = unitMultiplier(us.level);
    armyPower += u.power * us.count * m;
    armyDefense += u.defense * us.count * m;
    armySupply += u.supply * us.count * m;
    armyUpkeep += u.upkeep * us.count;
  }
  armyPower *= armyMult;
  armyDefense *= defenseMult;
  armySupply *= supplyMult;
  armyUpkeep *= 1 - Math.min(0.5, upkeepReduction);

  let warUpkeep = 0;
  for (const c of Object.values(state.countries)) {
    if (c.atWar) warUpkeep += c.baseStrength * BALANCE.warUpkeepPerEnemyStrength;
  }

  let sanctionsCount = 0;
  for (const c of Object.values(state.countries)) {
    if (c.sanctionsOnPlayer && !c.controlled) sanctionsCount += 1;
  }
  const sanctionPenalty = Math.min(0.4, sanctionsCount * BALANCE.sanctionIncomePenalty);

  const difficulty = DIFFICULTY_MAP[state.difficulty];
  const difficultyIncomeMult = difficulty?.incomeMult ?? 1;

  const incomeTotal = (grossMoney * taxMult * moneyMult + tribute + treatyIncome + tradeBonus)
    * (1 - sanctionPenalty) * difficultyIncomeMult;
  const expensesTotal = armyUpkeep + warUpkeep;
  const moneyPerSec = incomeTotal - expensesTotal;

  let supportTarget = 70 - state.taxRate * BALANCE.supportTaxPenalty;
  let stabilityTarget = 40 + supportTarget * BALANCE.stabilityFromSupport;
  for (const p of activePolicies) {
    supportTarget += p.effects.supportTarget ?? 0;
    stabilityTarget += p.effects.stabilityTarget ?? 0;
  }
  supportTarget += tech.supportTarget;
  stabilityTarget += tech.stabilityTarget;
  supportTarget += (government?.effects.supportTarget ?? 0) + reforms.reduce((s, r) => s + (r.effects.supportTarget ?? 0), 0);
  stabilityTarget += (government?.effects.stabilityTarget ?? 0) + reforms.reduce((s, r) => s + (r.effects.stabilityTarget ?? 0), 0);
  if (warUpkeep > 0) stabilityTarget -= 12;

  const annualIncome = (grossMoney * taxMult + tribute + treatyIncome + tradeBonus) * moneyMult * difficultyIncomeMult;

  return {
    moneyPerSec,
    incomeTotal,
    expensesTotal,
    grossMoneyPerSec: grossMoney,
    influencePerSec: influence * influenceMult,
    materielPerSec: materiel * materielMult,
    researchPerSec: research * researchMult,
    armyPower,
    armyDefense,
    armySupply,
    sanctionsCount,
    armyUpkeep,
    warUpkeep,
    tributePerSec: tribute,
    treatyIncome,
    tradeBonus,
    supportTarget: Math.max(0, Math.min(100, supportTarget)),
    stabilityTarget: Math.max(0, Math.min(100, stabilityTarget)),
    clickPower: computeClickPower(state),
    gdp: annualIncome * BALANCE.gdpHoursPerYear,
    industryLevel: 1 + Math.floor(industryProgress / 4),
    techLevel: 1 + state.techs.length,
  };
}
