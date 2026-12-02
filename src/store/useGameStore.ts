import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { BALANCE, SAVE_KEY, SAVE_VERSION, createInitialState } from '@/data/balance/gameplay';
import { COUNTRIES, COUNTRY_MAP } from '@/data/countries/countries';
import { BUILDING_MAP, BUILDING_MAX_LEVEL } from '@/data/buildings/buildings';
import { CLICK_UPGRADE_MAP } from '@/data/upgrades/clickUpgrades';
import { POLICY_MAP } from '@/data/politics/policies';
import { GOVERNMENT_MAP } from '@/data/politics/governments';
import { REFORM_MAP } from '@/data/politics/reforms';
import { DECISION_MAP } from '@/data/politics/decisions';
import { UNIT_MAP } from '@/data/equipment/units';
import { TECH_MAP } from '@/data/techs/techs';
import { EVENT_MAP, EVENTS } from '@/data/events/events';
import { computeRates } from '@/services/economy';
import { canForcePeace, counterattackChance, peaceCost, resolveBattle } from '@/services/war';
import type { Cost, GameState, LogEntry, NewsEntry, UnitState, UiState } from '@/types/game';
import type { NewGameOptions } from '@/data/balance/newGame';
import { DIFFICULTY_MAP } from '@/data/balance/newGame';

let logId = 1;
let bondId = 1;
let newsId = 1;
let storeReady = false;

export function initCountryStates(excludeId?: string): GameState['countries'] {
  const result: GameState['countries'] = {};
  for (const c of COUNTRIES) {
    if (excludeId && c.id === excludeId) continue;
    result[c.id] = {
      attitude: c.startingAttitude,
      strength: c.baseStrength,
      baseStrength: c.baseStrength,
      atWar: false,
      controlled: false,
      ally: false,
      tradeDeal: false,
      treaty: false,
      sanctionsOnPlayer: false,
      sanctionedByPlayer: false,
      warWith: null,
      aiLevel: 0,
      aiWarTicks: 0,
      captureProgress: 0,
      cooldowns: {},
    };
  }
  return result;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function migrateLegacy(persisted: Record<string, unknown>): Partial<GameState> {
  const s = persisted as Partial<GameState> & {
    units?: Record<string, number | UnitState>;
    buildings?: Record<string, number>;
  };
  const base = createInitialState();

  const buildings: Record<string, number> = {};
  let industryProgress = 0;
  const legacyMap: Record<string, string[]> = {
    office: ['trade'],
    factory: ['industry'],
    media: ['science'],
    mine: ['mining'],
    bank: ['trade'],
    academy: ['science'],
  };
  if (s.buildings && !s.buildings.agro) {
    for (const [oldId, count] of Object.entries(s.buildings)) {
      const targets = legacyMap[oldId];
      if (!targets || !count) continue;
      for (const t of targets) {
        buildings[t] = Math.min(BUILDING_MAX_LEVEL, (buildings[t] ?? 0) + Math.min(count, BUILDING_MAX_LEVEL));
      }
    }
  } else if (s.buildings) {
    Object.assign(buildings, s.buildings);
  }
  for (const [id, level] of Object.entries(buildings)) {
    const def = BUILDING_MAP[id];
    if (def && level > 0) industryProgress += def.industryProgress * level;
  }

  const units: Record<string, UnitState> = {};
  let refund = 0;
  const unitMapLegacy: Record<string, string> = {
    infantry: 'msr',
    artillery: 'howitzer',
    armor: 'tank',
    airforce: '',
    navy: '',
  };
  const legacyRefund: Record<string, number> = { airforce: 1500, navy: 2400 };
  if (s.units) {
    for (const [id, raw] of Object.entries(s.units)) {
      if (typeof raw === 'number') {
        const target = unitMapLegacy[id];
        if (target) {
          units[target] = { count: (units[target]?.count ?? 0) + raw, level: 1 };
        } else if (legacyRefund[id]) {
          refund += raw * legacyRefund[id];
        }
      } else if (raw && typeof raw === 'object' && UNIT_MAP[id]) {
        units[id] = raw as UnitState;
      }
    }
  }

  const resources = { ...base.resources, ...(s.resources ?? {}) };
  if (refund > 0) resources.money += refund;

  const countries: GameState['countries'] = { ...initCountryStates() };
  for (const [id, c] of Object.entries(s.countries ?? {})) {
    if (!COUNTRY_MAP[id] || !c) continue;
    countries[id] = {
      ...countries[id],
      ...c,
      treaty: c.treaty ?? false,
      sanctionsOnPlayer: c.sanctionsOnPlayer ?? false,
      sanctionedByPlayer: c.sanctionedByPlayer ?? false,
      warWith: c.warWith ?? null,
      aiLevel: c.aiLevel ?? 0,
      aiWarTicks: c.aiWarTicks ?? 0,
    };
  }

  return {
    ...s,
    version: SAVE_VERSION,
    profile: s.profile ?? base.profile,
    difficulty: s.difficulty ?? base.difficulty,
    scenarioId: s.scenarioId ?? base.scenarioId,
    gameSpeed: s.gameSpeed ?? base.gameSpeed,
    savesCount: s.savesCount ?? 0,
    resources,
    industryProgress: s.industryProgress ?? industryProgress,
    buildings,
    units,
    countries,
    techs: s.techs ?? [],
    bonds: s.bonds ?? [],
    marketPrice: s.marketPrice ?? 1,
    government: s.government ?? base.government,
    reforms: s.reforms ?? base.reforms,
    decisionCooldowns: s.decisionCooldowns ?? {},
    morale: s.morale ?? base.morale,
    news: s.news ?? [],
    settings: { ...base.settings, ...(s.settings ?? {}) },
  };
}

export function makeSaveData(state: GameStore): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(state)) {
    if (key === 'tab' || key === 'selectedCountry') continue;
    if (typeof value === 'function') continue;
    data[key] = value;
  }
  return data;
}

