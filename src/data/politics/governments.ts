import type { GovernmentDef } from '@/types/game';

export const GOVERNMENTS: GovernmentDef[] = [
  {
    id: 'republic',
    name: 'Президентская республика',
    icon: '🏛',
    description: 'Сбалансированное устройство без бонусов и штрафов.',
    switchCost: { money: 0, influence: 0 },
    effects: {},
  },
  {
    id: 'parliament',
    name: 'Парламентская демократия',
    icon: '🗳',
    description: 'Поддержка +10, стабильность +6, мощь армии −10%, деньги −5%.',
    switchCost: { money: 4000, influence: 120 },
    effects: { supportTarget: 10, stabilityTarget: 6, armyMult: -0.1, moneyMult: -0.05 },
  },
  {
    id: 'monarchy',
    name: 'Традиционная монархия',
    icon: '👑',
    description: 'Стабильность +12, влияние +10%, поддержка −6.',
    switchCost: { money: 6000, influence: 150 },
    effects: { stabilityTarget: 12, influenceMult: 0.1, supportTarget: -6 },
  },
  {
    id: 'junta',
    name: 'Военный режим',
    icon: '🎖',
    description: 'Мощь армии +30%, содержание армии дешевле на 10%, поддержка −14, деньги −5%.',
    switchCost: { money: 5000, influence: 180 },
    effects: { armyMult: 0.3, supportTarget: -14, moneyMult: -0.05 },
  },
  {
    id: 'technocracy',
    name: 'Технократия',
    icon: '🔬',
    description: 'Наука +35%, деньги +10%, поддержка −10.',
    switchCost: { money: 8000, influence: 220, research: 60 },
    effects: { researchMult: 0.35, moneyMult: 0.1, supportTarget: -10 },
  },
];

export const GOVERNMENT_MAP: Record<string, GovernmentDef> = Object.fromEntries(
  GOVERNMENTS.map((g) => [g.id, g]),
);
