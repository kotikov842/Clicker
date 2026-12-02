import { useRef, useState } from 'react';
import { CLICK_UPGRADES } from '@/data/upgrades/clickUpgrades';
import { formatNumber, formatSigned, formatTime } from '@/services/format';
import { computeRates } from '@/services/economy';
import { sfx } from '@/services/sound';
import { useGameStore } from '@/store/useGameStore';
import { Panel } from '@/components/ui';
import { StatIndicator } from '@/components/layout';

interface FloatGain {
  id: number;
  x: number;
  y: number;
  value: number;
}

let floatId = 1;

const KIND_LABEL: Record<string, string> = {
  war: 'война',
  alliance: 'союз',
  territory: 'территория',
  economy: 'экономика',
  discovery: 'наука',
  sanctions: 'санкции',
  politics: 'политика',
  info: 'инфо',
  event: 'событие',
};

export function Dashboard() {
  const resources = useGameStore((s) => s.resources);
  const profile = useGameStore((s) => s.profile);
  const news = useGameStore((s) => s.news);
  const clickUpgrades = useGameStore((s) => s.clickUpgrades);
  const combo = useGameStore((s) => s.combo);
  const totalClicks = useGameStore((s) => s.totalClicks);
  const rates = useGameStore(computeRates);
  const doClick = useGameStore((s) => s.doClick);
  const buyClickUpgrade = useGameStore((s) => s.buyClickUpgrade);
  const clickUpgradeCost = useGameStore((s) => s.clickUpgradeCost);

  const [floats, setFloats] = useState<FloatGain[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    sfx('click');
    const gain = doClick();
    const rect = wrapRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : 0;
    const y = rect ? e.clientY - rect.top : 0;
    const f: FloatGain = { id: floatId++, x, y, value: gain };
    setFloats((prev) => [...prev.slice(-8), f]);
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((p) => p.id !== f.id));
    }, 900);
  }

  const recentNews = news.slice(0, 4);

  return (
    <div className="dash">
      <div className="dash__top">
        <section className="dash__budget">
          <span className="dash__budget-label">Государственный бюджет</span>
          <span className="dash__budget-value">{formatNumber(resources.money)} ₽</span>
          <span
            className={`dash__budget-rate ${
              rates.moneyPerSec >= 0 ? 'dash__budget-rate--plus' : 'dash__budget-rate--minus'
            }`}
          >
            {formatSigned(rates.moneyPerSec)} ₽/с · доход {formatNumber(rates.incomeTotal)} · расходы{' '}
            {formatNumber(rates.expensesTotal)}
          </span>
          <div className="dash__budget-row">
            <span>🏭 Промышленность: ур. {rates.industryLevel}</span>
            <span>🎖 Военная мощь: {formatNumber(rates.armyPower)}</span>
            <span>🔬 Технологии: ур. {rates.techLevel}</span>
          </div>
        </section>

        <section className="dash__clicker">
          <div className="clicker" ref={wrapRef}>
            <button type="button" className="click-btn" onClick={handleClick} data-tut="click-btn">
              <span className="click-btn__emblem">🌍</span>
              <span className="click-btn__label">КЛИК</span>
              <span className="click-btn__gain">+{formatNumber(rates.clickPower)} ₽</span>
            </button>
            {combo > 0 && (
              <div className="combo-badge">🔥 Комбо ×{(1 + combo * 0.04).toFixed(2)}</div>
            )}
            {floats.map((f) => (
              <span key={f.id} className="float-gain" style={{ left: f.x - 10, top: f.y - 20 }}>
                +{formatNumber(f.value)}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="stat-strip">
        <StatIndicator label="Промышленность" value={`ур. ${rates.industryLevel}`} />
        <StatIndicator label="Военная мощь" value={formatNumber(rates.armyPower)} />
        <StatIndicator
          label="Стабильность"
          value={`${Math.round(resources.stability)}%`}
          tone={resources.stability >= 50 ? 'good' : 'bad'}
        />
        <StatIndicator
          label="Поддержка"
          value={`${Math.round(resources.support)}%`}
          tone={resources.support >= 50 ? 'good' : 'bad'}
        />
        <StatIndicator label="Население" value={`${profile.population.toFixed(2)} млн`} />
        <StatIndicator label="Территория" value={`${formatNumber(profile.territory)} тыс км²`} />
      </div>

      <Panel title="Развитие клика" tag="доход за нажатие">
        <div className="hint" style={{ marginTop: 0, marginBottom: 10 }}>
          Каждый клик наполняет казну деньгами и даёт немного влияния. Всего кликов:{' '}
          <b>{formatNumber(totalClicks)}</b>. Быстрые клики подряд наращивают комбо-множитель.
        </div>
        <div className="card-grid">
          {CLICK_UPGRADES.map((u) => {
            const level = clickUpgrades[u.id] ?? 0;
            const cost = clickUpgradeCost(u.id);
            const afford = resources.money >= cost;
            return (
              <div key={u.id} className={`card${afford ? '' : ' card--locked'}`}>
                <div className="card__head">
                  <span className="card__icon">{u.icon}</span>
                  <div>
                    <div className="card__name">{u.name}</div>
                    <div className="card__meta">Уровень: {level} · +{u.powerAdd} ₽/клик</div>
                  </div>
                </div>
                <div className="card__desc">{u.description}</div>
                <div className="card__row">
                  <span className="cost__item">₽ {formatNumber(cost)}</span>
                  <button
                    type="button"
                    className="btn btn--green btn--sm"
                    disabled={!afford}
                    onClick={() => buyClickUpgrade(u.id)}
                  >
                    Купить
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Последние события" tag="журнал">
        <div className="news-feed">
          {recentNews.length === 0 ? (
            <div className="hint" style={{ marginTop: 0 }}>
              Событий пока нет — управляйте государством, и лента наполнится.
            </div>
          ) : (
            recentNews.map((n) => (
              <div key={n.id} className={`news-item news-item--${n.kind}`}>
                <span className="news-item__kind">{KIND_LABEL[n.kind] ?? n.kind}</span>
                <span className="news-item__text">{n.text}</span>
                <span className="news-item__time">{formatTime((Date.now() - n.time) / 1000)} назад</span>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}
