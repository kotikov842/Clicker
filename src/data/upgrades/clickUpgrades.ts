import type { ClickUpgradeDef } from '@/types/game';

export const CLICK_UPGRADES: ClickUpgradeDef[] = [
  {
    id: 'leaflets',
    name: 'Листовки',
    icon: '📄',
    description: '+1 ₽ за клик.',
    cost: 30,
    costGrowth: 1.6,
    powerAdd: 1,
  },
  {
    id: 'speakers',
    name: 'Громкоговорители',
    icon: '🔊',
    description: '+4 ₽ за клик.',
    cost: 150,
    costGrowth: 1.65,
    powerAdd: 4,
  },
  {
    id: 'rallies',
    name: 'Митинги',
    icon: '🚩',
    description: '+12 ₽ за клик.',
    cost: 800,
    costGrowth: 1.7,
    powerAdd: 12,
  },
  {
    id: 'party',
    name: 'Партийная сеть',
    icon: '🤝',
    description: '+40 ₽ за клик.',
    cost: 3500,
    costGrowth: 1.75,
    powerAdd: 40,
  },
  {
    id: 'broadcast',
    name: 'Государственный эфир',
    icon: '📡',
    description: '+130 ₽ за клик.',
    cost: 15000,
    costGrowth: 1.8,
    powerAdd: 130,
  },
];

export const CLICK_UPGRADE_MAP: Record<string, ClickUpgradeDef> = Object.fromEntries(
  CLICK_UPGRADES.map((u) => [u.id, u]),
);
