import type { PolicyDef } from '@/types/game';

export const POLICIES: PolicyDef[] = [
  {
    id: 'militaryReform',
    name: 'Военная реформа',
    icon: '🎖️',
    description: 'Мощь армии +25%, доход денег −10%.',
    cost: 150,
    effects: { armyMult: 0.25, moneyMult: -0.1 },
  },
  {
    id: 'socialPrograms',
    name: 'Социальные программы',
    icon: '🏥',
    description: 'Поддержка +12, стабильность +8, доход −15%.',
    cost: 200,
    effects: { supportTarget: 12, stabilityTarget: 8, moneyMult: -0.15 },
  },
  {
    id: 'freePress',
    name: 'Свободная пресса',
    icon: '📰',
    description: 'Влияние +20%, поддержка +8, стабильность −6.',
    cost: 250,
    effects: { influenceMult: 0.2, supportTarget: 8, stabilityTarget: -6 },
  },
  {
    id: 'stateCapitalism',
    name: 'Госкапитализм',
    icon: '🏛️',
    description: 'Деньги +25%, материалы +10%, поддержка −10.',
    cost: 300,
    effects: { moneyMult: 0.25, materielMult: 0.1, supportTarget: -10 },
  },
  {
    id: 'mobilization',
    name: 'Всеобщая мобилизация',
    icon: '🪖',
    description: 'Мощь армии +40%, материалы +20%, поддержка −15, доход −20%.',
    cost: 400,
    effects: { armyMult: 0.4, materielMult: 0.2, supportTarget: -15, moneyMult: -0.2 },
  },
  {
    id: 'diplomacySchool',
    name: 'Школа дипломатии',
    icon: '🕊️',
    description: 'Влияние +30%, деньги −5%, стабильность +4.',
    cost: 350,
    effects: { influenceMult: 0.3, moneyMult: -0.05, stabilityTarget: 4 },
  },
];

export const POLICY_MAP: Record<string, PolicyDef> = Object.fromEntries(
  POLICIES.map((p) => [p.id, p]),
);
