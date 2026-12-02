import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BALANCE, SAVE_KEY, SAVE_VERSION, createInitialState } from '@/data/balance/gameplay';
import { COUNTRIES, COUNTRY_MAP } from '@/data/countries/countries';
import { BUILDINGS, BUILDING_MAP } from '@/data/buildings/buildings';
import { CLICK_UPGRADE_MAP } from '@/data/upgrades/clickUpgrades';
import { POLICY_MAP } from '@/data/politics/policies';
import { UNIT_MAP } from '@/data/equipment/units';
import { EVENT_MAP, EVENTS } from '@/data/events/events';
import { computeRates } from '@/services/economy';
import { canForcePeace, peaceCost, resolveBattle } from '@/services/war';
import type { Cost, GameState, LogEntry } from '@/types/game';

let logId = 1;

function initCountryStates(): GameState['countries'] {
  const result: GameState['countries'] = {};
  for (const c of COUNTRIES) {
    result[c.id] = {
      attitude: c.startingAttitude,
      strength: c.baseStrength,
      baseStrength: c.baseStrength,
      atWar: false,
      controlled: false,
      ally: false,
      tradeDeal: false,
      captureProgress: 0,
      cooldowns: {},
    };
  }
  return result;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export interface GameActions {
  doClick: () => number;
  buyClickUpgrade: (id: string) => void;
  buildingCost: (id: string) => Cost;
  clickUpgradeCost: (id: string) => number;
  buyBuilding: (id: string) => void;
  buildUnit: (id: string) => void;
  disbandUnit: (id: string) => void;
  setTaxRate: (v: number) => void;
  togglePolicy: (id: string) => void;
  declareWar: (id: string) => void;
  attackCountry: (id: string) => void;
  offerPeace: (id: string) => void;
  giftCountry: (id: string) => void;
  makeTradeDeal: (id: string) => void;
  makeAlliance: (id: string) => void;
  threatenCountry: (id: string) => void;
  releaseCountry: (id: string) => void;
  chooseEvent: (choiceIndex: number) => void;
  dismissEvent: () => void;
  tick: () => void;
  addLog: (text: string, kind?: LogEntry['kind']) => void;
  resetGame: () => void;
}

export type GameStore = GameState & GameActions;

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
          && (r.materiel >= (cost.materiel ?? 0));
      }

      function pay(cost: Cost) {
        set((s) => ({
          resources: {
            ...s.resources,
            money: s.resources.money - (cost.money ?? 0),
            influence: s.resources.influence - (cost.influence ?? 0),
            materiel: s.resources.materiel - (cost.materiel ?? 0),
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

      return {
        ...createInitialState(),
        countries: initCountryStates(),

        addLog,

        doClick: () => {
          const now = Date.now();
          const s = get();
          const comboActive = now - s.lastClickAt <= BALANCE.comboWindowMs;
          const combo = comboActive
            ? Math.min(BALANCE.comboMax, s.combo + BALANCE.comboStepPerClick)
            : 0;
          const mult = 1 + combo * 0.04;
          const gain = Math.max(1, Math.round(computeRates(s).clickPower * mult));
          set((st) => ({
            resources: { ...st.resources, influence: st.resources.influence + gain },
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
          if (get().resources.influence < cost) return;
          pay({ influence: cost });
          set((s) => ({ clickUpgrades: { ...s.clickUpgrades, [id]: (s.clickUpgrades[id] ?? 0) + 1 } }));
          addLog(`Улучшение «${def.name}» куплено. Сила клика растёт!`, 'good');
        },

        buildingCost: (id) => {
          const def = BUILDING_MAP[id];
          const owned = get().buildings[id] ?? 0;
          if (!def) return {};
          const mult = Math.pow(def.costGrowth, owned);
          return {
            money: Math.ceil((def.baseCost.money ?? 0) * mult),
            influence: Math.ceil((def.baseCost.influence ?? 0) * mult),
            materiel: Math.ceil((def.baseCost.materiel ?? 0) * mult),
          };
        },

        buyBuilding: (id) => {
          const def = BUILDING_MAP[id];
          if (!def) return;
          const cost = get().buildingCost(id);
          if (!canAfford(cost)) return;
          pay(cost);
          set((s) => ({ buildings: { ...s.buildings, [id]: (s.buildings[id] ?? 0) + 1 } }));
          addLog(`Построено: ${def.name}.`, 'good');
        },

        buildUnit: (id) => {
          const def = UNIT_MAP[id];
          if (!def) return;
          if (!canAfford(def.cost)) return;
          pay(def.cost);
          set((s) => ({ units: { ...s.units, [id]: (s.units[id] ?? 0) + 1 } }));
          addLog(`Принято на вооружение: ${def.name}.`, 'good');
        },

        disbandUnit: (id) => {
          const def = UNIT_MAP[id];
          const count = get().units[id] ?? 0;
          if (!def || count <= 0) return;
          set((s) => ({ units: { ...s.units, [id]: (s.units[id] ?? 0) - 1 } }));
          addLog(`Расформировано: ${def.name}.`, 'info');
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

        declareWar: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || c.atWar || c.controlled) return;
          updateCountry(id, { atWar: true, ally: false, tradeDeal: false, attitude: clamp(c.attitude - 30, -100, 100) });
          addLog(`⚠ Война объявлена: ${def.name}!`, 'war');
        },

        attackCountry: (id) => {
          const def = COUNTRY_MAP[id];
          const c = get().countries[id];
          if (!def || !c || c.controlled) return;
          const s = get();
          if (!c.atWar) {
            get().declareWar(id);
          }
          if (get().resources.stability < BALANCE.attackStabilityCost) return;

          const result = resolveBattle(s, c.strength);
          set((st) => ({
            resources: {
              ...st.resources,
              stability: Math.max(0, st.resources.stability - BALANCE.attackStabilityCost),
            },
            battlesWon: st.battlesWon + (result.win ? 1 : 0),
            battlesLost: st.battlesLost + (result.win ? 0 : 1),
            units: Object.fromEntries(
              Object.entries(st.units).map(([uid, n]) => [
                uid,
                Math.max(0, (n ?? 0) - result.unitsLost.filter((l) => l === uid).length),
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
              updateCountry(id, { atWar: false, controlled: true, captureProgress: 100, ally: false });
              addLog(`🏆 ${def.name} переходит под ваш контроль! Начинает платить дань.`, 'good');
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
          updateCountry(id, {
            tradeDeal: true,
            cooldowns: { ...c.cooldowns, trade: 30 },
          });
          addLog(`Торговое соглашение с ${COUNTRY_MAP[id]?.name}: доход вырос.`, 'good');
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
          updateCountry(id, { ally: true, tradeDeal: true, cooldowns: { ...c.cooldowns, ally: 60 } });
          addLog(`Военный союз заключён: ${COUNTRY_MAP[id]?.name}.`, 'good');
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
          updateCountry(id, { controlled: false, captureProgress: 0, attitude: clamp(c.attitude + 25, -100, 100), ally: false });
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
              const owned = Object.keys(units).filter((k) => (units[k] ?? 0) > 0);
              for (let i = 0; i < e.loseUnits; i++) {
                if (owned.length === 0) break;
                const pick = owned[Math.floor(Math.random() * owned.length)];
                if (pick) units[pick] = Math.max(0, (units[pick] ?? 0) - 1);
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
                stability: clamp(s.resources.stability + (e.stability ?? 0), 0, 100),
                support: clamp(s.resources.support + (e.support ?? 0), 0, 100),
              },
              units,
              countries,
              pendingEventId: null,
              eventCooldown: BALANCE.eventCooldownMin,
            };
          });
          addLog(`${ev.icon} ${ev.title}: выбрано «${choice.label}».`, 'event');
        },

        dismissEvent: () => set(() => ({ pendingEventId: null, eventCooldown: BALANCE.eventCooldownMin })),

        tick: () => {
          const now = Date.now();
          const s = get();
          const rawDt = (now - s.lastTick) / 1000;
          if (rawDt <= 0) return;
          const dt = Math.min(rawDt, BALANCE.offlineCapSeconds);
          const logicDt = Math.min(rawDt, BALANCE.logicTickCapSeconds);
          const rates = computeRates(s);

          const moneyAfter = s.resources.money + rates.moneyPerSec * dt;
          const moneyClamped = Math.max(0, moneyAfter);
          const bankruptcy = moneyAfter < 0;

          let support = s.resources.support;
          const supportGap = rates.supportTarget - support;
          support += clamp(supportGap, -1, 1) * BALANCE.supportDriftPerSec * logicDt;
          support = clamp(support, 0, 100);

          let stability = s.resources.stability;
          const stabilityGap = rates.stabilityTarget - stability;
          stability += clamp(stabilityGap, -1, 1) * BALANCE.stabilityDriftPerSec * logicDt;
          if (bankruptcy) stability -= 4 * logicDt;
          stability = clamp(stability, 0, 100);

          let crisis = false;
          if (stability <= 0) {
            crisis = true;
          }

          const countries = { ...s.countries };
          let warLog: string[] = [];
          for (const [id, c] of Object.entries(s.countries)) {
            const def = COUNTRY_MAP[id];
            if (!def) continue;
            let nc = { ...c, cooldowns: { ...c.cooldowns } };
            for (const key of Object.keys(nc.cooldowns)) {
              if (nc.cooldowns[key] > 0) nc.cooldowns[key] = Math.max(0, (nc.cooldowns[key] ?? 0) - logicDt);
            }
            if (nc.atWar) {
              nc.strength = Math.min(nc.baseStrength, nc.strength * (1 + BALANCE.enemyRegenPerSec * logicDt));
              if (Math.random() < BALANCE.enemyCounterattackChance * logicDt) {
                const { armyPower } = rates;
                const enemyRoll = nc.strength * (0.9 + Math.random() * 0.4);
                if (enemyRoll > Math.max(1, armyPower) * (0.9 + Math.random() * 0.4)) {
                  const units = { ...s.units };
                  const owned = Object.keys(units).filter((k) => (units[k] ?? 0) > 0);
                  if (owned.length > 0) {
                    const pick = owned[Math.floor(Math.random() * owned.length)];
                    if (pick) units[pick] = Math.max(0, (units[pick] ?? 0) - 1);
                    set({ units });
                  }
                  nc.captureProgress = Math.max(0, nc.captureProgress - 8);
                  warLog.push(`${def.name} провела успешную контратаку: потеряны войска!`);
                  stability = clamp(stability - 3, 0, 100);
                } else {
                  warLog.push(`${def.name} пыталась контратаковать, но отбита.`);
                }
              }
            }
            countries[id] = nc;
          }

          let eventCooldown = s.eventCooldown - logicDt;
          let pendingEventId = s.pendingEventId;
          if (pendingEventId === null && eventCooldown <= 0
            && Math.random() < BALANCE.eventBaseChancePerSec * logicDt * 10) {
            const pool = EVENTS.filter((e) => e.id !== s.pendingEventId);
            pendingEventId = pool[Math.floor(Math.random() * pool.length)]?.id ?? null;
            eventCooldown = BALANCE.eventCooldownMin;
          }

          let electionTimer = s.electionTimer - logicDt;
          let electionLog = '';
          if (electionTimer <= 0) {
            electionTimer = BALANCE.electionIntervalSec;
            if (support >= BALANCE.electionPassSupport) {
              set((st) => ({
                resources: {
                  ...st.resources,
                  influence: st.resources.influence + 150,
                  stability: clamp(st.resources.stability + 5, 0, 100),
                },
              }));
              electionLog = '🗳 Выборы пройдены: страна поддерживает курс (+150 влияния).';
            } else {
              set((st) => ({
                resources: {
                  ...st.resources,
                  influence: st.resources.influence * (1 - BALANCE.electionFailInfluenceLoss),
                  stability: clamp(st.resources.stability - BALANCE.electionFailStabilityLoss, 0, 100),
                },
              }));
              electionLog = '🗳 Выборы проиграны: влияние и стабильность потеряны.';
            }
          }

          let crisisCount = s.crisisCount;
          if (crisis) {
            crisisCount += 1;
            stability = BALANCE.crisisStabilityReset;
            warLog = [];
            warLog.push('💥 ГОСУДАРСТВЕННЫЙ КРИЗИС: страна на грани распада!');
            addLog('💥 Кризис! Стабильность упала до нуля. Влияние и деньги обвалены, захваты сброшены.', 'bad');
          }

          set((st) => ({
            lastTick: now,
            tickCount: st.tickCount + 1,
            resources: {
              ...st.resources,
              money: moneyClamped * (crisis ? 1 - BALANCE.crisisMoneyLoss : 1),
              influence: (st.resources.influence + rates.influencePerSec * dt)
                * (crisis ? 1 - BALANCE.crisisInfluenceLoss : 1),
              materiel: st.resources.materiel + rates.materielPerSec * dt,
              stability,
              support,
            },
            countries,
            pendingEventId,
            eventCooldown: Math.max(0, eventCooldown),
            electionTimer,
            crisisCount,
          }));

          if (crisis) {
            set((st) => ({
              countries: Object.fromEntries(
                Object.entries(st.countries).map(([id, c]) => [id, { ...c, captureProgress: 0 }]),
              ),
            }));
          }

          for (const text of warLog) {
            addLog(text, text.startsWith('💥') ? 'bad' : 'war');
          }
          if (electionLog) addLog(electionLog, electionLog.includes('проиграны') ? 'bad' : 'good');
        },

        resetGame: () => {
          set(() => ({
            ...createInitialState(),
            countries: initCountryStates(),
            log: [],
          }));
          addLog('Новая игра начата. Удачи, лидер!', 'info');
        },
      };
    },
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      partialize: (state) => {
        const { doClick, buyClickUpgrade, buildingCost, clickUpgradeCost, buyBuilding, buildUnit,
          disbandUnit, setTaxRate, togglePolicy, declareWar, attackCountry, offerPeace,
          giftCountry, makeTradeDeal, makeAlliance, threatenCountry, releaseCountry,
          chooseEvent, dismissEvent, tick, addLog, resetGame, ...data } = state;
        void doClick; void buyClickUpgrade; void buildingCost; void clickUpgradeCost;
        void buyBuilding; void buildUnit; void disbandUnit; void setTaxRate; void togglePolicy;
        void declareWar; void attackCountry; void offerPeace; void giftCountry;
        void makeTradeDeal; void makeAlliance; void threatenCountry; void releaseCountry;
        void chooseEvent; void dismissEvent; void tick; void addLog; void resetGame;
        return data;
      },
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
        }
        return { ...current, ...merged } as GameStore;
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.addLog('Игра загружена. Продолжаем правление!', 'info');
      },
    },
  ),
);

export function buildingOwnedCount(state: GameStore, id: string): number {
  return state.buildings[id] ?? 0;
}
