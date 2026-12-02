import { useState } from 'react';
import { useShellStore } from '@/store/useShellStore';
import { useGameStore } from '@/store/useGameStore';
import { sfx } from '@/services/sound';
import {
  autosaveJson,
  deleteSlot,
  hasAutosave,
  listSlots,
  loadSlotJson,
} from '@/services/saveSlots';

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString('ru-RU');
}

export function SaveSelection() {
  const setOverlay = useShellStore((s) => s.setOverlay);
  const setPhase = useShellStore((s) => s.setPhase);
  const importSave = useGameStore((s) => s.importSave);
  const profileName = useGameStore((s) => s.profile.name);
  const [slots, setSlots] = useState(() => listSlots());
  const [error, setError] = useState('');

  function load(json: string | null, label: string) {
    if (!json) {
      setError('Сохранение повреждено или недоступно.');
      return;
    }
    if (importSave(json)) {
      sfx('open');
      setPhase('game');
    } else {
      setError(`Не удалось загрузить: ${label}`);
    }
  }

  return (
    <div className="menu-overlay" role="dialog" aria-label="Загрузить игру">
      <div className="menu-overlay__panel">
        <h2 className="menu-overlay__title">📂 ЗАГРУЗИТЬ ИГРУ</h2>
        <div className="menu-overlay__body">
          {error && <div className="deficit-banner">{error}</div>}

          {hasAutosave() && (
            <div className="save-row">
              <div className="save-row__info">
                <b>💾 Последнее автосохранение</b>
                <span className="hint">{profileName} · текущая партия</span>
              </div>
              <button
                type="button"
                className="btn btn--green btn--sm"
                onClick={() => load(autosaveJson(), 'автосохранение')}
              >
                Загрузить
              </button>
            </div>
          )}

          {slots.length === 0 && !hasAutosave() && (
            <p className="hint">Сохранений пока нет. Начните новую игру — прогресс сохраняется автоматически.</p>
          )}

          {slots.map((slot) => (
            <div key={slot.id} className="save-row">
              <div className="save-row__info">
                <b>{slot.name}</b>
                <span className="hint">
                  {formatDate(slot.savedAt)} · в игре {Math.round(slot.playtimeSec / 60)} мин
                </span>
              </div>
              <div className="save-row__actions">
                <button
                  type="button"
                  className="btn btn--green btn--sm"
                  onClick={() => load(loadSlotJson(slot.id), slot.name)}
                >
                  Загрузить
                </button>
                <button
                  type="button"
                  className="btn btn--red btn--sm"
                  onClick={() => {
                    deleteSlot(slot.id);
                    setSlots(listSlots());
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}

          <p className="hint">
            Новые слоты создаются в игре: Настройки → «Сохранить в слот».
          </p>
        </div>
        <button type="button" className="btn btn--blue menu-overlay__close" onClick={() => setOverlay('none')}>
          Назад
        </button>
      </div>
    </div>
  );
}
