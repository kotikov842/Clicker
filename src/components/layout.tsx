import type { ReactNode } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';

export interface TabDef {
  id: string;
  icon: string;
  name: string;
}

export const PRIMARY_TABS: TabDef[] = [
  { id: 'clicker', icon: '🏠', name: 'Главная' },
  { id: 'country', icon: '🏛', name: 'Страна' },
  { id: 'economy', icon: '💰', name: 'Экономика' },
  { id: 'military', icon: '🎖', name: 'Армия' },
];

export const MORE_TABS: TabDef[] = [
  { id: 'science', icon: '🔬', name: 'Наука' },
  { id: 'map', icon: '🗺', name: 'Карта' },
  { id: 'diplomacy', icon: '🤝', name: 'Дипломатия' },
  { id: 'politics', icon: '⚖', name: 'Политика' },
  { id: 'world', icon: '📰', name: 'Мир' },
  { id: 'log', icon: '📜', name: 'Журнал' },
  { id: 'settings', icon: '⚙', name: 'Настройки' },
];

export const ALL_TABS: TabDef[] = [...PRIMARY_TABS, ...MORE_TABS];

function NavButton({
  tab,
  def,
  onNavigate,
  extraClass,
}: {
  tab: string;
  def: TabDef;
  onNavigate: (id: string) => void;
  extraClass: string;
}) {
  const active = tab === def.id;
  return (
    <button
      type="button"
      className={`tabbar__btn ${extraClass}${active ? ' tabbar__btn--active' : ''}`}
      onClick={() => onNavigate(def.id)}
    >
      <span className="navbtn__icon" aria-hidden="true">{def.icon}</span>
      <span className="navbtn__label">{' '}{def.name}</span>
    </button>
  );
}

export function AppHeader({ onMenu }: { onMenu: () => void }) {
  const profile = useGameStore((s) => s.profile);
  const tickCount = useGameStore((s) => s.tickCount);
  const money = useGameStore((s) => s.resources.money);
  const rates = useGameStore(computeRates);
  const day = Math.max(1, Math.floor(tickCount / 20));

  return (
    <header className="topbar">
      <div className="topbar__stripes" aria-hidden="true" />
      <div className="topbar__inner">
        <div className="topbar__country">
          <span className="topbar__flag" aria-hidden="true">{profile.flag}</span>
          <div className="topbar__countryinfo">
            <span className="topbar__countryname">{profile.name}</span>
            <span className="topbar__date">День {day}</span>
          </div>
          <span className="topbar__brand">РПДПГ · КЛИК ДЕРЖАВЫ</span>
        </div>
        <div className="topbar__budget">
          <span className="topbar__budget-value">{formatNumber(money)} ₽</span>
          <span
            className={`topbar__budget-rate ${
              rates.moneyPerSec >= 0 ? 'topbar__budget-rate--plus' : 'topbar__budget-rate--minus'
            }`}
          >
            {formatSigned(rates.moneyPerSec)}/с
          </span>
        </div>
        <button
          type="button"
          className="btn btn--sm topbar__menubtn"
          onClick={onMenu}
          aria-label="Выйти в главное меню"
        >
          ⌂ Меню
        </button>
      </div>
    </header>
  );
}

function ResChip({
  label,
  value,
  rate,
  rateTone,
}: {
  label: string;
  value: string;
  rate?: string;
  rateTone?: 'plus' | 'minus';
}) {
  return (
    <div className="res-chip">
      <span className="res-chip__label">{label}</span>
      <span className="res-chip__value">{value}</span>
      {rate && (
        <span className={`res-chip__rate${rateTone ? ` res-chip__rate--${rateTone}` : ''}`}>
          {rate}
        </span>
      )}
    </div>
  );
}

export function ResourceBar() {
  const money = useGameStore((s) => s.resources.money);
  const influence = useGameStore((s) => s.resources.influence);
  const materiel = useGameStore((s) => s.resources.materiel);
  const research = useGameStore((s) => s.resources.research);
  const stability = useGameStore((s) => s.resources.stability);
  const support = useGameStore((s) => s.resources.support);
  const rates = useGameStore(computeRates);

  return (
    <div className="resbar">
      <ResChip
        label="Деньги ₽"
        value={formatNumber(money)}
        rate={`${formatSigned(rates.moneyPerSec)}/с`}
        rateTone={rates.moneyPerSec >= 0 ? 'plus' : 'minus'}
      />
      <ResChip
        label="Влияние ✦"
        value={formatNumber(influence)}
        rate={`${formatSigned(rates.influencePerSec)}/с`}
        rateTone="plus"
      />
      <ResChip
        label="Материалы ⚙"
        value={formatNumber(materiel)}
        rate={`${formatSigned(rates.materielPerSec)}/с`}
        rateTone="plus"
      />
      <ResChip
        label="Наука 🔬"
        value={formatNumber(research)}
        rate={`${formatSigned(rates.researchPerSec)}/с`}
        rateTone="plus"
      />
      <ResChip label="Стабильность" value={`${Math.round(stability)}%`} />
      <ResChip label="Поддержка" value={`${Math.round(support)}%`} />
    </div>
  );
}

export function BottomNavigation({
  tab,
  moreOpen,
  onNavigate,
  onToggleMore,
}: {
  tab: string;
  moreOpen: boolean;
  onNavigate: (id: string) => void;
  onToggleMore: () => void;
}) {
  return (
    <nav className="bottomnav" aria-label="Основная навигация">
      {PRIMARY_TABS.map((t) => (
        <NavButton key={t.id} tab={tab} def={t} onNavigate={onNavigate} extraClass="bottomnav__btn" />
      ))}
      <button
        type="button"
        className={`tabbar__btn bottomnav__btn${moreOpen ? ' tabbar__btn--active bottomnav__btn--active' : ''}`}
        onClick={onToggleMore}
        aria-expanded={moreOpen}
        aria-label="Дополнительное меню"
      >
        <span className="navbtn__icon" aria-hidden="true">⚙</span>
        <span className="navbtn__label">{' '}Ещё</span>
      </button>
    </nav>
  );
}

export function MoreMenu({
  open,
  tab,
  onNavigate,
}: {
  open: boolean;
  tab: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <div className={`moremenu${open ? ' moremenu--open' : ''}`} role="menu" aria-label="Дополнительные разделы">
      {MORE_TABS.map((t) => (
        <NavButton key={t.id} tab={tab} def={t} onNavigate={onNavigate} extraClass="moremenu__btn" />
      ))}
    </div>
  );
}

export function SideNavigation({
  tab,
  onNavigate,
}: {
  tab: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <nav className="sidenav" aria-label="Навигация по разделам">
      <div className="sidenav__brand">РПДПГ</div>
      {ALL_TABS.map((t) => (
        <NavButton key={t.id} tab={tab} def={t} onNavigate={onNavigate} extraClass="sidenav__btn" />
      ))}
    </nav>
  );
}

export function StatIndicator({
  label,
  value,
  tone,
}: {
  label: string;
  value: ReactNode;
  tone?: 'good' | 'bad' | 'warn';
}) {
  return (
    <div className={`stat-box${tone ? ` stat-box--${tone}` : ''}`}>
      <div className="stat-box__label">{label}</div>
      <div className="stat-box__value">{value}</div>
    </div>
  );
}
