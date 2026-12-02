import { useState } from 'react';
import { TECHS } from '@/data/techs/techs';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { CostRow, Panel } from '@/components/ui';

export function SciencePanel() {
  const resources = useGameStore((s) => s.resources);
  const techs = useGameStore((s) => s.techs);
  const rates = useGameStore(computeRates);
  const techCost = useGameStore((s) => s.techCost);
  const techAvailable = useGameStore((s) => s.techAvailable);
  const buyTech = useGameStore((s) => s.buyTech);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Научный прогресс" tag="исследования" tone="blue">
        <div className="stat-strip">
          <div className="stat-box">
            <div className="stat-box__label">Очки исследований</div>
            <div className="stat-box__value">{formatNumber(resources.research)} 🔬</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Прирост</div>
            <div className="stat-box__value">{formatSigned(rates.researchPerSec)} 🔬/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Внедрено технологий</div>
            <div className="stat-box__value">{techs.length} / {TECHS.length}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Технологический уровень</div>
            <div className="stat-box__value">{rates.techLevel}</div>
          </div>
        </div>
        <div className="hint" style={{ marginTop: 10 }}>
          Очки науки дают научные центры и события. Технологии дают постоянные бонусы всей стране.
        </div>
      </Panel>

      <Panel title="Дерево технологий" tag="9 технологий">
        <div className="card-grid">
          {TECHS.map((t) => {
            const researched = techs.includes(t.id);
            const available = techAvailable(t.id);
            const cost = techCost(t.id);
            const afford = available && !researched
              && resources.money >= (cost.money ?? 0)
              && resources.influence >= (cost.influence ?? 0)
              && resources.materiel >= (cost.materiel ?? 0)
              && resources.research >= (cost.research ?? 0);
            const missing = t.requires.filter((r) => !techs.includes(r));
            const open = openId === t.id;
            const effectText = Object.entries(t.effects)
              .map(([key, val]) => {
                const names: Record<string, string> = {
                  moneyMult: 'Деньги',
                  influenceMult: 'Влияние',
                  materielMult: 'Материалы',
                  researchMult: 'Наука',
                  armyMult: 'Мощь армии',
                  defenseMult: 'Оборона',
                  clickMult: 'Доход за клик',
                  supportTarget: 'Поддержка',
                  stabilityTarget: 'Стабильность',
                };
                const name = names[key] ?? key;
                if (key === 'supportTarget' || key === 'stabilityTarget') return `${name} +${val}`;
                return `${name} +${Math.round((val as number) * 100)}%`;
              })
              .join(' · ');
            return (
              <div key={t.id} className={`card${researched ? ' card--done' : afford ? '' : ' card--locked'}`}>
                <div className="card__head">
                  <span className="card__icon">{t.icon}</span>
                  <div>
                    <div className="card__name">{t.name}</div>
                    <div className="card__meta">{t.description}</div>
                  </div>
                  {researched && <span className="badge badge--controlled">ВНЕДРЕНО</span>}
                </div>
                {!researched && !available && (
                  <div className="card__meta">
                    🔒 Требуется: {missing.map((r) => TECHS.find((x) => x.id === r)?.name ?? r).join(', ')}
                  </div>
                )}
                {open && <div className="card__meta">Эффекты: {effectText}</div>}
                {!researched && (
                  <div className="card__row">
                    <CostRow cost={cost} resources={resources} />
                    <button
                      type="button"
                      className="btn btn--blue btn--sm"
                      disabled={!afford}
                      onClick={() => buyTech(t.id)}
                    >
                      Исследовать
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn--ghost btn--sm btn--full"
                  onClick={() => setOpenId(open ? null : t.id)}
                >
                  {open ? 'Свернуть' : 'Подробнее'}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
