import type { ReformDef } from '@/types/game';

export const REFORMS: ReformDef[] = [
  {
    id: 'r_tax',
    name: 'Налоговая реформа',
    icon: '💰',
    description: 'Собираемость налогов: деньги +12%.',
    cost: { money: 2500, influence: 60 },
    minStability: 40,
    effects: { moneyMult: 0.12 },
  },
  {
    id: 'r_education',
    name: 'Образовательная реформа',
    icon: '🎓',
    description: 'Университеты и школы: наука +20%, поддержка +4.',
    cost: { money: 3200, influence: 80, research: 20 },
    effects: { researchMult: 0.2, supportTarget: 4 },
  },
  {
    id: 'r_antikor',
    name: 'Антикоррупционная реформа',
    icon: '⚖️',
    description: 'Прозрачные институты: стабильность +8, влияние +10%.',
    cost: { money: 4000, influence: 120 },
    minSupport: 45,
    effects: { stabilityTarget: 8, influenceMult: 0.1 },
  },
  {
    id: 'r_logistics',
    name: 'Военно-логистическая реформа',
    icon: '🚚',
    description: 'Снабжение армии +25%, содержание армии −15%.',
    cost: { money: 5000, influence: 100, materiel: 150 },
    effects: { supplyMult: 0.25, upkeepReduction: 0.15 },
  },
  {
    id: 'r_industry',
    name: 'Индустриальная реформа',
    icon: '🏭',
    description: 'Модернизация заводов: деньги +8%, материалы +15%.',
    cost: { money: 6000, influence: 140 },
    minStability: 50,
    effects: { moneyMult: 0.08, materielMult: 0.15 },
  },
  {
    id: 'r_social',
    name: 'Социальная реформа',
    icon: '🏥',
    description: 'Медицина и пенсии: поддержка +12, деньги −5%.',
    cost: { money: 4500, influence: 110 },
    effects: { supportTarget: 12, moneyMult: -0.05 },
  },
];

export const REFORM_MAP: Record<string, ReformDef> = Object.fromEntries(
  REFORMS.map((r) => [r.id, r]),
);
