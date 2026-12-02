import { POLICIES } from '@/data/politics/policies';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates } from '@/services/economy';
import { formatNumber, formatTime } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, Panel, Switch } from '@/components/ui';

export function PoliticsPanel() {
  const resources = useGameStore((s) => s.resources);
  const support = useGameStore((s) => s.resources.support);
  const policies = useGameStore((s) => s.policies);
  const togglePolicy = useGameStore((s) => s.togglePolicy);
  const rates = useGameStore(computeRates);
  const electionTimer = useGameStore((s) => s.electionTimer);
  const crisisCount = useGameStore((s) => s.crisisCount);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Состояние государства" tag="политика" tone="green">
        <div className="card-grid">
          <div className="card">
            <div className="card__name">Поддержка населения</div>
            <div className="card__meta">
              Цель: {Math.round(rates.supportTarget)}% · сейчас: {Math.round(support)}%
            </div>
            <Bar value={support} max={100} color="yellow" />
          </div>
          <div className="card">
            <div className="card__name">Стабильность</div>
            <div className="card__meta">
              Цель: {Math.round(rates.stabilityTarget)}% · кризисов: {crisisCount}
            </div>
            <Bar value={resources.stability} max={100} />
          </div>
          <div className="card">
            <div className="card__name">Выборы</div>
            <div className="card__meta">
              Через {formatTime(electionTimer)} · нужно ≥ {BALANCE.electionPassSupport}% поддержки
            </div>
            <Bar value={BALANCE.electionIntervalSec - electionTimer} max={BALANCE.electionIntervalSec} color="blue" />
          </div>
          <div className="card">
            <div className="card__name">Казна и дань</div>
            <div className="card__meta">Дань с данников: {formatNumber(rates.tributePerSec)} ₽/с</div>
            <div className="card__meta">Активных курсов: {policies.length} из {POLICIES.length}</div>
          </div>
        </div>
      </Panel>

      <Panel title="Политические курсы" tag="реформы" tone="yellow">
        <div className="hint" style={{ marginBottom: 10 }}>
          Курсы можно включать и выключать. Включение стоит влияния.
        </div>
        <div className="card-grid">
          {POLICIES.map((p) => {
            const active = policies.includes(p.id);
            const afford = resources.influence >= p.cost;
            return (
              <div key={p.id} className={`card${active ? ' panel--green' : ''}`}>
                <div className="card__head">
                  <span className="card__icon">{p.icon}</span>
                  <div className="card__name" style={{ flex: 1 }}>{p.name}</div>
                  <Switch on={active} onToggle={() => togglePolicy(p.id)} label={p.name} />
                </div>
                <div className="card__desc">{p.description}</div>
                <div className="card__row">
                  <span className="cost__item">✦ {formatNumber(p.cost)}</span>
                  <button
                    type="button"
                    className={`btn btn--sm ${active ? '' : 'btn--green'}`}
                    disabled={!active && !afford}
                    onClick={() => togglePolicy(p.id)}
                  >
                    {active ? 'Отменить' : 'Принять'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Опасная зона" tag="сброс">
        <div className="danger-zone">
          <button
            type="button"
            className="btn btn--red btn--sm"
            onClick={() => {
              if (window.confirm('Начать заново? Весь прогресс будет удалён.')) {
                resetGame();
              }
            }}
          >
            🗑 Новая игра (сброс сохранения)
          </button>
        </div>
      </Panel>
    </div>
  );
}
