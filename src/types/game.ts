export type ResourceKey = 'money' | 'influence' | 'stability' | 'support' | 'materiel';

export interface Cost {
  money?: number;
  influence?: number;
  materiel?: number;
}

export interface CountryDef {
  id: string;
  name: string;
  color: string;
  description: string;
  mapX: number;
  mapY: number;
  baseStrength: number;
  startingAttitude: number;
  personality: 'aggressive' | 'neutral' | 'friendly';
  tribute: number;
}

export interface CountryState {
  attitude: number;
  strength: number;
  baseStrength: number;
  atWar: boolean;
  controlled: boolean;
  ally: boolean;
  tradeDeal: boolean;
  captureProgress: number;
  cooldowns: Record<string, number>;
}

export interface UnitDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: Cost;
  power: number;
  upkeep: number;
}

export interface BuildingDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  baseCost: Cost;
  costGrowth: number;
  produces: { money?: number; influence?: number; materiel?: number };
}

export interface ClickUpgradeDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: number;
  costGrowth: number;
  powerAdd: number;
}

export interface PolicyDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: number;
  effects: {
    moneyMult?: number;
    influenceMult?: number;
    materielMult?: number;
    armyMult?: number;
    supportTarget?: number;
    stabilityTarget?: number;
  };
}

export interface EventChoiceEffects {
  money?: number;
  influence?: number;
  materiel?: number;
  stability?: number;
  support?: number;
  attitudeAll?: number;
  loseUnits?: number;
  strengthAll?: number;
}

export interface EventChoice {
  label: string;
  hint: string;
  effects: EventChoiceEffects;
}

export interface EventDef {
  id: string;
  title: string;
  text: string;
  icon: string;
  choices: EventChoice[];
}

export interface LogEntry {
  id: number;
  text: string;
  kind: 'info' | 'good' | 'bad' | 'war' | 'event';
  time: number;
}

export interface Resources {
  money: number;
  influence: number;
  materiel: number;
  stability: number;
  support: number;
}

export interface GameState {
  version: number;
  startedAt: number;
  lastTick: number;
  tickCount: number;
  totalClicks: number;
  clickPowerLevel: number;
  combo: number;
  lastClickAt: number;
  resources: Resources;
  taxRate: number;
  buildings: Record<string, number>;
  clickUpgrades: Record<string, number>;
  policies: string[];
  units: Record<string, number>;
  countries: Record<string, CountryState>;
  log: LogEntry[];
  pendingEventId: string | null;
  eventCooldown: number;
  electionTimer: number;
  crisisCount: number;
  battlesWon: number;
  battlesLost: number;
}
