import { useShellStore } from '@/store/useShellStore';
import { sfx } from '@/services/sound';
import { MAP_VERSIONS } from '@/data/countries/rpMap';
import { resetRegionOverrides } from '@/data/countries/rpMap';

const SCALES = [
  { value: 90, label: 'Компактный' },
  { value: 100, label: 'Обычный' },
  { value: 115, label: 'Крупный' },
];

export function MenuSettingsPanel() {
  const setOverlay = useShellStore((s) => s.setOverlay);
  const settings = useShellStore((s) => s.menuSettings);
  const update = useShellStore((s) => s.updateMenuSettings);

  return (
    <div className="menu-overlay" role="dialog" aria-label="Настройки">
      <div className="menu-overlay__panel">
        <h2 className="menu-overlay__title">⚙ НАСТРОЙКИ</h2>
        <div className="menu-overlay__body">
          <section className="menu-settings__section">
            <h3>Звук</h3>
            <button
              type="button"
              className={`btn btn--sm ${settings.soundOn ? 'btn--green' : 'btn--red'}`}
              onClick={() => {
                update({ soundOn: !settings.soundOn });
                sfx('click');
              }}
            >
              {settings.soundOn ? '🔊 Звук включён' : '🔇 Звук выключен'}
            </button>
            <p className="hint">Клики, покупки и открытия меню озвучиваются короткими сигналами.</p>
          </section>

          <section className="menu-settings__section">
            <h3>Графика и анимации</h3>
            <button
              type="button"
              className={`btn btn--sm ${settings.animationsOn ? 'btn--green' : 'btn--red'}`}
              onClick={() => { update({ animationsOn: !settings.animationsOn }); sfx('click'); }}
            >
              {settings.animationsOn ? '🎞 Анимации включены' : '⏸ Анимации выключены'}
            </button>
            <p className="hint">Отключите анимации на слабых устройствах — интерфейс станет статичным.</p>
          </section>

          <section className="menu-settings__section">
            <h3>Интерфейс</h3>
            <div className="menu-settings__row">
              {SCALES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className={`btn btn--sm ${settings.uiScale === s.value ? 'btn--blue' : ''}`}
                  onClick={() => { update({ uiScale: s.value }); sfx('click'); }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <p className="hint">Масштаб текста и элементов для телефона и ПК.</p>
          </section>

          <section className="menu-settings__section">
            <h3>Версия карты мира</h3>
            <div className="menu-settings__row">
              {MAP_VERSIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`btn btn--sm ${settings.mapVersion === m.id ? 'btn--blue' : ''}`}
                  onClick={() => { update({ mapVersion: m.id }); sfx('click'); }}
                >
                  {m.historical ? '📜 ' : '🗺 '}{m.name}
                </button>
              ))}
            </div>
            <p className="hint">
              Новая карта — основной источник игры. Старая — исторический материал проекта.
            </p>
          </section>

          <section className="menu-settings__section">
            <h3>Обучающие области карты</h3>
            <button
              type="button"
              className="btn btn--sm btn--red"
              onClick={() => { resetRegionOverrides(); sfx('click'); }}
            >
              ↺ Сбросить правки областей
            </button>
            <p className="hint">Удаляет локальные правки границ, сделанные в редакторе областей.</p>
          </section>
        </div>
        <button type="button" className="btn btn--blue menu-overlay__close" onClick={() => setOverlay('none')}>
          Закрыть
        </button>
      </div>
    </div>
  );
}
