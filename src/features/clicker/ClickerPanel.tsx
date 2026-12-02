import { useRef, useState } from 'react';
import { CLICK_UPGRADES } from '@/data/upgrades/clickUpgrades';
import { formatNumber } from '@/services/format';
import { computeClickPower } from '@/services/economy';
import { sfx } from '@/services/sound';
import { useGameStore } from '@/store/useGameStore';
import { Panel } from '@/components/ui';

interface FloatGain {
  id: number;
  x: number;
  y: number;
  value: number;
}

let floatId = 1;

export function ClickerPanel() {
  const resources = useGameStore((s) => s.resources);
  const clickUpgrades = useGameStore((s) => s.clickUpgrades);
  const combo = useGameStore((s) => s.combo);
  const totalClicks = useGameStore((s) => s.totalClicks);
  const clickPower = useGameStore((s) => computeClickPower(s));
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

  return (
    <div className="card-grid">
      <Panel title="Казна государства" tag="клик">
        <div className="clicker" ref={wrapRef} style={{ position: 'relative' }}>
          <button type="button" className="click-btn" onClick={handleClick} data-tut="click-btn">
            <span className="click-btn__emblem">🌍</span>
            <span className="click-btn__label">КЛИК</span>
            <span className="click-btn__gain">+{formatNumber(clickPower)} ₽</span>
          </button>
          {combo > 0 && <div className="combo-badge">🔥 Комбо ×{(1 + combo * 0.04).toFixed(2)}</div>}
          {floats.map((f) => (
            <span key={f.id} className="float-gain" style={{ left: f.x - 10, top: f.y - 20 }}>
              +{formatNumber(f.value)}
            </span>
          ))}
          <div className="hint">
            Каждый клик наполняет казну деньгами и даёт немного влияния.
            Всего кликов: <b>{formatNumber(totalClicks)}</b>. Быстрые клики подряд
            наращивают комбо-множитель.
          </div>
        </div>
      </Panel>

      <Panel title="Развитие клика" tag="доход за нажатие">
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
    </div>
  );
}
