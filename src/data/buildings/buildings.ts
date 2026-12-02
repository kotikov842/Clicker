import type { BuildingDef } from '@/types/game';

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'office',
    name: 'Агитационный офис',
    icon: '📢',
    description: 'Штаб агитации: немного денег и влияния.',
    baseCost: { money: 60 },
    costGrowth: 1.15,
    produces: { money: 0.6, influence: 0.1 },
  },
  {
    id: 'factory',
    name: 'Завод',
    icon: '🏭',
    description: 'Производит деньги и материалы для армии.',
    baseCost: { money: 250 },
    costGrowth: 1.17,
    produces: { money: 2.2, materiel: 0.5 },
  },
  {
    id: 'media',
    name: 'Медиахолдинг',
    icon: '📺',
    description: 'Усиливает пропаганду: влияние в секунду.',
    baseCost: { money: 500, influence: 30 },
    costGrowth: 1.2,
    produces: { money: 1.2, influence: 0.55 },
  },
  {
    id: 'mine',
    name: 'Рудник',
    icon: '⛏️',
    description: 'Добывает материалы для военного производства.',
    baseCost: { money: 700, influence: 45 },
    costGrowth: 1.22,
    produces: { money: 1, materiel: 1.4 },
  },
  {
    id: 'bank',
    name: 'Госбанк',
    icon: '🏦',
    description: 'Финансовый центр: крупный доход деньгами.',
    baseCost: { money: 3000, influence: 120 },
    costGrowth: 1.25,
    produces: { money: 12 },
  },
  {
    id: 'academy',
    name: 'Политическая академия',
    icon: '🎓',
    description: 'Готовит кадровых политиков: много влияния.',
    baseCost: { money: 6000, influence: 300 },
    costGrowth: 1.3,
    produces: { influence: 3.2 },
  },
];

export const BUILDING_MAP: Record<string, BuildingDef> = Object.fromEntries(
  BUILDINGS.map((b) => [b.id, b]),
);
