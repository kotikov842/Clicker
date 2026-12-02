// Конфигурация интерактивной карты мира РПДПГ.
//
// ИСТОЧНИКИ (файлы пользователя, public/logo/):
//  - новая политическая карта  IMG_20261202_160950_014.png — основной источник;
//  - старая карта              IMG_20261202_160557_424.jpg — исторический материал;
//  - версия без надписей       IMG_20261202_161212_428.jpg — резерв для слоя областей.
//
// ВАЖНО: названия государств взяты с новой политической карты
// (КОСТО-РИКА, ЛИМАНСК, РИГА, ЛАУРА, АСТА). Привязка «имя с карты ↔
// игровое государство (id)» и координаты областей — ПРИБЛИЗИТЕЛЬНЫЕ
// РЕДАКТИРУЕМЫЕ ТЕСТОВЫЕ ДАННЫЕ. Их можно уточнить:
//  1) через редактор областей на экране выбора страны (правки сохраняются
//     в localStorage и применяются поверх этого конфига);
//  2) правкой этого файла (poly — полигон в процентах 0..100 по ширине
//     и 0..56.25 по высоте карты 16:9).
// Новые государства добавляются одним элементом в RP_MAP_COUNTRIES
// (id должен существовать в countries.ts либо быть добавлен туда же).

export interface MapVersionDef {
  id: 'new' | 'old';
  name: string;
  src: string;
  historical: boolean;
}

export const MAP_VERSIONS: MapVersionDef[] = [
  {
    id: 'new',
    name: 'Новая политическая карта',
    src: 'logo/IMG_20261202_160950_014.png',
    historical: false,
  },
  {
    id: 'old',
    name: 'Старая карта мира',
    src: 'logo/IMG_20261202_160557_424.jpg',
    historical: true,
  },
];

export const MAP_BACKUP_SRC = 'logo/IMG_20261202_161212_428.jpg';

export const MAP_VIEW_W = 100;
export const MAP_VIEW_H = 56.25;

export interface MapRegionDef {
  id: string;
  name: string;
  flag: string;
  flagColors: string[];
  poly: number[][];
  labelX: number;
  labelY: number;
}

export const RP_MAP_COUNTRIES: MapRegionDef[] = [
  {
    id: 'vestonia',
    name: 'Косто-Рика',
    flag: '⬜',
    flagColors: ['#f5f5f5', '#2f7de1'],
    poly: [[2, 6], [22, 5], [23, 26], [12, 32], [3, 28]],
    labelX: 12,
    labelY: 16,
  },
  {
    id: 'litora',
    name: 'Лиманск',
    flag: '🟦',
    flagColors: ['#58b7ff', '#123a7a'],
    poly: [[25, 7], [39, 6], [41, 24], [30, 30], [24, 24]],
    labelX: 32,
    labelY: 16,
  },
  {
    id: 'norgrad',
    name: 'Рига',
    flag: '🟥',
    flagColors: ['#d81f2a', '#7a0c14'],
    poly: [[43, 4], [62, 4], [64, 24], [52, 30], [43, 22]],
    labelX: 53,
    labelY: 15,
  },
  {
    id: 'meridia',
    name: 'Лаура',
    flag: '🟨',
    flagColors: ['#ffd21e', '#b8860b'],
    poly: [[66, 7], [78, 6], [80, 28], [70, 33], [65, 24]],
    labelX: 72,
    labelY: 17,
  },
  {
    id: 'gornia',
    name: 'Аста',
    flag: '🟩',
    flagColors: ['#21a038', '#0d5c1d'],
    poly: [[82, 6], [95, 5], [97, 30], [88, 36], [81, 28]],
    labelX: 89,
    labelY: 18,
  },
];

const OVERRIDES_KEY = 'rpdcg-region-overrides-v1';

interface RegionOverride {
  poly?: number[][];
  labelX?: number;
  labelY?: number;
}

function readOverrides(): Record<string, RegionOverride> {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, RegionOverride>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getMapRegions(): MapRegionDef[] {
  const overrides = readOverrides();
  return RP_MAP_COUNTRIES.map((r) => {
    const o = overrides[r.id];
    if (!o) return r;
    return {
      ...r,
      poly: o.poly ?? r.poly,
      labelX: o.labelX ?? r.labelX,
      labelY: o.labelY ?? r.labelY,
    };
  });
}

export function saveRegionOverride(id: string, patch: RegionOverride): void {
  const overrides = readOverrides();
  overrides[id] = { ...overrides[id], ...patch };
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // localStorage недоступен — правки живут до перезагрузки
  }
}

export function resetRegionOverrides(): void {
  try {
    localStorage.removeItem(OVERRIDES_KEY);
  } catch {
    // игнорируем
  }
}

export function regionsConfigJson(): string {
  return JSON.stringify(getMapRegions(), null, 2);
}

export function polygonCenter(poly: number[][]): { x: number; y: number } {
  const n = poly.length || 1;
  const x = poly.reduce((s, p) => s + (p[0] ?? 0), 0) / n;
  const y = poly.reduce((s, p) => s + (p[1] ?? 0), 0) / n;
  return { x, y };
}
