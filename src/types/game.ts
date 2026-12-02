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
  // Данные для карточки государства. Неизвестные поля остаются undefined
  // и показываются в интерфейсе как «не указано» — ничего не выдумываем.
  capital?: string;
  gdp?: number;
  budget?: number;
  governmentForm?: string;
  economyType?: string;
  flagEmoji?: string;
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
  sanctionsOnPlayer: boolean;
  sanctionedByPlayer: boolean;
  warWith: string | null;
  aiLevel: number;
  aiWarTicks: number;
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

export interface GovernmentDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  switchCost: Cost;
  effects: {
    moneyMult?: number;
    influenceMult?: number;
    researchMult?: number;
    armyMult?: number;
    supportTarget?: number;
    stabilityTarget?: number;
  };
}

export interface ReformDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: Cost;
  minSupport?: number;
  minStability?: number;
  effects: {
    moneyMult?: number;
    influenceMult?: number;
    materielMult?: number;
    researchMult?: number;
    armyMult?: number;
    supplyMult?: number;
    upkeepReduction?: number;
    supportTarget?: number;
    stabilityTarget?: number;
  };
}

export interface DecisionDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: Cost;
  cooldownSec: number;
  effects: {
    support?: number;
    stability?: number;
    morale?: number;
    attitudeAll?: number;
    influence?: number;
  };
}

export type NewsKind = 'war' | 'alliance' | 'politics' | 'economy' | 'territory' | 'discovery' | 'sanctions';

export interface NewsEntry {
  id: number;
  text: string;
  kind: NewsKind;
  time: number;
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
  morale?: number;
  attitudeAll?: number;
  loseUnits?: number;
  strengthAll?: number;
  industryProgress?: number;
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
  government: string;
  reforms: string[];
  decisionCooldowns: Record<string, number>;
  morale: number;
  news: NewsEntry[];
  settings: SaveSettings;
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
  // Настройки новой партии (влияют на симуляцию, сохраняются вместе с игрой)
  difficulty: string;
  scenarioId: string;
  gameSpeed: number;
  savesCount: number;
}

export interface UiState {
  tab: string;
  selectedCountry: string | null;
}

export interface SaveSettings {
  autosaveOn: boolean;
}
