import { BUILDINGS } from '@/data/buildings/buildings';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { CostRow, Panel } from '@/components/ui';

export function EconomyPanel() {
  const resources = useGameStore((s) => s.resources);
  const buildings = useGameStore((s) => s.buildings);
  const taxRate = useGameStore((s) => s.taxRate);
  const rates = useGameStore(computeRates);
  const buyBuilding = useGameStore((s) => s.buyBuilding);
  const buildingCost = useGameStore((s) => s.buildingCost);
  const setTaxRate = useGameStore((s) => s.setTaxRate);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Бюджет и налоги" tag="экономика" tone="blue">
        <div className="hint" style={{ marginBottom: 10 }}>
          Ставка налога увеличивает доход денег, но снижает поддержку населения.
          Диапазон: {BALANCE.taxMin}–{BALANCE.taxMax}%.
        </div>
        <div className="card__row" style={{ marginBottom: 8 }}>
          <span className="card__name">Налоговая ставка</span>
          <span className="cost__item">{taxRate}%</span>
        </div>
        <input
          type="range"
          className="slider"
          min={BALANCE.taxMin}
          max={BALANCE.taxMax}
          value={taxRate}
          style={{ ['--fill' as string]: `${(taxRate / BALANCE.taxMax) * 100}%` }}
          onChange={(e) => setTaxRate(Number(e.target.value))}
        />
        <div className="stat-strip" style={{ marginTop: 12 }}>
          <div className="stat-box">
            <div className="stat-box__label">Доход денег</div>
            <div className="stat-box__value" style={{ color: rates.moneyPerSec >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {formatSigned(rates.moneyPerSec)} ₽/с
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Влияние</div>
            <div className="stat-box__value">{formatSigned(rates.influencePerSec)} ✦/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Материалы</div>
            <div className="stat-box__value">{formatSigned(rates.materielPerSec)} ⚙/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Содержание армии</div>
            <div className="stat-box__value">−{formatNumber(rates.armyUpkeep)} ₽/с</div>
          </div>
        </div>
      </Panel>

      <Panel title="Строительство" tag="здания">
        <div className="card-grid">
          {BUILDINGS.map((b) => {
            const owned = buildings[b.id] ?? 0;
            const cost = buildingCost(b.id);
            const afford = resources.money >= (cost.money ?? 0)
              && resources.influence >= (cost.influence ?? 0)
              && resources.materiel >= (cost.materiel ?? 0);
            const production = [
              b.produces.money ? `${formatSigned(b.produces.money)} ₽/с` : null,
              b.produces.influence ? `${formatSigned(b.produces.influence)} ✦/с` : null,
              b.produces.materiel ? `${formatSigned(b.produces.materiel)} ⚙/с` : null,
            ].filter(Boolean).join(' · ');
            return (
              <div key={b.id} className={`card${afford ? '' : ' card--locked'}`}>
                <div className="card__head">
                  <span className="card__icon">{b.icon}</span>
                  <div>
                    <div className="card__name">{b.name}</div>
                    <div className="card__meta">Построено: {owned}</div>
                  </div>
                </div>
                <div className="card__desc">{b.description}</div>
                <div className="card__meta">{production}</div>
                <div className="card__row">
                  <CostRow cost={cost} resources={resources} />
                  <button
                    type="button"
                    className="btn btn--blue btn--sm"
                    disabled={!afford}
                    onClick={() => buyBuilding(b.id)}
                  >
                    Построить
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
