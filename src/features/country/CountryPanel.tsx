import { useState } from 'react';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates } from '@/services/economy';
import { formatNumber, formatSigned } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, Panel } from '@/components/ui';

const FLAG_OPTIONS = ['🌍', '🏳️', '🔴', '🔵', '🟡', '🟢', '⭐', '🦅', '🐻', '⭕', '🔆', '⚜️'];

export function CountryPanel() {
  const profile = useGameStore((s) => s.profile);
  const resources = useGameStore((s) => s.resources);
  const countries = useGameStore((s) => s.countries);
  const totalClicks = useGameStore((s) => s.totalClicks);
  const rates = useGameStore(computeRates);
  const renameState = useGameStore((s) => s.renameState);
  const setFlag = useGameStore((s) => s.setFlag);
  const battlesWon = useGameStore((s) => s.battlesWon);
  const battlesLost = useGameStore((s) => s.battlesLost);

  const [nameDraft, setNameDraft] = useState(profile.name);
  const [flagPickerOpen, setFlagPickerOpen] = useState(false);

  const netIncome = rates.moneyPerSec;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Государство" tag="профиль" tone="blue">
        <div className="card__row" style={{ gap: 10 }}>
          <button
            type="button"
            className="card__icon flag-btn"
            style={{ background: 'var(--sky)' }}
            onClick={() => setFlagPickerOpen(!flagPickerOpen)}
            title="Сменить флаг"
          >
            {profile.flag}
          </button>
          <input
            className="text-input"
            value={nameDraft}
            maxLength={40}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={() => renameState(nameDraft.trim())}
            aria-label="Название государства"
          />
          <button
            type="button"
            className="btn btn--blue btn--sm"
            onClick={() => renameState(nameDraft.trim())}
          >
            Сохранить
          </button>
        </div>
        {flagPickerOpen && (
          <div className="flag-picker">
            {FLAG_OPTIONS.map((f) => (
              <button
                key={f}
                type="button"
                className={`flag-option${profile.flag === f ? ' flag-option--active' : ''}`}
                onClick={() => {
                  setFlag(f);
                  setFlagPickerOpen(false);
                }}
              >
                {f}
              </button>
            ))}
          </div>
        )}
        <div className="stat-strip" style={{ marginTop: 12 }}>
          <div className="stat-box">
            <div className="stat-box__label">Население</div>
            <div className="stat-box__value">{profile.population.toFixed(2)} млн</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Территория</div>
            <div className="stat-box__value">{formatNumber(profile.territory)} тыс км²</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Бюджет</div>
            <div className="stat-box__value">{formatNumber(resources.money)} ₽</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">ВВП (годовой)</div>
            <div className="stat-box__value">{formatNumber(rates.gdp)} ₽</div>
          </div>
        </div>
      </Panel>

      <Panel title="Доходы и расходы" tag="финансы" tone="green">
        <div className="stat-strip">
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
            <div className="stat-box__label">Дань с данников</div>
            <div className="stat-box__value">+{formatNumber(rates.tributePerSec)} ₽/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Договоры о сотрудничестве</div>
            <div className="stat-box__value">+{formatNumber(rates.treatyIncome)} ₽/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Содержание армии</div>
            <div className="stat-box__value">−{formatNumber(rates.armyUpkeep)} ₽/с</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Военные расходы</div>
            <div className="stat-box__value">−{formatNumber(rates.warUpkeep)} ₽/с</div>
          </div>
        </div>
        {netIncome < 0 && (
          <div className="hint" style={{ marginTop: 10, color: 'var(--red)', fontWeight: 'bold' }}>
            ⚠ Бюджет в дефиците: −{formatNumber(Math.abs(netIncome))} ₽/с. Резервы тают — поднимите
            налоги, сократите армию или завершите войны, иначе кризис неизбежен.
          </div>
        )}
      </Panel>

      <Panel title="Внутреннее положение" tag="стабильность" tone="yellow">
        <div className="card__meta">Политическая стабильность: {Math.round(resources.stability)}% (цель {Math.round(rates.stabilityTarget)}%)</div>
        <Bar value={resources.stability} max={100} color={resources.stability < 30 ? 'red' : 'blue'} />
        <div className="card__meta" style={{ marginTop: 8 }}>
          Поддержка населения: {Math.round(resources.support)}% (цель {Math.round(rates.supportTarget)}%)
        </div>
        <Bar value={resources.support} max={100} color={resources.support < 30 ? 'red' : 'blue'} />
        <div className="stat-strip" style={{ marginTop: 12 }}>
          <div className="stat-box">
            <div className="stat-box__label">Уровень промышленности</div>
            <div className="stat-box__value">{rates.industryLevel}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Технологический уровень</div>
            <div className="stat-box__value">{rates.techLevel}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Военная мощь</div>
            <div className="stat-box__value">{formatNumber(rates.armyPower)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Оборона</div>
            <div className="stat-box__value">{formatNumber(rates.armyDefense)}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Побед / поражений</div>
            <div className="stat-box__value">{battlesWon} / {battlesLost}</div>
          </div>
          <div className="stat-box">
            <div className="stat-box__label">Кликов совершено</div>
            <div className="stat-box__value">{formatNumber(totalClicks)}</div>
          </div>
        </div>
      </Panel>

      <Panel title="Дипломатические отношения" tag="сводка" tone="red">
        <div className="hint" style={{ marginBottom: 8 }}>
          Бонус союзников к мощи армии: +{Math.round(BALANCE.allyArmyBonus * 100)}% за каждого союзника
          в активной войне.
        </div>
        <div className="card__row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {Object.values(countries).filter((c) => c.ally).length === 0 && (
            <span className="card__meta">Союзов пока нет.</span>
          )}
          {Object.values(countries).some((c) => c.ally) && (
            <span className="badge badge--ally">
              СОЮЗНИКОВ: {Object.values(countries).filter((c) => c.ally).length}
            </span>
          )}
          {Object.values(countries).some((c) => c.treaty) && (
            <span className="badge badge--trade">
              ДОГОВОРОВ: {Object.values(countries).filter((c) => c.treaty).length}
            </span>
          )}
          {Object.values(countries).some((c) => c.tradeDeal) && (
            <span className="badge badge--level">
              ТОРГОВЫХ СДЕЛОК: {Object.values(countries).filter((c) => c.tradeDeal).length}
            </span>
          )}
          {Object.values(countries).some((c) => c.atWar) && (
            <span className="badge badge--war">
              ВОЙН: {Object.values(countries).filter((c) => c.atWar).length}
            </span>
          )}
        </div>
        <div className="card__row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          <span className="card__meta">
            Среднее отношение к вам: {formatSigned(
              Object.values(countries).reduce((s, c) => s + c.attitude, 0)
              / Math.max(1, Object.keys(countries).length),
            )}
          </span>
        </div>
      </Panel>
    </div>
  );
}
