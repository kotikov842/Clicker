export type ResourceKey = 'money' | 'influence' | 'materiel' | 'research' | 'stability' | 'support';

export interface Cost {
  money?: number;
  influence?: number;
  materiel?: number;
  research?: number;
}

export interface StateProfile {
  name: string;
  flag: string;
  territory: number;
  population: number;
}

export interface Bond {
  id: number;
  amount: number;
  maturesAt: number;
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
  territory: number;
  population: number;
}

export interface CountryState {
  attitude: number;
  strength: number;
  baseStrength: number;
  atWar: boolean;
  controlled: boolean;
  ally: boolean;
  tradeDeal: boolean;
  treaty: boolean;
  captureProgress: number;
  cooldowns: Record<string, number>;
}

export interface BuildingDef {
  id: string;
  category: string;
  name: string;
  icon: string;
  description: string;
  baseCost: Cost;
  costGrowth: number;
  produces: { money?: number; influence?: number; research?: number; materiel?: number };
  industryProgress: number;
}

export interface UnitDef {
  id: string;
  category: string;
  name: string;
  icon: string;
  description: string;
  cost: Cost;
  costGrowth: number;
  power: number;
  defense: number;
  supply: number;
  upkeep: number;
}

export interface UnitState {
  count: number;
  level: number;
}

export interface TechDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: Cost;
  requires: string[];
  effects: {
    moneyMult?: number;
    influenceMult?: number;
    materielMult?: number;
    researchMult?: number;
    armyMult?: number;
    defenseMult?: number;
    clickMult?: number;
    supportTarget?: number;
    stabilityTarget?: number;
  };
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
  research?: number;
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
  research: number;
  stability: number;
  support: number;
}

export interface GameState {
  version: number;
  startedAt: number;
  lastTick: number;
  tickCount: number;
  totalClicks: number;
  combo: number;
  lastClickAt: number;
  profile: StateProfile;
  resources: Resources;
  taxRate: number;
  industryProgress: number;
  buildings: Record<string, number>;
  clickUpgrades: Record<string, number>;
  policies: string[];
  techs: string[];
  units: Record<string, UnitState>;
  countries: Record<string, CountryState>;
  bonds: Bond[];
  marketPrice: number;
  log: LogEntry[];
  pendingEventId: string | null;
  eventCooldown: number;
  electionTimer: number;
  crisisCount: number;
  battlesWon: number;
  battlesLost: number;
}

export interface UiState {
  tab: string;
  selectedCountry: string | null;
}
