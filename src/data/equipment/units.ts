import type { UnitDef } from '@/types/game';

export const UNITS: UnitDef[] = [
  {
    id: 'infantry',
    name: 'Пехота',
    icon: '🪖',
    description: 'Основа армии. Дешёвые войска для первых боёв.',
    cost: { money: 50, materiel: 5 },
    power: 4,
    upkeep: 0.4,
  },
  {
    id: 'artillery',
    name: 'Артиллерия',
    icon: '💥',
    description: 'Тяжёлая огневая поддержка, высокая мощь.',
    cost: { money: 220, materiel: 25 },
    power: 14,
    upkeep: 1.4,
  },
  {
    id: 'armor',
    name: 'Танковые войска',
    icon: '🛡️',
    description: 'Бронетехника для прорыва обороны.',
    cost: { money: 600, materiel: 70 },
    power: 38,
    upkeep: 3.2,
  },
  {
    id: 'airforce',
    name: 'Авиация',
    icon: '✈️',
    description: 'Господство в воздухе, множит шансы в бою.',
    cost: { money: 1500, materiel: 160 },
    power: 90,
    upkeep: 7,
  },
  {
    id: 'navy',
    name: 'Флот',
    icon: '⚓',
    description: 'Нужен для захвата островных государств.',
    cost: { money: 2400, materiel: 220 },
    power: 120,
    upkeep: 9,
  },
];

export const UNIT_MAP: Record<string, UnitDef> = Object.fromEntries(
  UNITS.map((u) => [u.id, u]),
);
