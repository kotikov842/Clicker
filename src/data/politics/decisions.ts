import type { DecisionDef } from '@/types/game';

export const DECISIONS: DecisionDef[] = [
  {
    id: 'd_propaganda',
    name: 'Пропагандистская кампания',
    icon: '📣',
    description: 'Госmedia работают на власть: поддержка +10.',
    cost: { money: 400, influence: 20 },
    cooldownSec: 60,
    effects: { support: 10 },
  },
  {
    id: 'd_antikor',
    name: 'Антикоррупционные чистки',
    icon: '⚖️',
    description: 'Аресты взяточников: стабильность +10, поддержка −4.',
    cost: { money: 600, influence: 40 },
    cooldownSec: 90,
    effects: { stability: 10, support: -4 },
  },
  {
    id: 'd_parade',
    name: 'Военный парад',
    icon: '🎖',
    description: 'Демонстрация силы: мораль армии +12, поддержка +4.',
    cost: { money: 800, materiel: 30 },
    cooldownSec: 120,
    effects: { morale: 12, support: 4 },
  },
  {
    id: 'd_mission',
    name: 'Дипломатическая миссия',
    icon: '🤝',
    description: 'Послы во все столицы: отношение всех стран +6, влияние −30.',
    cost: { influence: 30 },
    cooldownSec: 120,
    effects: { attitudeAll: 6, influence: -30 },
  },
  {
    id: 'd_concert',
    name: 'Национальный праздник',
    icon: '🎉',
    description: 'Концерты и гуляния: поддержка +8, мораль +6.',
    cost: { money: 500 },
    cooldownSec: 90,
    effects: { support: 8, morale: 6 },
  },
];

export const DECISION_MAP: Record<string, DecisionDef> = Object.fromEntries(
  DECISIONS.map((d) => [d.id, d]),
);
