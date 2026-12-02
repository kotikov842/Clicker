import { BALANCE } from '@/data/balance/gameplay';
import { BUILDINGS } from '@/data/buildings/buildings';
import { POLICY_MAP } from '@/data/politics/policies';
import { UNITS } from '@/data/equipment/units';
import { COUNTRY_MAP } from '@/data/countries/countries';
import { CLICK_UPGRADE_MAP } from '@/data/upgrades/clickUpgrades';
import type { GameState } from '@/types/game';

export interface EconomyRates {
  moneyPerSec: number;
  grossMoneyPerSec: number;
  influencePerSec: number;
  materielPerSec: number;
  armyPower: number;
  armyUpkeep: number;
  warUpkeep: number;
  tributePerSec: number;
  tradeBonus: number;
  supportTarget: number;
  stabilityTarget: number;
  clickPower: number;
}

export function computeClickPower(state: GameState): number {
  let power = BALANCE.clickBasePower;
  for (const [id, level] of Object.entries(state.clickUpgrades)) {
    const def = CLICK_UPGRADE_MAP[id];
    if (!def || !level) continue;
    power += def.powerAdd * level;
  }
  return power;
}

export function computeRates(state: GameState): EconomyRates {
  const activePolicies = state.policies
    .map((id) => POLICY_MAP[id])
    .filter(Boolean);

  const moneyMult = 1 + activePolicies.reduce((s, p) => s + (p.effects.moneyMult ?? 0), 0);
  const influenceMult = 1 + activePolicies.reduce((s, p) => s + (p.effects.influenceMult ?? 0), 0);
  const materielMult = 1 + activePolicies.reduce((s, p) => s + (p.effects.materielMult ?? 0), 0);
  const armyMult = 1 + activePolicies.reduce((s, p) => s + (p.effects.armyMult ?? 0), 0);

  let grossMoney = 0;
  let influence = 0.2;
  let materiel = 0;

  for (const b of BUILDINGS) {
    const count = state.buildings[b.id] ?? 0;
    if (count <= 0) continue;
    grossMoney += (b.produces.money ?? 0) * count;
    influence += (b.produces.influence ?? 0) * count;
    materiel += (b.produces.materiel ?? 0) * count;
  }

  const taxMult = BALANCE.taxMoneyMultBase + state.taxRate / 100;

  let tribute = 0;
  for (const [id, c] of Object.entries(state.countries)) {
    const def = COUNTRY_MAP[id];
    if (!def) continue;
    if (c.controlled && !c.atWar) tribute += def.tribute;
  }

  let tradeBonus = 0;
  for (const c of Object.values(state.countries)) {
    if (c.tradeDeal && !c.atWar) tradeBonus += BALANCE.tradeDealBonusPerCountry;
  }
  tradeBonus *= grossMoney;

  let armyPower = 0;
  let armyUpkeep = 0;
  for (const u of UNITS) {
    const count = state.units[u.id] ?? 0;
    if (count <= 0) continue;
    armyPower += u.power * count;
    armyUpkeep += u.upkeep * count;
  }
  armyPower *= armyMult;

  let warUpkeep = 0;
  for (const c of Object.values(state.countries)) {
    if (c.atWar) warUpkeep += c.baseStrength * BALANCE.warUpkeepPerEnemyStrength;
  }

  const moneyPerSec = grossMoney * taxMult * moneyMult
    + tribute
    + tradeBonus
    - armyUpkeep
    - warUpkeep;

  let supportTarget = 70 - state.taxRate * BALANCE.supportTaxPenalty;
  let stabilityTarget = 40 + supportTarget * BALANCE.stabilityFromSupport;
  for (const p of activePolicies) {
    supportTarget += p.effects.supportTarget ?? 0;
    stabilityTarget += p.effects.stabilityTarget ?? 0;
  }
  if (warUpkeep > 0) stabilityTarget -= 12;

  return {
    moneyPerSec,
    grossMoneyPerSec: grossMoney,
    influencePerSec: influence * influenceMult,
    materielPerSec: materiel * materielMult,
    armyPower,
    armyUpkeep,
    warUpkeep,
    tributePerSec: tribute,
    tradeBonus,
    supportTarget: Math.max(0, Math.min(100, supportTarget)),
    stabilityTarget: Math.max(0, Math.min(100, stabilityTarget)),
    clickPower: computeClickPower(state),
  };
}
