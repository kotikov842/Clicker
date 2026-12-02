import { UNITS, UNIT_CATEGORIES } from '@/data/equipment/units';
import { COUNTRIES } from '@/data/countries/countries';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates, unitMultiplier } from '@/services/economy';
import { canForcePeace, peaceCost } from '@/services/war';
import { formatNumber } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, CostRow, Panel } from '@/components/ui';

function StatChips({ power, defense, supply, upkeep }: { power: number; defense: number; supply: number; upkeep: number }) {
  const chips: string[] = [];
  if (power > 0) chips.push(`⚔ ${power}`);
  if (defense > 0) chips.push(`🛡 ${defense}`);
  if (supply > 0) chips.push(`📦 ${supply}`);
  chips.push(`−${upkeep} ₽/с`);
  return <div className="card__meta">{chips.join(' · ')}</div>;
}

export function MilitaryPanel() {
  const resources = useGameStore((s) => s.resources);
  const units = useGameStore((s) => s.units);
  const countries = useGameStore((s) => s.countries);
  const rates = useGameStore(computeRates);
  const buildUnit = useGameStore((s) => s.buildUnit);
  const disbandUnit = useGameStore((s) => s.disbandUnit);
  const upgradeUnit = useGameStore((s) => s.upgradeUnit);
  const unitCount = useGameStore((s) => s.unitCount);
  const unitBuyCost = useGameStore((s) => s.unitBuyCost);
  const unitLevelCost = useGameStore((s) => s.unitLevelCost);
  const declareWar = useGameStore((s) => s.declareWar);
  const attackCountry = useGameStore((s) => s.attackCountry);
  const offerPeace = useGameStore((s) => s.offerPeace);
  const battlesWon = useGameStore((s) => s.battlesWon);
  const battlesLost = useGameStore((s) => s.battlesLost);

  const atWarCount = COUNTRIES.filter((c) => countries[c.id]?.atWar && !countries[c.id]?.controlled).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} data-tut="army-panel">
      <Panel title="Вооружённые силы" tag="сводка" tone="red">
        <div className="stat-strip" style={{ marginBottom: 4 }}>
          <div className="stat-box">
            <div className="stat-box__label">Боевая мощь</div>
            <div className="stat-box__value">{formatNumber(rates.armyPower)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Оборона</div>
            <div className="stat-box__value">{formatNumber(rates.armyDefense)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Снабжение</div>
            <div className="stat-box__value">{formatNumber(rates.armySupply)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Содержание</div>
            <div className="stat-box__value">−{formatNumber(rates.armyUpkeep)} ₽/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Побед / поражений</div>
            <div className="stat-box__value">{battlesWon} / {battlesLost}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Активных войн</div>
            <div className="stat-box__value">{atWarCount}</div>
          </div>
        </div>
        <div className="hint">
          Оборона снижает потери в боях, снабжение ускоряет захват, радары снижают шанс контратак.
        </div>
      </Panel>

      {UNIT_CATEGORIES.map((category) => (
        <Panel key={category} title={category} tag="вооружение">
          <div className="card-grid">
            {UNITS.filter((u) => u.category === category).map((u) => {
              const count = unitCount(u.id);
              const owned = units[u.id];
              const level = owned?.level ?? 1;
              const buyCost = unitBuyCost(u.id);
              const levelCost = unitLevelCost(u.id);
              const maxed = count > 0 && level >= BALANCE.unitMaxLevel;
              const affordBuy = resources.money >= (buyCost.money ?? 0)
                && resources.influence >= (buyCost.influence ?? 0)
                && resources.materiel >= (buyCost.materiel ?? 0)
                && resources.research >= (buyCost.research ?? 0);
              const affordLevel = !maxed && count > 0
                && resources.money >= (levelCost.money ?? 0)
                && resources.influence >= (levelCost.influence ?? 0)
                && resources.materiel >= (levelCost.materiel ?? 0)
                && resources.research >= (levelCost.research ?? 0);
              const m = unitMultiplier(level);
              return (
                <div key={u.id} className={`card${affordBuy || count > 0 ? '' : ' card--locked'}`}>
                  <div className="card__head">
                    <span className="card__icon">{u.icon}</span>
                    <div>
                      <div className="card__name">{u.name}</div>
                      <div className="card__meta">В строю: {count}</div>
                    </div>
                    <span className="badge badge--level">Ур. {level}/{BALANCE.unitMaxLevel}</span>
                  </div>
                  <div className="card__desc">{u.description}</div>
                  <StatChips
                    power={Math.round(u.power * m * 10) / 10}
                    defense={Math.round(u.defense * m * 10) / 10}
                    supply={Math.round(u.supply * m * 10) / 10}
                    upkeep={u.upkeep}
                  />
                  <Bar value={level} max={BALANCE.unitMaxLevel} color="red" />
                  <div className="card__row">
                    <CostRow cost={buyCost} resources={resources} />
                    <button
                      type="button"
                      className="btn btn--green btn--sm"
                      disabled={!affordBuy}
                      onClick={() => buildUnit(u.id)}
                    >
                      Купить
                    </button>
                  </div>
                  {count > 0 && (
                    <div className="card__row">
                      {maxed ? (
                        <span className="badge badge--controlled">МАКС. УРОВЕНЬ</span>
                      ) : (
                        <>
                          <CostRow cost={levelCost} resources={resources} />
                          <button
                            type="button"
                            className="btn btn--sky btn--sm"
                            disabled={!affordLevel}
                            onClick={() => upgradeUnit(u.id)}
                          >
                            ⬆ Модернизация
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="btn btn--sm"
                        disabled={count <= 0}
                        onClick={() => disbandUnit(u.id)}
                        title="Расформировать одну единицу"
                      >
                        −1
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      ))}

      <Panel title="Фронт" tag="военные действия" tone="red">
        <div className="hint" style={{ marginBottom: 10 }}>
          Атака требует стабильности ({BALANCE.attackStabilityCost} за бой). Полный захват (100%)
          делает страну вашей данницей и расширяет территорию.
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
