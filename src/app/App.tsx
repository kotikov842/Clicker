import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useShellStore } from '@/store/useShellStore';
import { computeRates } from '@/services/economy';
import { formatSigned } from '@/services/format';
import { sfx } from '@/services/sound';
import { MainMenu } from '@/features/main-menu/MainMenu';
import { CountrySelection } from '@/features/new-game/CountrySelection';
import { NewGameSetup } from '@/features/new-game/NewGameSetup';
import { TutorialSystem } from '@/features/tutorial/TutorialSystem';
import { Dashboard } from '@/features/dashboard/Dashboard';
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
import {
  AppHeader,
  ResourceBar,
  BottomNavigation,
  MoreMenu,
  SideNavigation,
} from '@/components/layout';

function GameScreen() {
  const tab = useGameStore((s) => s.tab);
  const setTab = useGameStore((s) => s.setTab);
  const rates = useGameStore(computeRates);
  const setPhase = useShellStore((s) => s.setPhase);
  const [moreOpen, setMoreOpen] = useState(false);

  function navigate(id: string) {
    setTab(id);
    setMoreOpen(false);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <AppHeader onMenu={() => { sfx('open'); setPhase('menu'); }} />
      <ResourceBar />

      {rates.moneyPerSec < 0 && (
        <div className="deficit-banner">
          ⚠ Дефицит бюджета: {formatSigned(rates.moneyPerSec)} ₽/с. Казна сокращается!
        </div>
      )}

      <SideNavigation tab={tab} onNavigate={navigate} />

      <div
        className={`moremenu-backdrop${moreOpen ? ' moremenu-backdrop--show' : ''}`}
        onClick={() => setMoreOpen(false)}
        aria-hidden="true"
      />
      <MoreMenu open={moreOpen} tab={tab} onNavigate={navigate} />
      <BottomNavigation
        tab={tab}
        moreOpen={moreOpen}
        onNavigate={navigate}
        onToggleMore={() => setMoreOpen((v) => !v)}
      />

      <main>
        {tab === 'clicker' && <Dashboard />}
        {tab === 'country' && <CountryPanel />}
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
