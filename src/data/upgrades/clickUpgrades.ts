import type { ClickUpgradeDef } from '@/types/game';

export const CLICK_UPGRADES: ClickUpgradeDef[] = [
  {
    id: 'leaflets',
    name: 'Листовки',
    icon: '📄',
    description: 'Каждый клик приносит +1 влияния.',
    cost: 15,
    costGrowth: 1.6,
    powerAdd: 1,
  },
  {
    id: 'speakers',
    name: 'Громкоговорители',
    icon: '🔊',
    description: '+3 влияния за клик.',
    cost: 90,
    costGrowth: 1.65,
    powerAdd: 3,
  },
  {
    id: 'rallies',
    name: 'Митинги',
    icon: '🚩',
    description: '+8 влияния за клик.',
    cost: 400,
    costGrowth: 1.7,
    powerAdd: 8,
  },
  {
    id: 'party',
    name: 'Партийная сеть',
    icon: '🤝',
    description: '+25 влияния за клик.',
    cost: 1800,
    costGrowth: 1.75,
    powerAdd: 25,
  },
  {
    id: 'broadcast',
    name: 'Государственный эфир',
    icon: '📡',
    description: '+80 влияния за клик.',
    cost: 9000,
    costGrowth: 1.8,
    powerAdd: 80,
  },
];

export const CLICK_UPGRADE_MAP: Record<string, ClickUpgradeDef> = Object.fromEntries(
  CLICK_UPGRADES.map((u) => [u.id, u]),
);