export interface GameActions {
  doClick: () => number;
  clickUpgradeCost: (id: string) => number;
  buyClickUpgrade: (id: string) => void;
  buildingLevel: (id: string) => number;
  buildingCost: (id: string) => Cost;
  buyBuilding: (id: string) => void;
  unitCount: (id: string) => number;
  unitBuyCost: (id: string) => Cost;
  unitLevelCost: (id: string) => Cost;
  buildUnit: (id: string) => void;
  disbandUnit: (id: string) => void;
  upgradeUnit: (id: string) => void;
  techCost: (id: string) => Cost;
  techAvailable: (id: string) => boolean;
  buyTech: (id: string) => void;
  setTaxRate: (v: number) => void;
  togglePolicy: (id: string) => void;
  buyBond: (amount: number) => void;
  marketBuy: (units: number) => void;
  marketSell: (units: number) => void;
  declareWar: (id: string) => void;
  attackCountry: (id: string) => void;
  offerPeace: (id: string) => void;
  giftCountry: (id: string) => void;
  makeTradeDeal: (id: string) => void;
  makeTreaty: (id: string) => void;
  makeAlliance: (id: string) => void;
  breakRelations: (id: string) => void;
  threatenCountry: (id: string) => void;
  releaseCountry: (id: string) => void;
  chooseEvent: (choiceIndex: number) => void;
  dismissEvent: () => void;
  startNewGame: (opts: NewGameOptions) => void;
  setGovernment: (id: string) => void;
  buyReform: (id: string) => void;
  makeDecision: (id: string) => void;
  imposeSanctions: (id: string) => void;
  liftOwnSanctions: (id: string) => void;
  toggleAutosave: () => void;
  manualSave: () => void;
  exportSave: () => string;
  importSave: (json: string) => boolean;
  renameState: (name: string) => void;
  setFlag: (flag: string) => void;
  setTab: (tab: string) => void;
  selectCountry: (id: string | null) => void;
  tick: () => void;
  addLog: (text: string, kind?: LogEntry['kind']) => void;
  addNews: (text: string, kind?: NewsEntry['kind']) => void;
  resetGame: () => void;
}

