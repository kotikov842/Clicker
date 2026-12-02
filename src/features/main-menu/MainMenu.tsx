import { useMemo } from 'react';
import { useShellStore } from '@/store/useShellStore';
import { sfx } from '@/services/sound';
import { hasAutosave, listSlots } from '@/services/saveSlots';
import { MAP_VERSIONS } from '@/data/countries/rpMap';
import { AboutGame } from './AboutGame';
import { MenuSettingsPanel } from './MenuSettingsPanel';
import { SaveSelection } from './SaveSelection';

const LOGO_SRC = 'logo/IMG_20261202_155916_823.jpg';

export function MainMenu() {
  const setPhase = useShellStore((s) => s.setPhase);
  const setOverlay = useShellStore((s) => s.setOverlay);
  const overlay = useShellStore((s) => s.overlay);
  const mapVersion = useShellStore((s) => s.menuSettings.mapVersion);

  const canContinue = useMemo(() => hasAutosave() || listSlots().length > 0, [overlay]);

  const bg = MAP_VERSIONS.find((m) => m.id === mapVersion) ?? MAP_VERSIONS[0]!;

  return (
    <div className="menu">
      <div className="menu__bg" aria-hidden="true">
        <img src={bg.src} alt="" className="menu__bg-img" />
        <div className="menu__bg-shade" />
        <div className="menu__stripes" />
      </div>

      <div className="menu__content">
        <img src={LOGO_SRC} alt="Логотип РПДПГ" className="menu__logo" />
        <h1 className="menu__title">
          <span className="menu__title-main">РПДПГ</span>
          <span className="menu__title-sub">КЛИК ДЕРЖАВЫ</span>
        </h1>
        <p className="menu__tagline">Политико-экономическая стратегия · версия 1.2</p>

        <div className="menu__buttons">
          <button type="button" className="menu-btn menu-btn--green" onClick={() => { sfx('open'); setPhase('selection'); }}>
            🆕 НОВАЯ ИГРА
          </button>
          <button
            type="button"
            className="menu-btn menu-btn--blue"
            disabled={!canContinue}
            onClick={() => { if (canContinue) { sfx('open'); setPhase('game'); } }}
          >
            ▶ ПРОДОЛЖИТЬ
          </button>
          <button
            type="button"
            className="menu-btn menu-btn--yellow"
            disabled={!canContinue}
            onClick={() => { if (canContinue) { sfx('open'); setOverlay('saves'); } }}
          >
            📂 ЗАГРУЗИТЬ ИГРУ
          </button>
          <button type="button" className="menu-btn menu-btn--sky" onClick={() => { sfx('open'); setOverlay('settings'); }}>
            ⚙ НАСТРОЙКИ
          </button>
          <button type="button" className="menu-btn menu-btn--red" onClick={() => { sfx('open'); setOverlay('about'); }}>
            ℹ ОБ ИГРЕ
          </button>
        </div>

        <p className="menu__footnote">Управляйте государством, развивайте экономику, армию и дипломатию.</p>
      </div>

      {overlay === 'about' && <AboutGame />}
      {overlay === 'settings' && <MenuSettingsPanel />}
      {overlay === 'saves' && <SaveSelection />}
    </div>
  );
}
