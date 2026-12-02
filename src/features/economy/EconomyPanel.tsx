import { BUILDINGS, BUILDING_MAX_LEVEL } from '@/data/buildings/buildings';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned, formatTime } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, CostRow, Panel } from '@/components/ui';

const BOND_PRESETS = [500, 2000, 10000];
const MARKET_PRESETS = [10, 100];

function productionLabel(produces: { money?: number; influence?: number; research?: number; materiel?: number }): string {
  return [
    produces.money ? `${formatSigned(produces.money)} ₽/с` : null,
    produces.influence ? `${formatSigned(produces.influence)} ✦/с` : null,
    produces.materiel ? `${formatSigned(produces.materiel)} ⚙/с` : null,
    produces.research ? `${formatSigned(produces.research)} 🔬/с` : null,
  ].filter(Boolean).join(' · ');
}

export function EconomyPanel() {
  const resources = useGameStore((s) => s.resources);
  const bonds = useGameStore((s) => s.bonds);
  const marketPrice = useGameStore((s) => s.marketPrice);
  const taxRate = useGameStore((s) => s.taxRate);
  const rates = useGameStore(computeRates);
  const buyBuilding = useGameStore((s) => s.buyBuilding);
  const buildingCost = useGameStore((s) => s.buildingCost);
  const buildingLevel = useGameStore((s) => s.buildingLevel);
  const setTaxRate = useGameStore((s) => s.setTaxRate);
  const buyBond = useGameStore((s) => s.buyBond);
  const marketBuy = useGameStore((s) => s.marketBuy);
  const marketSell = useGameStore((s) => s.marketSell);

  const now = Date.now();
  const materialPrice = BALANCE.marketBasePrice * marketPrice;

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
            <div className="stat-box__label">Доходы</div>
            <div className="stat-box__value" style={{ color: 'var(--green)' }}>
              +{formatNumber(rates.incomeTotal)} ₽/с
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Расходы</div>
            <div className="stat-box__value" style={{ color: 'var(--red)' }}>
              −{formatNumber(rates.expensesTotal)} ₽/с
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Наука</div>
            <div className="stat-box__value">{formatSigned(rates.researchPerSec)} 🔬/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Уровень промышленности</div>
            <div className="stat-box__value">{rates.industryLevel}</div>
          </div>
        </div>
      </Panel>

      <Panel title="Строительство" tag="7 категорий">
        <div className="card-grid">
          {BUILDINGS.map((b) => {
            const level = buildingLevel(b.id);
            const maxed = level >= BUILDING_MAX_LEVEL;
            const cost = buildingCost(b.id);
            const afford = !maxed
              && resources.money >= (cost.money ?? 0)
              && resources.influence >= (cost.influence ?? 0)
              && resources.materiel >= (cost.materiel ?? 0)
              && resources.research >= (cost.research ?? 0);
            const total = {
              money: (b.produces.money ?? 0) * level,
              influence: (b.produces.influence ?? 0) * level,
              materiel: (b.produces.materiel ?? 0) * level,
              research: (b.produces.research ?? 0) * level,
            };
            const payback = level > 0 && total.money > 0
              ? (cost.money ?? 0) / total.money
              : null;
            return (
              <div key={b.id} className={`card${afford ? '' : ' card--locked'}`} data-tut="building-card">
                <div className="card__head">
                  <span className="card__icon">{b.icon}</span>
                  <div>
                    <div className="card__name">{b.name}</div>
                    <div className="card__meta">{b.category}</div>
                  </div>
                  <span className="badge badge--level">Ур. {level}/{BUILDING_MAX_LEVEL}</span>
                </div>
                <div className="card__desc">{b.description}</div>
                <div className="card__meta">
                  {level > 0
                    ? `Производит: ${productionLabel(total)}`
                    : `Даёт за уровень: ${productionLabel(b.produces)}`}
                </div>
                {payback !== null && (
                  <div className="card__meta">Окупаемость уровня: ≈{formatTime(payback)}</div>
                )}
                <Bar value={level} max={BUILDING_MAX_LEVEL} color="blue" />
                <div className="card__row">
                  {maxed ? (
                    <span className="badge badge--controlled">МАКСИМУМ</span>
                  ) : (
                    <>
                      <CostRow cost={cost} resources={resources} />
                      <button
                        type="button"
                        className="btn btn--blue btn--sm"
                        disabled={!afford}
                        onClick={() => buyBuilding(b.id)}
                      >
                        {level === 0 ? 'Построить' : 'Улучшить'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Инвестиции" tag="облигации" tone="green">
        <div className="hint" style={{ marginBottom: 10 }}>
          Государство выпускает облигации: через {BALANCE.bondDurationSec} с вы получите
          сумму обратно с {Math.round(BALANCE.bondRate * 100)}% прибыли.
        </div>
        <div className="card__row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {BOND_PRESETS.map((amount) => (
            <button
              key={amount}
              type="button"
              className="btn btn--green btn--sm"
              disabled={resources.money < amount}
              onClick={() => buyBond(amount)}
            >
              💰 {formatNumber(amount)} ₽ → +{formatNumber(Math.round(amount * (1 + BALANCE.bondRate)))} ₽
            </button>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          {bonds.length === 0 ? (
            <div className="hint">Активных облигаций нет.</div>
          ) : (
            bonds.map((bond) => {
              const left = Math.max(0, (bond.maturesAt - now) / 1000);
              return (
                <div key={bond.id} className="market-row">
                  <span className="card__meta">📋 {formatNumber(bond.amount)} ₽ → {formatNumber(Math.round(bond.amount * (1 + BALANCE.bondRate)))} ₽</span>
                  <span className="badge badge--level">готовность {formatTime(left)}</span>
                </div>
              );
            })
          )}
        </div>
      </Panel>

      <Panel title="Рынок материалов" tag="торговля" tone="yellow">
        <div className="hint" style={{ marginBottom: 10 }}>
          Цена меняется каждый тик. Покупайте дешевле — продавайте дороже.
          В запасе: {formatNumber(resources.materiel)} ⚙.
        </div>
        <div className="market-row">
          <span className="card__name">Цена за 1 ⚙</span>
          <span className="badge badge--level">{materialPrice.toFixed(2)} ₽</span>
        </div>
        <div className="card__row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {MARKET_PRESETS.map((n) => (
            <button
              key={`buy-${n}`}
              type="button"
              className="btn btn--blue btn--sm"
              disabled={resources.money < materialPrice * n}
              onClick={() => marketBuy(n)}
            >
              Купить {n} ⚙ (−{formatNumber(materialPrice * n)} ₽)
            </button>
          ))}
          {MARKET_PRESETS.map((n) => (
            <button
              key={`sell-${n}`}
              type="button"
              className="btn btn--yellow btn--sm"
              disabled={resources.materiel < n}
              onClick={() => marketSell(n)}
            >
              Продать {n} ⚙ (+{formatNumber(materialPrice * n)} ₽)
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}