export type GameStore = GameState & UiState & GameActions;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      function addLog(text: string, kind: LogEntry['kind'] = 'info') {
        set((s) => ({
          log: [{ id: logId++, text, kind, time: Date.now() }, ...s.log].slice(0, 60),
        }));
      }

      function canAfford(cost: Cost): boolean {
        const r = get().resources;
        return (r.money >= (cost.money ?? 0))
          && (r.influence >= (cost.influence ?? 0))
          && (r.materiel >= (cost.materiel ?? 0))
          && (r.research >= (cost.research ?? 0));
      }

      function pay(cost: Cost) {
        set((s) => ({
          resources: {
            ...s.resources,
            money: s.resources.money - (cost.money ?? 0),
            influence: s.resources.influence - (cost.influence ?? 0),
            materiel: s.resources.materiel - (cost.materiel ?? 0),
            research: s.resources.research - (cost.research ?? 0),
          },
        }));
      }

      function updateCountry(id: string, patch: Partial<GameState['countries'][string]>) {
        set((s) => ({
          countries: {
            ...s.countries,
            [id]: { ...s.countries[id], ...patch },
          },
        }));
      }

      function onCooldown(id: string, action: string): boolean {
        return (get().countries[id]?.cooldowns[action] ?? 0) > 0;
      }

      function addNews(text: string, kind: NewsEntry['kind'] = 'politics') {
        set((s) => ({
          news: [{ id: newsId++, text, kind, time: Date.now() }, ...s.news].slice(0, 60),
        }));
      }

      return {
        ...createInitialState(),
        countries: initCountryStates(),
        tab: 'clicker',
        selectedCountry: null,

        addLog,
        addNews,

        setTab: (tab) => set(() => ({ tab })),
        selectCountry: (id) => set(() => ({ selectedCountry: id })),

        doClick: () => {
          const now = Date.now();
          const s = get();
          const comboActive = now - s.lastClickAt <= BALANCE.comboWindowMs;
          const combo = comboActive
            ? Math.min(BALANCE.comboMax, s.combo + BALANCE.comboStepPerClick)
            : 0;
          const mult = 1 + combo * 0.04;
          const gain = Math.max(1, Math.round(computeRates(s).clickPower * mult));
          const influenceGain = Math.max(1, Math.round(gain * BALANCE.clickInfluenceShare));
          set((st) => ({
            resources: {
              ...st.resources,
              money: st.resources.money + gain,
              influence: st.resources.influence + influenceGain,
            },
            totalClicks: st.totalClicks + 1,
            combo,
            lastClickAt: now,
          }));
          return gain;
        },

        clickUpgradeCost: (id) => {
          const def = CLICK_UPGRADE_MAP[id];
          const level = get().clickUpgrades[id] ?? 0;
          if (!def) return Infinity;
          return Math.ceil(def.cost * Math.pow(def.costGrowth, level));
        },

        buyClickUpgrade: (id) => {
          const def = CLICK_UPGRADE_MAP[id];
          if (!def) return;
          const cost = get().clickUpgradeCost(id);
          if (get().resources.money < cost) return;
          pay({ money: cost });
          set((s) => ({ clickUpgrades: { ...s.clickUpgrades, [id]: (s.clickUpgrades[id] ?? 0) + 1 } }));
          addLog(`Доход за клик улучшен: «${def.name}».`, 'good');
        },

        buildingLevel: (id) => get().buildings[id] ?? 0,

        buildingCost: (id) => {
          const def = BUILDING_MAP[id];
          const level = get().buildings[id] ?? 0;
          if (!def) return {};
          const mult = Math.pow(def.costGrowth, level);
          return {
            money: Math.ceil((def.baseCost.money ?? 0) * mult),
            influence: Math.ceil((def.baseCost.influence ?? 0) * mult),
            materiel: Math.ceil((def.baseCost.materiel ?? 0) * mult),
            research: Math.ceil((def.baseCost.research ?? 0) * mult),
          };
        },

        buyBuilding: (id) => {
          const def = BUILDING_MAP[id];
          if (!def) return;
          const level = get().buildings[id] ?? 0;
          if (level >= BUILDING_MAX_LEVEL) return;
          const cost = get().buildingCost(id);
          if (!canAfford(cost)) return;
          pay(cost);
          set((s) => ({
            buildings: { ...s.buildings, [id]: level + 1 },
            industryProgress: s.industryProgress + def.industryProgress,
          }));
          addLog(level === 0
            ? `Построено: ${def.name} (ур. 1).`
            : `Улучшено: ${def.name} → ур. ${level + 1}.`, 'good');
        },

        unitCount: (id) => get().units[id]?.count ?? 0,

        unitBuyCost: (id) => {
          const def = UNIT_MAP[id];
          if (!def) return {};
          const count = get().units[id]?.count ?? 0;
          const mult = Math.pow(def.costGrowth, count);
          return {
            money: Math.ceil((def.cost.money ?? 0) * mult),
            influence: Math.ceil((def.cost.influence ?? 0) * mult),
            materiel: Math.ceil((def.cost.materiel ?? 0) * mult),
            research: Math.ceil((def.cost.research ?? 0) * mult),
          };
        },

        unitLevelCost: (id) => {
          const def = UNIT_MAP[id];
          const us = get().units[id];
          if (!def || !us) return {};
          const mult = Math.pow(1.9, us.level - 1);
          return {
            money: Math.ceil((def.cost.money ?? 0) * 1.5 * mult),
            influence: Math.ceil((def.cost.influence ?? 0) * 1.5 * mult),
            materiel: Math.ceil((def.cost.materiel ?? 0) * 1.5 * mult),
            research: Math.ceil((def.cost.research ?? 0) * 1.5 * mult),
          };
        },

        buildUnit: (id) => {
          const def = UNIT_MAP[id];
          if (!def) return;
          const cost = get().unitBuyCost(id);
          if (!canAfford(cost)) return;
          pay(cost);
          set((s) => {
            const cur = s.units[id] ?? { count: 0, level: 1 };
            return { units: { ...s.units, [id]: { ...cur, count: cur.count + 1 } } };
          });
          addLog(`Принято на вооружение: ${def.name}.`, 'good');
        },

        disbandUnit: (id) => {
          const def = UNIT_MAP[id];
          const us = get().units[id];
          if (!def || !us || us.count <= 0) return;
          set((s) => ({ units: { ...s.units, [id]: { ...us, count: us.count - 1 } } }));
          addLog(`Расформировано: ${def.name}.`, 'info');
        },

        upgradeUnit: (id) => {
          const def = UNIT_MAP[id];
          const us = get().units[id];
          if (!def || !us || us.level >= BALANCE.unitMaxLevel) return;
          const cost = get().unitLevelCost(id);
          if (!canAfford(cost)) return;
          pay(cost);
          set((s) => ({ units: { ...s.units, [id]: { ...us, level: us.level + 1 } } }));
          addLog(`Модернизация завершена: ${def.name} → ур. ${us.level + 1}.`, 'good');
        },

        techCost: (id) => TECH_MAP[id]?.cost ?? {},

        techAvailable: (id) => {
          const def = TECH_MAP[id];
          if (!def) return false;
          return def.requires.every((r) => get().techs.includes(r));
        },

        buyTech: (id) => {
          const def = TECH_MAP[id];
          if (!def || get().techs.includes(id) || !get().techAvailable(id)) return;
          if (!canAfford(def.cost)) return;
          pay(def.cost);
          set((s) => ({ techs: [...s.techs, id] }));
          addLog(`Внедрена технология: «${def.name}». ${def.description}`, 'good');
        },

        setTaxRate: (v) => set(() => ({ taxRate: clamp(Math.round(v), BALANCE.taxMin, BALANCE.taxMax) })),

        togglePolicy: (id) => {
          const def = POLICY_MAP[id];
          if (!def) return;
          const active = get().policies.includes(id);
          if (active) {
            set((s) => ({ policies: s.policies.filter((p) => p !== id) }));
            addLog(`Политический курс отменён: «${def.name}».`, 'info');
            return;
          }
          if (get().resources.influence < def.cost) return;
          pay({ influence: def.cost });
          set((s) => ({ policies: [...s.policies, id] }));
          addLog(`Принят политический курс: «${def.name}».`, 'good');
        },

        buyBond: (amount) => {
          if (amount <= 0 || get().resources.money < amount) return;
          pay({ money: amount });
          const id = bondId++;
          set((s) => ({
            bonds: [...s.bonds, { id, amount, maturesAt: Date.now() + BALANCE.bondDurationSec * 1000 }],
          }));
          addLog(`Выпущены облигации на ${amount} ₽ под ${Math.round(BALANCE.bondRate * 100)}%.`, 'good');
        },

        marketBuy: (units) => {
          const s = get();
          const price = BALANCE.marketBasePrice * s.marketPrice * units;
          if (units <= 0 || s.resources.money < price) return;
          pay({ money: price });
          set((st) => ({ resources: { ...st.resources, materiel: st.resources.materiel + units } }));
          addLog(`Куплено ${units} ⚙ на рынке за ${Math.round(price)} ₽.`, 'info');
        },

        marketSell: (units) => {
          const s = get();
          const gain = BALANCE.marketBasePrice * s.marketPrice * units;
          if (units <= 0 || s.resources.materiel < units) return;
          set((st) => ({
            resources: {
              ...st.resources,
              materiel: st.resources.materiel - units,
              money: st.resources.money + gain,
            },
          }));
          addLog(`Продано ${units} ⚙ на рынке за ${Math.round(gain)} ₽.`, 'good');
        },

        declareWar: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || c.atWar || c.controlled) return;
          updateCountry(id, { atWar: true, ally: false, tradeDeal: false, treaty: false, attitude: clamp(c.attitude - 30, -100, 100) });
          set((st) => ({
            countries: Object.fromEntries(
              Object.entries(st.countries).map(([cid, cc]) => [
                cid,
                cid === id ? cc : { ...cc, attitude: clamp(cc.attitude - 3, -100, 100) },
              ]),
            ),
          }));
          addLog(`⚠ Война объявлена: ${def.name}!`, 'war');
          addNews(`⚔ ${get().profile.name} объявляет войну ${def.name}!`, 'war');
        },

        attackCountry: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || c.controlled) return;
          const s = get();
          if (!c.atWar) get().declareWar(id);
          if (get().resources.stability < BALANCE.attackStabilityCost) return;

          const result = resolveBattle(s, c.strength);
          set((st) => ({
            resources: {
              ...st.resources,
              stability: Math.max(0, st.resources.stability - BALANCE.attackStabilityCost),
            },
            morale: clamp(st.morale + (result.win ? BALANCE.moraleWinGain : -BALANCE.moraleLossHit), 10, 100),
            battlesWon: st.battlesWon + (result.win ? 1 : 0),
            battlesLost: st.battlesLost + (result.win ? 0 : 1),
            units: Object.fromEntries(
              Object.entries(st.units).map(([uid, u]) => [
                uid,
                { ...u, count: Math.max(0, u.count - result.unitsLost.filter((l) => l === uid).length) },
              ]),
            ),
          }));

          if (result.win) {
            const newStrength = Math.max(1, c.strength * (1 - BALANCE.enemyStrengthLossOnDefeat));
            const progress = clamp(c.captureProgress + result.captureGain, 0, 100);
            updateCountry(id, {
              strength: newStrength,
              captureProgress: progress,
              attitude: clamp(c.attitude - 10, -100, 100),
            });
            if (progress >= 100) {
              updateCountry(id, { atWar: false, controlled: true, captureProgress: 100, ally: false, treaty: false });
              set((st) => ({
                profile: { ...st.profile, territory: st.profile.territory + def.territory },
              }));
              addLog(`🏆 ${def.name} переходит под ваш контроль (+${def.territory} тыс. км²). Дань идёт в казну!`, 'good');
              addNews(`🏴 ${get().profile.name} устанавливает контроль над ${def.name} (+${def.territory} тыс. км²).`, 'territory');
            } else {
              addLog(`Победа над ${def.name}: захват ${Math.round(result.captureGain)}%.`, 'war');
            }
          } else {
            updateCountry(id, {
              captureProgress: clamp(c.captureProgress + result.captureGain, 0, 100),
              attitude: clamp(c.attitude - 5, -100, 100),
            });
            addLog(`Поражение в бою с ${def.name}: потеряны войска, стабильность падает.`, 'bad');
          }
        },

        offerPeace: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || !c.atWar) return;
          const cost = peaceCost(c.strength, c.baseStrength);
          const forced = canForcePeace(c.strength, c.baseStrength);
          if (!forced && get().resources.money < cost) return;
          if (!forced) pay({ money: cost });
          updateCountry(id, { atWar: false, captureProgress: 0, attitude: clamp(c.attitude + 10, -100, 100) });
          addNews(`🕊 Мирный договор подписан: ${get().profile.name} и ${def.name} прекращают войну.`, 'war');
          addLog(forced
            ? `${def.name} принимает мир на ваших условиях.`
            : `Мир с ${def.name} куплен за ${Math.round(cost)} денег.`, 'war');
        },

        giftCountry: (id) => {
          const c = get().countries[id];
          if (!c || onCooldown(id, 'gift')) return;
          if (get().resources.money < BALANCE.giftCostMoney) return;
          pay({ money: BALANCE.giftCostMoney });
          updateCountry(id, {
            attitude: clamp(c.attitude + BALANCE.giftAttitudeGain, -100, 100),
            cooldowns: { ...c.cooldowns, gift: 15 },
          });
          addLog(`Денежная помощь отправлена: ${COUNTRY_MAP[id]?.name}. Отношение растёт.`, 'good');
        },

        makeTradeDeal: (id) => {
          const c = get().countries[id];
          if (!c || c.tradeDeal || onCooldown(id, 'trade')) return;
          if (c.attitude < BALANCE.tradeDealAttitudeMin) {
            addLog(`Отношения с ${COUNTRY_MAP[id]?.name} слишком холодны для сделки.`, 'info');
            return;
          }
          if (get().resources.influence < BALANCE.tradeDealCostInfluence) return;
          pay({ influence: BALANCE.tradeDealCostInfluence });
          updateCountry(id, { tradeDeal: true, cooldowns: { ...c.cooldowns, trade: 30 } });
          addLog(`Торговое соглашение с ${COUNTRY_MAP[id]?.name}: доход вырос.`, 'good');
        },

        makeTreaty: (id) => {
          const c = get().countries[id];
          if (!c || c.treaty || onCooldown(id, 'treaty')) return;
          if (c.attitude < BALANCE.treatyAttitudeMin) {
            addLog(`Для договора нужно отношение ≥ ${BALANCE.treatyAttitudeMin} (${COUNTRY_MAP[id]?.name}).`, 'info');
            return;
          }
          if (get().resources.influence < BALANCE.treatyCostInfluence) return;
          pay({ influence: BALANCE.treatyCostInfluence });
          updateCountry(id, { treaty: true, cooldowns: { ...c.cooldowns, treaty: 45 } });
          addLog(`Договор о сотрудничестве подписан: ${COUNTRY_MAP[id]?.name}.`, 'good');
          addNews(`📜 ${get().profile.name} и ${COUNTRY_MAP[id]?.name} подписывают договор о сотрудничестве.`, 'alliance');
        },

        makeAlliance: (id) => {
          const c = get().countries[id];
          if (!c || c.ally || onCooldown(id, 'ally')) return;
          if (c.attitude < BALANCE.allyAttitudeMin) {
            addLog(`Для союза нужно отношение ≥ ${BALANCE.allyAttitudeMin} (${COUNTRY_MAP[id]?.name}).`, 'info');
            return;
          }
          if (get().resources.influence < BALANCE.allianceCostInfluence) return;
          pay({ influence: BALANCE.allianceCostInfluence });
          updateCountry(id, { ally: true, tradeDeal: true, treaty: true, cooldowns: { ...c.cooldowns, ally: 60 } });
          addLog(`Военный союз заключён: ${COUNTRY_MAP[id]?.name}.`, 'good');
          addNews(`🤝 ${get().profile.name} и ${COUNTRY_MAP[id]?.name} заключают военный союз.`, 'alliance');
        },

        breakRelations: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c) return;
          updateCountry(id, {
            ally: false,
            tradeDeal: false,
            treaty: false,
            attitude: -50,
          });
          addLog(`Отношения с ${def.name} разорваны.`, 'bad');
          addNews(`✂ ${get().profile.name} разрывает отношения с ${def.name}.`, 'politics');
        },

        threatenCountry: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || onCooldown(id, 'threat')) return;
          if (get().resources.influence < BALANCE.threatenCostInfluence) return;
          pay({ influence: BALANCE.threatenCostInfluence });
          const success = Math.random() < BALANCE.threatTributeChance;
          if (success) {
            const tribute = Math.round(c.strength * 2);
            set((s) => ({ resources: { ...s.resources, money: s.resources.money + tribute } }));
            addLog(`${def.name} уступает давлению: получено ${tribute} денег.`, 'good');
          } else {
            addLog(`${def.name} игнорирует угрозы. Отношение испорчено.`, 'bad');
          }
          updateCountry(id, {
            attitude: clamp(c.attitude - BALANCE.threatAttitudeHit, -100, 100),
            cooldowns: { ...c.cooldowns, threat: 30 },
          });
        },

        releaseCountry: (id) => {
          const c = get().countries[id];
          const def = COUNTRY_MAP[id];
          if (!c || !c.controlled) return;
          set((s) => ({
            profile: { ...s.profile, territory: Math.max(250, s.profile.territory - def.territory) },
          }));
          updateCountry(id, {
            controlled: false,
            captureProgress: 0,
            attitude: clamp(c.attitude + 25, -100, 100),
            ally: false,
          });
          addLog(`${def?.name} получает независимость. Отношение улучшено.`, 'info');
        },

        chooseEvent: (choiceIndex) => {
          const evId = get().pendingEventId;
          if (!evId) return;
          const ev = EVENT_MAP[evId];
          const choice = ev?.choices[choiceIndex];
          if (!ev || !choice) return;
          const e = choice.effects;
          set((s) => {
            const units = { ...s.units };
            if (e.loseUnits) {
              const owned = Object.keys(units).filter((k) => (units[k]?.count ?? 0) > 0);
              for (let i = 0; i < e.loseUnits; i++) {
                if (owned.length === 0) break;
                const pick = owned[Math.floor(Math.random() * owned.length)];
                if (pick) units[pick] = { ...units[pick], count: Math.max(0, (units[pick]?.count ?? 0) - 1) };
              }
            }
            const countries = { ...s.countries };
            if (e.attitudeAll !== undefined || e.strengthAll !== undefined) {
              for (const [id, c] of Object.entries(countries)) {
                countries[id] = {
                  ...c,
                  attitude: e.attitudeAll !== undefined ? clamp(c.attitude + e.attitudeAll, -100, 100) : c.attitude,
                  strength: e.strengthAll !== undefined ? Math.max(1, c.strength * (1 - e.strengthAll / 100)) : c.strength,
                };
              }
            }
            return {
              resources: {
                ...s.resources,
                money: Math.max(0, s.resources.money + (e.money ?? 0)),
                influence: Math.max(0, s.resources.influence + (e.influence ?? 0)),
                materiel: Math.max(0, s.resources.materiel + (e.materiel ?? 0)),
                research: Math.max(0, s.resources.research + (e.research ?? 0)),
                stability: clamp(s.resources.stability + (e.stability ?? 0), 0, 100),
                support: clamp(s.resources.support + (e.support ?? 0), 0, 100),
              },
              units,
              countries,
              industryProgress: Math.max(0, s.industryProgress + (e.industryProgress ?? 0)),
              morale: e.morale !== undefined ? clamp(s.morale + e.morale, 10, 100) : s.morale,
              pendingEventId: null,
              eventCooldown: BALANCE.eventCooldownMin,
            };
          });
          addLog(`${ev.icon} ${ev.title}: выбрано «${choice.label}».`, 'event');
        },

        dismissEvent: () => set(() => ({ pendingEventId: null, eventCooldown: BALANCE.eventCooldownMin })),

        setGovernment: (id) => {
          const def = GOVERNMENT_MAP[id];
          if (!def || get().government === id) return;
          if (!canAfford(def.switchCost)) return;
          pay(def.switchCost);
          set(() => ({ government: id }));
          addLog(`Форма правления изменена: ${def.name}.`, 'good');
          addNews(`🏛 ${get().profile.name} меняет форму правления: ${def.name}.`, 'politics');
        },

        buyReform: (id) => {
          const def = REFORM_MAP[id];
          const s = get();
          if (!def || s.reforms.includes(id)) return;
          if (def.minSupport !== undefined && s.resources.support < def.minSupport) {
            addLog(`Для реформы «${def.name}» нужна поддержка ≥ ${def.minSupport}%.`, 'info');
            return;
          }
          if (def.minStability !== undefined && s.resources.stability < def.minStability) {
            addLog(`Для реформы «${def.name}» нужна стабильность ≥ ${def.minStability}%.`, 'info');
            return;
          }
          if (!canAfford(def.cost)) return;
          pay(def.cost);
          set((st) => ({ reforms: [...st.reforms, id] }));
          addLog(`Проведена реформа: «${def.name}».`, 'good');
          addNews(`📋 ${s.profile.name} проводит государственную реформу: ${def.name}.`, 'politics');
        },

        makeDecision: (id) => {
          const def = DECISION_MAP[id];
          const s = get();
          if (!def) return;
          if ((s.decisionCooldowns[id] ?? 0) > 0) return;
          if (!canAfford(def.cost)) return;
          pay(def.cost);
          const e = def.effects;
          set((st) => ({
            decisionCooldowns: { ...st.decisionCooldowns, [id]: def.cooldownSec },
            resources: {
              ...st.resources,
              influence: Math.max(0, st.resources.influence + (e.influence ?? 0)),
              stability: clamp(st.resources.stability + (e.stability ?? 0), 0, 100),
              support: clamp(st.resources.support + (e.support ?? 0), 0, 100),
            },
            morale: e.morale !== undefined ? clamp(st.morale + e.morale, 10, 100) : st.morale,
          }));
          if (e.attitudeAll !== undefined) {
            set((st) => ({
              countries: Object.fromEntries(
                Object.entries(st.countries).map(([cid, cc]) => [
                  cid,
                  { ...cc, attitude: clamp(cc.attitude + e.attitudeAll!, -100, 100) },
                ]),
              ),
            }));
          }
          addLog(`Политическое решение принято: «${def.name}».`, 'good');
          addNews(`${def.icon} ${get().profile.name}: ${def.name}.`, 'politics');
        },

        imposeSanctions: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || c.controlled || c.sanctionedByPlayer) return;
          if (get().resources.influence < BALANCE.playerSanctionCostInfluence) return;
          pay({ influence: BALANCE.playerSanctionCostInfluence });
          updateCountry(id, {
            sanctionedByPlayer: true,
            attitude: clamp(c.attitude - 25, -100, 100),
            strength: Math.max(1, c.strength * (1 - BALANCE.playerSanctionStrengthCut)),
          });
          set((st) => ({
            countries: Object.fromEntries(
              Object.entries(st.countries).map(([cid, cc]) => [
                cid,
                cid === id ? cc : { ...cc, attitude: clamp(cc.attitude - 2, -100, 100) },
              ]),
            ),
          }));
          addLog(`Санкции введены против ${def.name}: их армия ослаблена.`, 'info');
          addNews(`⛔ ${get().profile.name} вводит санкции против ${def.name}.`, 'sanctions');
        },

        liftOwnSanctions: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || !c.sanctionedByPlayer) return;
          updateCountry(id, { sanctionedByPlayer: false, attitude: clamp(c.attitude + 8, -100, 100) });
          addLog(`Санкции против ${def.name} отменены. Отношение улучшилось.`, 'info');
          addNews(`🕊 Санкции против ${def.name} отменены.`, 'sanctions');
        },

        toggleAutosave: () => set((s) => ({ settings: { ...s.settings, autosaveOn: !s.settings.autosaveOn } })),

        startNewGame: (opts) => {
          set(() => ({
            ...createInitialState(opts.countryId, opts),
            countries: initCountryStates(opts.countryId),
            log: [],
            tab: 'country',
            selectedCountry: null,
          }));
          addLog(`🏳 Новая партия начата: ${get().profile.name}. Удачи, лидер!`, 'info');
        },

        manualSave: () => {
          try {
            const payload = JSON.stringify({ state: makeSaveData(get()), version: SAVE_VERSION });
            localStorage.setItem(SAVE_KEY, payload);
            set((st) => ({ savesCount: st.savesCount + 1 }));
            addLog('💾 Игра сохранена вручную.', 'good');
          } catch {
            addLog('Не удалось сохранить игру.', 'bad');
          }
        },

        exportSave: () => JSON.stringify({ state: makeSaveData(get()), version: SAVE_VERSION }, null, 2),

        importSave: (json) => {
          try {
            const parsed = JSON.parse(json) as { state?: Record<string, unknown>; version?: number } | null;
            if (!parsed || typeof parsed !== 'object' || typeof parsed.version !== 'number') return false;
            if (parsed.version > SAVE_VERSION) return false;
            const raw = (parsed.state ?? parsed) as Record<string, unknown>;
            if (!raw || typeof raw !== 'object' || !('resources' in raw) || !('countries' in raw)) return false;
            const migrated = parsed.version < SAVE_VERSION
              ? migrateLegacy(raw)
              : (raw as Partial<GameState>);
            set((st) => ({
              ...st,
              ...migrated,
              countries: { ...initCountryStates(), ...(migrated.countries ?? {}) },
              version: SAVE_VERSION,
            }));
            addLog('Сохранение загружено. Продолжаем правление!', 'good');
            return true;
          } catch {
            return false;
          }
        },

        renameState: (name) => set((s) => ({ profile: { ...s.profile, name: name.slice(0, 40) || s.profile.name } })),
        setFlag: (flag) => set((s) => ({ profile: { ...s.profile, flag: flag.slice(0, 4) || s.profile.flag } })),

        tick: () => {
          const now = Date.now();
          const s = get();
          const rawDt = (now - s.lastTick) / 1000;
          if (rawDt <= 0) return;
          const speed = s.gameSpeed > 0 ? s.gameSpeed : 1;
          const dt = Math.min(rawDt * speed, BALANCE.offlineCapSeconds);
          const logicDt = Math.min(rawDt * speed, BALANCE.logicTickCapSeconds);
          const rates = computeRates(s);

          const moneyAfter = s.resources.money + rates.moneyPerSec * dt;
          const moneyClamped = Math.max(0, moneyAfter);
          const bankruptcy = moneyAfter < 0;

          let support = s.resources.support;
          support += clamp(rates.supportTarget - support, -1, 1) * BALANCE.supportDriftPerSec * logicDt;
          support = clamp(support, 0, 100);

          let stability = s.resources.stability;
          stability += clamp(rates.stabilityTarget - stability, -1, 1) * BALANCE.stabilityDriftPerSec * logicDt;
          if (bankruptcy) stability -= 4 * logicDt;
          stability = clamp(stability, 0, 100);
          const crisis = stability <= 0;

          const decisionCooldowns = { ...s.decisionCooldowns };
          for (const key of Object.keys(decisionCooldowns)) {
            if (decisionCooldowns[key] > 0) decisionCooldowns[key] = Math.max(0, decisionCooldowns[key] - logicDt);
          }

          const warsCount = Object.values(s.countries).filter((c) => c.atWar).length;
          const moraleTarget = clamp(
            50 + (support - 50) * BALANCE.moraleFromSupportShare - warsCount * 10,
            10,
            100,
          );
          let morale = s.morale + clamp(moraleTarget - s.morale, -1, 1) * BALANCE.moraleDriftPerSec * logicDt;
          if (bankruptcy) morale -= 2 * logicDt;
          morale = clamp(morale, 10, 100);

          const population = s.profile.population
            * (1 + BALANCE.populationGrowthPerSec * (stability / 100) * dt);

          const countries = { ...s.countries };
          const warLogs: string[] = [];
          for (const [id, c] of Object.entries(s.countries)) {
            const def = COUNTRY_MAP[id];
            if (!def) continue;
            const nc = { ...c, cooldowns: { ...c.cooldowns } };
            for (const key of Object.keys(nc.cooldowns)) {
              if (nc.cooldowns[key] > 0) nc.cooldowns[key] = Math.max(0, (nc.cooldowns[key] ?? 0) - logicDt);
            }
            if (nc.atWar) {
              nc.strength = Math.min(nc.baseStrength, nc.strength * (1 + BALANCE.enemyRegenPerSec * logicDt));
              if (Math.random() < counterattackChance(s, nc.strength) * logicDt) {
                const enemyRoll = nc.strength * (0.9 + Math.random() * 0.4);
                const playerRoll = Math.max(1, rates.armyPower) * (0.9 + Math.random() * 0.4);
                if (enemyRoll > playerRoll) {
                  const units = { ...s.units };
                  const owned = Object.keys(units).filter((k) => (units[k]?.count ?? 0) > 0);
                  if (owned.length > 0) {
                    const pick = owned[Math.floor(Math.random() * owned.length)];
                    if (pick) units[pick] = { ...units[pick], count: Math.max(0, (units[pick]?.count ?? 0) - 1) };
                    set({ units });
                  }
                  nc.captureProgress = Math.max(0, nc.captureProgress - 8);
                  warLogs.push(`${def.name} провела успешную контратаку: потеряны войска!`);
                  stability = clamp(stability - 3, 0, 100);
                } else {
                  warLogs.push(`${def.name} пыталась контратаковать, но отбита.`);
                }
              }
            }
            countries[id] = nc;
          }

          const aiNews: Array<{ text: string; kind: NewsEntry['kind'] }> = [];
          if (s.tickCount > 5) {
            const ids = Object.keys(countries);
            const atWarWithPlayer = ids.filter((i) => countries[i]?.atWar);
            for (const id of ids) {
              const def = COUNTRY_MAP[id];
              const c = countries[id];
              if (!def || !c || c.controlled) continue;
              const aiSpeed = DIFFICULTY_MAP[s.difficulty]?.aiSpeedMult ?? 1;
              if (Math.random() >= BALANCE.aiTickChancePerSec * aiSpeed * logicDt * 10) continue;
              const nc = { ...c, cooldowns: { ...c.cooldowns } };

              const growth = def.personality === 'aggressive' ? 1.2 : def.personality === 'friendly' ? 0.8 : 1;
              nc.aiLevel = c.aiLevel + BALANCE.aiEconomyGrowthPerTick * growth;
              nc.strength = Math.max(
                1,
                def.baseStrength
                  * (1 + nc.aiLevel * BALANCE.aiStrengthPerAiLevel)
                  * (nc.sanctionedByPlayer ? 1 - BALANCE.playerSanctionStrengthCut : 1),
              );

              if (!nc.atWar && Math.abs(nc.attitude - def.startingAttitude) > 1) {
                const step = Math.min(BALANCE.aiRelationDriftPerTick, Math.abs(nc.attitude - def.startingAttitude));
                nc.attitude += nc.attitude < def.startingAttitude ? step : -step;
              }

              if (!nc.sanctionsOnPlayer && nc.attitude <= BALANCE.aiSanctionsAttitude) {
                nc.sanctionsOnPlayer = true;
                aiNews.push({ text: `⛔ ${def.name} вводит санкции против ${s.profile.name}!`, kind: 'sanctions' });
              } else if (nc.sanctionsOnPlayer && nc.attitude >= BALANCE.aiLiftSanctionsAttitude) {
                nc.sanctionsOnPlayer = false;
                aiNews.push({ text: `🕊 ${def.name} отменяет санкции против ${s.profile.name}.`, kind: 'sanctions' });
              }

              if (def.personality !== 'aggressive' && !nc.warWith && !nc.atWar && Math.random() < BALANCE.aiAllianceChance) {
                const partners = ids.filter((i) => {
                  const t = countries[i];
                  return i !== id && t && !t.controlled && !t.warWith && !t.atWar;
                });
                const partner = partners[Math.floor(Math.random() * partners.length)];
                if (partner) {
                  nc.attitude = clamp(nc.attitude + 5, -100, 100);
                  aiNews.push({ text: `🤝 ${def.name} и ${COUNTRY_MAP[partner]?.name} заключают союз.`, kind: 'alliance' });
                }
              }

              if (def.personality === 'aggressive' && !nc.warWith && !nc.atWar && Math.random() < 0.08) {
                const targets = ids.filter((i) => {
                  const t = countries[i];
                  return i !== id && t && !t.controlled && !t.warWith && !t.atWar && t.strength < nc.strength;
                });
                const target = targets[Math.floor(Math.random() * targets.length)];
                if (target) {
                  nc.warWith = target;
                  nc.aiWarTicks = 0;
                  countries[target] = { ...countries[target], warWith: id };
                  aiNews.push({ text: `⚔ ${def.name} начинает войну против ${COUNTRY_MAP[target]?.name}!`, kind: 'war' });
                }
              }

              if (nc.warWith) {
                const enemyId = nc.warWith;
                nc.aiWarTicks += 1;
                const enemy = countries[enemyId];
                if (!enemy) {
                  nc.warWith = null;
                } else if (nc.aiWarTicks >= BALANCE.aiWarEndMinTicks + Math.random() * 40) {
                  const ncWins = nc.strength * (0.8 + Math.random() * 0.4) >= enemy.strength * (0.8 + Math.random() * 0.4);
                  if (ncWins) {
                    nc.strength = Math.round(nc.strength * 1.1);
                    countries[enemyId] = {
                      ...enemy,
                      warWith: null,
                      strength: Math.max(1, Math.round(enemy.strength * (1 - BALANCE.aiWarLoserStrengthCut))),
                    };
                    aiNews.push({ text: `🏴 ${def.name} побеждает в войне против ${COUNTRY_MAP[enemyId]?.name}.`, kind: 'territory' });
                  } else {
                    nc.strength = Math.max(1, Math.round(nc.strength * (1 - BALANCE.aiWarLoserStrengthCut)));
                    countries[enemyId] = { ...enemy, warWith: null, strength: Math.round(enemy.strength * 1.1) };
                    aiNews.push({ text: `🛡 ${COUNTRY_MAP[enemyId]?.name} отражает агрессию ${def.name}.`, kind: 'territory' });
                  }
                  nc.warWith = null;
                  nc.aiWarTicks = 0;
                }
              }

              if (
                def.personality === 'aggressive'
                && !nc.atWar
                && !nc.warWith
                && nc.attitude <= BALANCE.aiWarOnPlayerAttitude
                && nc.strength > rates.armyPower * BALANCE.aiWarOnPlayerPowerRatio
                && Math.random() < 0.15
              ) {
                nc.atWar = true;
                aiNews.push({ text: `⚔ ${def.name} объявляет войну ${s.profile.name}!`, kind: 'war' });
              }

              if (
                def.personality === 'aggressive'
                && !nc.atWar
                && !nc.warWith
                && nc.attitude <= BALANCE.aiJoinWarAttitude
                && atWarWithPlayer.length > 0
                && Math.random() < 0.2
              ) {
                const targetId = atWarWithPlayer[Math.floor(Math.random() * atWarWithPlayer.length)];
                const target = countries[targetId];
                if (target) {
                  countries[targetId] = { ...target, strength: Math.round(target.strength + nc.strength * 0.3) };
                  aiNews.push({
                    text: `⚔ ${def.name} вступает в войну на стороне ${COUNTRY_MAP[targetId]?.name} против ${s.profile.name}.`,
                    kind: 'war',
                  });
                }
              }

              countries[id] = nc;
            }
          }

          const maturedBonds = s.bonds.filter((b) => b.maturesAt <= now);
          const activeBonds = s.bonds.filter((b) => b.maturesAt > now);
          let bondPayout = 0;
          for (const b of maturedBonds) bondPayout += Math.round(b.amount * (1 + BALANCE.bondRate));

          const marketPrice = clamp(
            s.marketPrice + (Math.random() - 0.5) * 2 * BALANCE.marketVolatility,
            BALANCE.marketPriceMin,
            BALANCE.marketPriceMax,
          );

          let eventCooldown = s.eventCooldown - logicDt;
          let pendingEventId = s.pendingEventId;
          if (pendingEventId === null && eventCooldown <= 0
            && Math.random() < BALANCE.eventBaseChancePerSec * logicDt * 10) {
            const pool = EVENTS;
            pendingEventId = pool[Math.floor(Math.random() * pool.length)]?.id ?? null;
            eventCooldown = BALANCE.eventCooldownMin;
          }

          let electionTimer = s.electionTimer - logicDt;
          let electionLog = '';
          if (electionTimer <= 0) {
            electionTimer = BALANCE.electionIntervalSec;
            if (support >= BALANCE.electionPassSupport) {
              electionLog = '🗳 Выборы пройдены: страна поддерживает курс (+150 влияния).';
            } else {
              electionLog = '🗳 Выборы проиграны: влияние и стабильность потеряны.';
            }
          }

          let crisisCount = s.crisisCount;
          const crisisLogs: string[] = [];
          if (crisis) {
            crisisCount += 1;
            stability = BALANCE.crisisStabilityReset;
            crisisLogs.push('💥 ГОСУДАРСТВЕННЫЙ КРИЗИС: стабильность упала до нуля!');
          }

          const electionWin = electionLog.includes('пройдены');
          const electionFail = electionLog.includes('проиграны');

          set((st) => ({
            lastTick: now,
            tickCount: st.tickCount + 1,
            profile: { ...st.profile, population },
            resources: {
              ...st.resources,
              money: Math.max(0, moneyClamped * (crisis ? 1 - BALANCE.crisisMoneyLoss : 1) + bondPayout),
              influence: (st.resources.influence + rates.influencePerSec * dt + (electionWin ? 150 : 0))
                * (crisis ? 1 - BALANCE.crisisInfluenceLoss : 1)
                * (electionFail ? 1 - BALANCE.electionFailInfluenceLoss : 1),
              materiel: st.resources.materiel + rates.materielPerSec * dt,
              research: st.resources.research + rates.researchPerSec * dt,
              stability: electionFail ? clamp(stability - BALANCE.electionFailStabilityLoss, 0, 100) : stability,
              support,
            },
            countries,
            decisionCooldowns,
            morale,
            bonds: activeBonds,
            marketPrice,
            pendingEventId,
            eventCooldown: Math.max(0, eventCooldown),
            electionTimer,
            crisisCount,
          }));

          for (const n of aiNews) addNews(n.text, n.kind);

          if (crisis) {
            set((st) => ({
              countries: Object.fromEntries(
                Object.entries(st.countries).map(([id, c]) => [id, { ...c, captureProgress: 0 }]),
              ),
            }));
          }

          for (const b of maturedBonds) {
            addLog(`📉 Облигации погашены: +${Math.round(b.amount * (1 + BALANCE.bondRate))} ₽.`, 'good');
          }
          if (bankruptcy && s.tickCount % 60 === 0) {
            addLog('⚠ Бюджет в дефиците: доходы меньше расходов! Сократите армию или поднимите налоги.', 'bad');
          }
          for (const text of warLogs) addLog(text, text.startsWith('💥') ? 'bad' : 'war');
          for (const text of crisisLogs) addLog(text, 'bad');
          if (electionLog) addLog(electionLog, electionFail ? 'bad' : 'good');
        },

        resetGame: () => {
          set(() => ({
            ...createInitialState(),
            countries: initCountryStates(),
            log: [],
            tab: 'clicker',
            selectedCountry: null,
          }));
          addLog('Новая игра начата. Удачи, лидер!', 'info');
        },
      };
    },
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      storage: createJSONStorage(() => {
        const ls = typeof localStorage !== 'undefined' ? localStorage : undefined;
        return {
          getItem: (name: string) => (ls ? ls.getItem(name) : null),
          setItem: (name: string, value: string) => {
            if (ls && storeReady && useGameStore.getState().settings.autosaveOn) ls.setItem(name, value);
          },
          removeItem: (name: string) => ls?.removeItem(name),
        };
      }),
      migrate: (persisted, version) => {
        if (!persisted || typeof persisted !== 'object') return persisted as unknown as GameStore;
        if (version < SAVE_VERSION) return migrateLegacy(persisted as Record<string, unknown>);
        return persisted as unknown as GameStore;
      },
      partialize: (state) => makeSaveData(state) as unknown as GameStore,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        const merged: GameState = {
          ...current,
          ...p,
          countries: { ...initCountryStates(), ...(p.countries ?? {}) },
        };
        for (const [id, c] of Object.entries(merged.countries)) {
          if (!COUNTRY_MAP[id]) continue;
          if (c.baseStrength === undefined) c.baseStrength = COUNTRY_MAP[id].baseStrength;
          if (c.strength === undefined) c.strength = c.baseStrength;
          if (c.treaty === undefined) c.treaty = false;
          if (c.sanctionsOnPlayer === undefined) c.sanctionsOnPlayer = false;
          if (c.sanctionedByPlayer === undefined) c.sanctionedByPlayer = false;
          if (c.warWith === undefined) c.warWith = null;
          if (c.aiLevel === undefined) c.aiLevel = 0;
          if (c.aiWarTicks === undefined) c.aiWarTicks = 0;
        }
        if (merged.government === undefined) merged.government = current.government;
        if (merged.reforms === undefined) merged.reforms = current.reforms;
        if (merged.decisionCooldowns === undefined) merged.decisionCooldowns = {};
        if (merged.morale === undefined) merged.morale = current.morale;
        if (merged.news === undefined) merged.news = [];
        if (merged.settings === undefined) merged.settings = current.settings;
        if (merged.difficulty === undefined) merged.difficulty = current.difficulty;
        if (merged.scenarioId === undefined) merged.scenarioId = current.scenarioId;
        if (merged.gameSpeed === undefined) merged.gameSpeed = current.gameSpeed;
        if (merged.savesCount === undefined) merged.savesCount = 0;
        return { ...current, ...merged };
      },
      onRehydrateStorage: () => (state) => {
        storeReady = true;
        if (!state) return;
        state.addLog('Игра загружена. Продолжаем правление!', 'info');
      },
    },
  ),
);

storeReady = true;
