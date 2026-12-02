import { useRef } from 'react';
import { SAVE_VERSION } from '@/data/balance/gameplay';
import { makeSaveData } from '@/store/useGameStore';
import { formatNumber, formatTime } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { useShellStore } from '@/store/useShellStore';
import { newSlotId, saveToSlot } from '@/services/saveSlots';
import { sfx } from '@/services/sound';
import { Panel, Switch } from '@/components/ui';

export function SettingsPanel() {
  const settings = useGameStore((s) => s.settings);
  const toggleAutosave = useGameStore((s) => s.toggleAutosave);
  const manualSave = useGameStore((s) => s.manualSave);
  const exportSave = useGameStore((s) => s.exportSave);
  const importSave = useGameStore((s) => s.importSave);
  const resetGame = useGameStore((s) => s.resetGame);
  const getState = useGameStore.getState;
  const setPhase = useShellStore((s) => s.setPhase);
  const resetTutorialProgress = useShellStore((s) => s.resetTutorialProgress);

  const startedAt = useGameStore((s) => s.startedAt);
  const totalClicks = useGameStore((s) => s.totalClicks);
  const battlesWon = useGameStore((s) => s.battlesWon);
  const battlesLost = useGameStore((s) => s.battlesLost);
  const crisisCount = useGameStore((s) => s.crisisCount);
  const profile = useGameStore((s) => s.profile);
  const techs = useGameStore((s) => s.techs);

  const fileRef = useRef<HTMLInputElement>(null);

  const playtimeSec = Math.round((Date.now() - startedAt) / 1000);

  const handleSaveToSlot = () => {
    const meta = saveToSlot(newSlotId(), profile.name, makeSaveData(getState()));
    if (meta) {
      sfx('buy');
      useGameStore.getState().addLog('💾 Партия сохранена в слот.', 'good');
    } else {
      useGameStore.getState().addLog('Не удалось сохранить в слот.', 'bad');
    }
  };

  const handleExport = () => {
    const blob = new Blob([exportSave()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rpdcg-save-v${SAVE_VERSION}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const ok = importSave(text);
    if (!ok) {
      useGameStore.getState().addLog('Файл сохранения повреждён или имеет неподдерживаемую версию.', 'bad');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Сохранение" tag={`формат v${SAVE_VERSION}`} tone="blue">
        <div className="card-grid">
          <div className="card">
            <div className="card__head">
              <div className="card__name" style={{ flex: 1 }}>Автосохранение</div>
              <Switch on={settings.autosaveOn} onToggle={toggleAutosave} label="Автосохранение" />
            </div>
            <div className="card__desc">
              Прогресс сохраняется в браузере автоматически. Отключите, если хотите играть без записи.
            </div>
          </div>
          <div className="card">
            <div className="card__name">Ручное сохранение</div>
            <div className="card__desc">Записать текущее состояние прямо сейчас.</div>
            <div className="card__row">
              <button type="button" className="btn btn--green btn--sm" onClick={manualSave} data-tut="save-btn">
                💾 Сохранить сейчас
              </button>
              <button type="button" className="btn btn--sky btn--sm" onClick={handleSaveToSlot}>
                🗂 Сохранить в слот
              </button>
            </div>
          </div>
          <div className="card">
            <div className="card__name">Экспорт / импорт</div>
            <div className="card__desc">Сохраните файл с прогрессом или загрузите его на другом устройстве.</div>
            <div className="card__row">
              <button type="button" className="btn btn--sky btn--sm" onClick={handleExport}>
                ⬇ Экспорт в файл
              </button>
              <button type="button" className="btn btn--sm" onClick={() => fileRef.current?.click()}>
                ⬆ Импорт из файла
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImportFile(f);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Статистика правления" tag={profile.flag} tone="green">
        <div className="card-grid">
          <div className="card">
            <div className="card__name">Время игры</div>
            <div className="card__meta">{formatTime(playtimeSec)}</div>
          </div>
          <div className="card">
            <div className="card__name">Нажатий КЛИК</div>
            <div className="card__meta">{formatNumber(totalClicks)}</div>
          </div>
          <div className="card">
            <div className="card__name">Битвы</div>
            <div className="card__meta">Побед: {battlesWon} · Поражений: {battlesLost}</div>
          </div>
          <div className="card">
            <div className="card__name">Кризисов пережито</div>
            <div className="card__meta">{crisisCount}</div>
          </div>
          <div className="card">
            <div className="card__name">Технологий внедрено</div>
            <div className="card__meta">{techs.length}</div>
          </div>
          <div className="card">
            <div className="card__name">Версия формата сохранения</div>
            <div className="card__meta">v{SAVE_VERSION} (localStorage)</div>
          </div>
        </div>
      </Panel>

      <Panel title="Обучение и меню" tag="помощь" tone="yellow">
        <div className="card__row">
          <button
            type="button"
            className="btn btn--blue btn--sm"
            onClick={() => {
              resetTutorialProgress();
              useGameStore.getState().setTab('country');
            }}
          >
            🎓 Пройти обучение заново
          </button>
          <button type="button" className="btn btn--sm" onClick={() => { sfx('open'); setPhase('menu'); }}>
            ⌂ Выйти в главное меню
          </button>
        </div>
        <div className="card__desc">
          Обучение объясняет игру через действия. Выход в меню не сбрасывает партию — продолжите через «Продолжить».
        </div>
      </Panel>

      <Panel title="Новая игра" tag="сброс" tone="red">
        <div className="danger-zone">
          <button
            type="button"
            className="btn btn--red btn--sm"
            onClick={() => {
              if (window.confirm('Начать заново? Весь прогресс будет удалён.')) {
                resetGame();
              }
            }}
          >
            🗑 Сбросить и начать заново
          </button>
        </div>
      </Panel>
    </div>
  );
}
