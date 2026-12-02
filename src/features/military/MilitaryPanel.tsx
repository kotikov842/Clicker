import { UNITS } from '@/data/equipment/units';
import { COUNTRIES } from '@/data/countries/countries';
import { computeRates } from '@/services/economy';
import { canForcePeace, peaceCost } from '@/services/war';
import { formatNumber } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, CostRow, Panel } from '@/components/ui';

export function MilitaryPanel() {
  const resources = useGameStore((s) => s.resources);
  const units = useGameStore((s) => s.units);
  const countries = useGameStore((s) => s.countries);
  const rates = useGameStore(computeRates);
  const buildUnit = useGameStore((s) => s.buildUnit);
  const disbandUnit = useGameStore((s) => s.disbandUnit);
  const declareWar = useGameStore((s) => s.declareWar);
  const attackCountry = useGameStore((s) => s.attackCountry);
  const offerPeace = useGameStore((s) => s.offerPeace);
  const battlesWon = useGameStore((s) => s.battlesWon);
  const battlesLost = useGameStore((s) => s.battlesLost);

  const atWarIds = COUNTRIES.filter((c) => countries[c.id]?.atWar && !countries[c.id]?.controlled);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Вооружённые силы" tag="армия" tone="red">
        <div className="stat-strip" style={{ marginBottom: 12 }}>
          <div className="stat-box">
            <div className="stat-box__label">Боевая мощь</div>
            <div className="stat-box__value">{formatNumber(rates.armyPower)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Содержание</div>
            <div className="stat-box__value">−{formatNumber(rates.armyUpkeep)} ₽/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Побед / Поражений</div>
            <div className="stat-box__value">{battlesWon} / {battlesLost}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Активных войн</div>
            <div className="stat-box__value">{atWarIds.length}</div>
          </div>
        </div>
        <div className="card-grid">
          {UNITS.map((u) => {
            const count = units[u.id] ?? 0;
            const afford = resources.money >= (u.cost.money ?? 0)
              && resources.materiel >= (u.cost.materiel ?? 0);
            return (
              <div key={u.id} className={`card${afford ? '' : ' card--locked'}`}>
                <div className="card__head">
                  <span className="card__icon">{u.icon}</span>
                  <div>
                    <div className="card__name">{u.name}</div>
                    <div className="card__meta">В строю: {count} · Мощь: {u.power}</div>
                  </div>
                </div>
                <div className="card__desc">{u.description}</div>
                <div className="card__meta">Содержание: {u.upkeep} ₽/с за единицу</div>
                <div className="card__row">
                  <CostRow cost={u.cost} resources={resources} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn--green btn--sm"
                      disabled={!afford}
                      onClick={() => buildUnit(u.id)}
                    >
                      Нанять
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm"
                      disabled={count <= 0}
                      onClick={() => disbandUnit(u.id)}
                    >
                      −1
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Фронт" tag="военные действия" tone="red">
        <div className="hint" style={{ marginBottom: 10 }}>
          Атака требует боевой мощи: сравните свою мощь с силой страны.
          Полный захват (100%) делает страну вашей данницей.
        </div>
        <div className="card-grid">
          {COUNTRIES.map((def) => {
            const c = countries[def.id];
            if (!c || c.controlled) return null;
            const peace = peaceCost(c.strength, c.baseStrength);
            const forced = canForcePeace(c.strength, c.baseStrength);
            return (
              <div key={def.id} className="card">
                <div className="card__head">
                  <span className="card__icon" style={{ background: def.color }} />
                  <div>
                    <div className="card__name">{def.name}</div>
                    <div className="card__meta">Сила: {formatNumber(c.strength)}</div>
                  </div>
                  {c.atWar && <span className="badge badge--war">ВОЙНА</span>}
                </div>
                {c.atWar && (
                  <div>
                    <div className="card__meta">Прогресс захвата: {Math.round(c.captureProgress)}%</div>
                    <Bar value={c.captureProgress} max={100} color="red" />
                  </div>
                )}
                <div className="card__row">
                  {!c.atWar ? (
                    <button
                      type="button"
                      className="btn btn--red btn--sm"
                      onClick={() => declareWar(def.id)}
                    >
                      Объявить войну
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn--red btn--sm"
                        onClick={() => attackCountry(def.id)}
                      >
                        ⚔ Атаковать
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm"
                        disabled={!forced && resources.money < peace}
                        onClick={() => offerPeace(def.id)}
                        title={forced ? 'Противник ослаблен — мир без денег' : `Мир за ${formatNumber(peace)} ₽`}
                      >
                        Мир{forced ? '' : ` (${formatNumber(peace)} ₽)`}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
