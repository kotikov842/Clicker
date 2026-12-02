import { useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useShellStore } from '@/store/useShellStore';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';
import { sfx } from '@/services/sound';
import { MainMenu } from '@/features/main-menu/MainMenu';
import { CountrySelection } from '@/features/new-game/CountrySelection';
import { NewGameSetup } from '@/features/new-game/NewGameSetup';
import { TutorialSystem } from '@/features/tutorial/TutorialSystem';
import { ClickerPanel } from '@/features/clicker/ClickerPanel';
import { EconomyPanel } from '@/features/economy/EconomyPanel';
import { SciencePanel } from '@/features/science/SciencePanel';
import { CountryPanel } from '@/features/country/CountryPanel';
import { MilitaryPanel } from '@/features/military/MilitaryPanel';
import { DiplomacyPanel } from '@/features/diplomacy/DiplomacyPanel';
import { PoliticsPanel } from '@/features/politics/PoliticsPanel';
import { WorldPanel } from '@/features/world/WorldPanel';
import { SettingsPanel } from '@/features/settings/SettingsPanel';
import { MapPanel } from '@/features/world-map/WorldMap';
import { EventModal } from '@/features/events/EventModal';
import { LogPanel } from '@/features/events/LogPanel';
import { ToastStack } from '@/features/events/ToastStack';

const TABS = [
  { id: 'country', label: '🏛 Страна' },
  { id: 'clicker', label: '🖱 Власть' },
  { id: 'economy', label: '💰 Экономика' },
  { id: 'science', label: '🔬 Наука' },
  { id: 'military', label: '🎖 Армия' },
  { id: 'map', label: '🗺 Карта' },
  { id: 'diplomacy', label: '🤝 Дипломатия' },
  { id: 'politics', label: '⚖ Политика' },
  { id: 'world', label: '📰 Мир' },
  { id: 'log', label: '📜 Журнал' },
  { id: 'settings', label: '⚙ Настройки' },
] as const;

function GameScreen() {
  const tab = useGameStore((s) => s.tab);
  const setTab = useGameStore((s) => s.setTab);
  const profile = useGameStore((s) => s.profile);
  const setPhase = useShellStore((s) => s.setPhase);

  const money = useGameStore((s) => s.resources.money);
  const influence = useGameStore((s) => s.resources.influence);
  const materiel = useGameStore((s) => s.resources.materiel);
  const research = useGameStore((s) => s.resources.research);
  const stability = useGameStore((s) => s.resources.stability);
  const support = useGameStore((s) => s.resources.support);
  const rates = useGameStore(computeRates);

  return (
    <>
      <header className="topbar">
        <div className="topbar__stripes" aria-hidden="true" />
        <div className="topbar__inner">
          <h1 className="topbar__title">
            <img src="logo/logo.svg" alt="РПДПГ" />
            <span className="topbar__name">КЛИК ДЕРЖАВЫ</span>
            <span className="topbar__sub">РПДПГ · {profile.flag} {profile.name}</span>
          </h1>
          <div className="topbar__right">
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => { sfx('open'); setPhase('menu'); }}
              aria-label="Выйти в главное меню"
            >
              ⌂ Меню
            </button>
            <div className="hint" style={{ color: 'var(--sky-light)', textAlign: 'right' }}>
              Политико-экономическая стратегия
            </div>
          </div>
        </div>
      </header>

      <div className="resbar">
        <div className="res-chip">
          <span className="res-chip__label">Деньги ₽</span>
          <span className="res-chip__value">{formatNumber(money)}</span>
          <span className={`res-chip__rate ${rates.moneyPerSec >= 0 ? 'res-chip__rate--plus' : 'res-chip__rate--minus'}`}>
            {formatSigned(rates.moneyPerSec)}/с
          </span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Влияние ✦</span>
          <span className="res-chip__value">{formatNumber(influence)}</span>
          <span className="res-chip__rate res-chip__rate--plus">{formatSigned(rates.influencePerSec)}/с</span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Материалы ⚙</span>
          <span className="res-chip__value">{formatNumber(materiel)}</span>
          <span className="res-chip__rate res-chip__rate--plus">{formatSigned(rates.materielPerSec)}/с</span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Наука 🔬</span>
          <span className="res-chip__value">{formatNumber(research)}</span>
          <span className="res-chip__rate res-chip__rate--plus">{formatSigned(rates.researchPerSec)}/с</span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Стабильность</span>
          <span className="res-chip__value">{Math.round(stability)}%</span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Поддержка</span>
          <span className="res-chip__value">{Math.round(support)}%</span>
        </div>
      </div>

      {rates.moneyPerSec < 0 && (
        <div className="deficit-banner">
          ⚠ Дефицит бюджета: {formatSigned(rates.moneyPerSec)} ₽/с. Казна сокращается!
        </div>
      )}

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tabbar__btn${tab === t.id ? ' tabbar__btn--active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'country' && <CountryPanel />}
        {tab === 'clicker' && <ClickerPanel />}
        {tab === 'economy' && <EconomyPanel />}
        {tab === 'science' && <SciencePanel />}
        {tab === 'military' && <MilitaryPanel />}
        {tab === 'map' && <MapPanel />}
        {tab === 'diplomacy' && <DiplomacyPanel />}
        {tab === 'politics' && <PoliticsPanel />}
        {tab === 'world' && <WorldPanel />}
        {tab === 'log' && <LogPanel />}
        {tab === 'settings' && <SettingsPanel />}
      </main>

      <EventModal />
      <ToastStack />
      <TutorialSystem />
    </>
  );
}

export function App() {
  const phase = useShellStore((s) => s.phase);
  const animationsOn = useShellStore((s) => s.menuSettings.animationsOn);
  const uiScale = useShellStore((s) => s.menuSettings.uiScale);

  useEffect(() => {
    const tick = useGameStore.getState().tick;
    if (phase !== 'game') return;
    const interval = window.setInterval(() => tick(), 500);
    return () => window.clearInterval(interval);
  }, [phase]);

  return (
    <div
      className={`app-shell${animationsOn ? '' : ' no-anim'}`}
      style={{ fontSize: `${uiScale}%` }}
    >
      {phase === 'menu' && <MainMenu />}
      {phase === 'selection' && <CountrySelection />}
      {phase === 'setup' && <NewGameSetup />}
      {phase === 'game' && <div className="app"><GameScreen /></div>}
    </div>
  );
}
