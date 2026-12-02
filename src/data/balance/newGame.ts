// Настройки новой партии: сценарии, сложность, скорость времени.
// Все параметры РЕАЛЬНО влияют на начальное состояние и симуляцию
// (см. createInitialState в gameplay.ts, computeRates в economy.ts, tick в useGameStore).
// Значения — тестовые, редактируются здесь.

import type { GameState } from '@/types/game';

export interface DifficultyDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  startMoneyMult: number;
  startSupport: number;
  startStability: number;
  aiSpeedMult: number;
  incomeMult: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'easy',
    name: 'Лёгкая',
    icon: '🟢',
    description: 'Казна ×2, ИИ развивается медленнее, доход +25%.',
    startMoneyMult: 2,
    startSupport: 10,
    startStability: 10,
    aiSpeedMult: 0.7,
    incomeMult: 1.25,
  },
  {
    id: 'normal',
    name: 'Обычная',
    icon: '🟡',
    description: 'Стандартные условия партии.',
    startMoneyMult: 1,
    startSupport: 0,
    startStability: 0,
    aiSpeedMult: 1,
    incomeMult: 1,
  },
  {
    id: 'hard',
    name: 'Сложная',
    icon: '🔴',
    description: 'Казна ×0.6, поддержка −10, ИИ агрессивнее, доход −15%.',
    startMoneyMult: 0.6,
    startSupport: -10,
    startStability: -5,
    aiSpeedMult: 1.4,
    incomeMult: 0.85,
  },
];

export const DIFFICULTY_MAP: Record<string, DifficultyDef> = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.id, d]),
);

export interface ScenarioDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  apply: (state: GameState) => void;
}

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'peaceful',
    name: 'Мирное развитие',
    icon: '🕊',
    description: 'Стабильный старт: +500 ₽ к казне.',
    apply: (s) => {
      s.resources.money += 500;
    },
  },
  {
    id: 'economy',
    name: 'Экономический рывок',
    icon: '📈',
    description: '+1500 ₽, +40 🔬 науки, но −10 поддержки.',
    apply: (s) => {
      s.resources.money += 1500;
      s.resources.research += 40;
      s.resources.support = Math.max(0, s.resources.support - 10);
    },
  },
  {
    id: 'military',
    name: 'Военная держава',
    icon: '🎖',
    description: '+50 ⚙ материалов, −400 ₽, армия начинается с пехотой.',
    apply: (s) => {
      s.resources.money = Math.max(0, s.resources.money - 400);
      s.resources.materiel += 50;
      s.units.msr = { count: 2, level: 1 };
      s.resources.support = Math.max(0, s.resources.support - 5);
    },
  },
  {
    id: 'isolation',
    name: 'Изоляционизм',
    icon: '🚧',
    description: '+80 ✦ влияния, но все страны настроены прохладнее (−15).',
    apply: (s) => {
      s.resources.influence += 80;
      for (const c of Object.values(s.countries)) {
        c.attitude = Math.max(-100, c.attitude - 15);
      }
    },
  },
];

export const SCENARIO_MAP: Record<string, ScenarioDef> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, s]),
);

export interface SpeedDef {
  id: string;
  name: string;
  icon: string;
  mult: number;
  description: string;
}

export const SPEEDS: SpeedDef[] = [
  {
    id: 'slow',
    name: 'Медленное',
    icon: '🐢',
    mult: 0.5,
    description: 'Время идёт вдвое медленнее — удобно думать над каждым решением.',
  },
  {
    id: 'normal',
    name: 'Обычное',
    icon: '▶',
    mult: 1,
    description: 'Стандартная скорость игрового времени.',
  },
  {
    id: 'fast',
    name: 'Быстрое',
    icon: '⏩',
    mult: 2,
    description: 'Время идёт вдвое быстрее — экономика и ИИ развиваются активнее.',
  },
];

export const SPEED_MAP: Record<string, SpeedDef> = Object.fromEntries(
  SPEEDS.map((s) => [s.id, s]),
);

export interface NewGameOptions {
  countryId: string;
  stateName?: string;
  scenarioId: string;
  difficultyId: string;
  speedId: string;
}

export const DEFAULT_SCENARIO_ID = 'peaceful';
export const DEFAULT_DIFFICULTY_ID = 'normal';
export const DEFAULT_SPEED_ID = 'normal';
