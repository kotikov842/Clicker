import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';
import { ClickerPanel } from '@/features/clicker/ClickerPanel';
import { EconomyPanel } from '@/features/economy/EconomyPanel';
import { MilitaryPanel } from '@/features/military/MilitaryPanel';
import { DiplomacyPanel } from '@/features/diplomacy/DiplomacyPanel';
import { PoliticsPanel } from '@/features/politics/PoliticsPanel';
import { MapPanel } from '@/features/world-map/WorldMap';
import { EventModal } from '@/features/events/EventModal';
import { LogPanel } from '@/features/events/LogPanel';
import { ToastStack } from '@/features/events/ToastStack';

const TABS = [
  { id: 'clicker', label: '🏛 Власть' },
  { id: 'economy', label: '💰 Экономика' },
  { id: 'map', label: '🗺 Карта' },
  { id: 'military', label: '🎖 Армия' },
  { id: 'diplomacy', label: '🤝 Дипломатия' },
  { id: 'politics', label: '⚖ Политика' },
  { id: 'log', label: '📜 Журнал' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function App() {
  const [tab, setTab] = useState<TabId>('clicker');
  const tick = useGameStore((s) => s.tick);

  const money = useGameStore((s) => s.resources.money);
  const influence = useGameStore((s) => s.resources.influence);
  const materiel = useGameStore((s) => s.resources.materiel);
  const stability = useGameStore((s) => s.resources.stability);
  const support = useGameStore((s) => s.resources.support);
  const rates = useGameStore(computeRates);

  useEffect(() => {
    const interval = window.setInterval(() => tick(), 500);
    return () => window.clearInterval(interval);
  }, [tick]);

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="topbar__title">
          <img src="/logo/logo.svg" alt="РПДПГ" />
          РПДПГ
        </h1>
        <div className="hint" style={{ color: 'var(--sky-light)', textAlign: 'right' }}>
          Политическая стратегия-кликер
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
          <span className="res-chip__label">Стабильность</span>
          <span className="res-chip__value">{Math.round(stability)}%</span>
        </div>
        <div className="res-chip">
          <span className="res-chip__label">Поддержка</span>
          <span className="res-chip__value">{Math.round(support)}%</span>
        </div>
      </div>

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
        {tab === 'clicker' && <ClickerPanel />}
        {tab === 'economy' && <EconomyPanel />}
        {tab === 'map' && <MapPanel />}
        {tab === 'military' && <MilitaryPanel />}
        {tab === 'diplomacy' && <DiplomacyPanel />}
        {tab === 'politics' && <PoliticsPanel />}
        {tab === 'log' && <LogPanel />}
      </main>

      <EventModal />
      <ToastStack />
    </div>
  );
}
