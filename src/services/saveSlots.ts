// Слоты ручных сохранений в localStorage + доступ к автосохранению.

import { SAVE_KEY } from '@/data/balance/gameplay';

const SLOT_PREFIX = 'rpdcg-slot-';
const SLOT_LIST_KEY = 'rpdcg-slot-list-v1';

export interface SlotMeta {
  id: string;
  name: string;
  savedAt: number;
  playtimeSec: number;
}

interface SlotPayload {
  meta: SlotMeta;
  data: unknown;
}

function readList(): SlotMeta[] {
  try {
    const raw = localStorage.getItem(SLOT_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SlotMeta[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(list: SlotMeta[]): void {
  try {
    localStorage.setItem(SLOT_LIST_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function listSlots(): SlotMeta[] {
  return readList().sort((a, b) => b.savedAt - a.savedAt);
}

export function saveToSlot(id: string, name: string, data: unknown): SlotMeta | null {
  const startedAt = data && typeof data === 'object' && 'startedAt' in data
    ? (data as { startedAt?: number }).startedAt ?? Date.now()
    : Date.now();
  const meta: SlotMeta = {
    id,
    name: name.slice(0, 60) || 'Партия',
    savedAt: Date.now(),
    playtimeSec: Math.round((Date.now() - startedAt) / 1000),
  };
  const payload: SlotPayload = { meta, data };
  try {
    localStorage.setItem(SLOT_PREFIX + id, JSON.stringify(payload));
  } catch {
    return null;
  }
  const list = readList().filter((m) => m.id !== id);
  list.push(meta);
  writeList(list);
  return meta;
}

export function loadSlotJson(id: string): string | null {
  try {
    const raw = localStorage.getItem(SLOT_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SlotPayload;
    return JSON.stringify({ state: parsed.data, version: 1 });
  } catch {
    return null;
  }
}

export function deleteSlot(id: string): void {
  try {
    localStorage.removeItem(SLOT_PREFIX + id);
  } catch {
    // ignore
  }
  writeList(readList().filter((m) => m.id !== id));
}

export function hasAutosave(): boolean {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function autosaveJson(): string | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: unknown };
    if (!parsed || typeof parsed !== 'object') return null;
    return JSON.stringify({ state: parsed.state, version: 1 });
  } catch {
    return null;
  }
}

export function newSlotId(): string {
  return `s${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
}
