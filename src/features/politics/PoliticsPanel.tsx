import { POLICIES } from '@/data/politics/policies';
import { GOVERNMENTS } from '@/data/politics/governments';
import { REFORMS } from '@/data/politics/reforms';
import { DECISIONS } from '@/data/politics/decisions';
import { BALANCE } from '@/data/balance/gameplay';
import { computeRates } from '@/services/economy';
import { formatNumber, formatTime } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { Bar, CostRow, Panel, Switch } from '@/components/ui';

function moodLabel(morale: number): { text: string; cls: string } {
  if (morale >= 85) return { text: 'Народ воодушевлён', cls: 'mood--great' };
  if (morale >= 65) return { text: 'Дух бодрый', cls: 'mood--good' };
  if (morale >= 45) return { text: 'Настроение спокойное', cls: 'mood--ok' };
  if (morale >= 25) return { text: 'В обществе тревога', cls: 'mood--low' };
  return { text: 'Уныние и недовольство', cls: 'mood--bad' };
}

export function PoliticsPanel() {
  const resources = useGameStore((s) => s.resources);
  const support = useGameStore((s) => s.resources.support);
  const morale = useGameStore((s) => s.morale);
  const government = useGameStore((s) => s.government);
  const reforms = useGameStore((s) => s.reforms);
  const decisionCooldowns = useGameStore((s) => s.decisionCooldowns);
  const policies = useGameStore((s) => s.policies);
  const togglePolicy = useGameStore((s) => s.togglePolicy);
  const setGovernment = useGameStore((s) => s.setGovernment);
  const buyReform = useGameStore((s) => s.buyReform);
  const makeDecision = useGameStore((s) => s.makeDecision);
  const rates = useGameStore(computeRates);
  const electionTimer = useGameStore((s) => s.electionTimer);
  const crisisCount = useGameStore((s) => s.crisisCount);
  const resetGame = useGameStore((s) => s.resetGame);

  const mood = moodLabel(morale);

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
            <div className="card__name">Общественное настроение</div>
            <div className="card__meta">
              <span className={`mood-tag ${mood.cls}`}>{mood.text}</span> · мораль армии: {Math.round(morale)}
            </div>
            <Bar value={morale} max={100} color="red" />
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

      <Panel title="Государственное устройство" tag="форма правления" tone="blue">
        <div className="hint" style={{ marginBottom: 10 }}>
          Форма правления определяет бонусы и штрафы государства. Смена устройства стоит денег и влияния.
        </div>
        <div className="card-grid">
          {GOVERNMENTS.map((g) => {
            const active = government === g.id;
            const afford = (resources.money >= (g.switchCost.money ?? 0))
              && (resources.influence >= (g.switchCost.influence ?? 0));
            return (
              <div key={g.id} className={`card${active ? ' card--active' : ''}`}>
                <div className="card__head">
                  <span className="card__icon">{g.icon}</span>
                  <div className="card__name" style={{ flex: 1 }}>{g.name}</div>
                  {active && <span className="badge badge--ally">ДЕЙСТВУЕТ</span>}
                </div>
                <div className="card__desc">{g.description}</div>
                <div className="card__row">
                  {!active && <CostRow cost={g.switchCost} resources={resources} />}
                  <button
                    type="button"
                    className={`btn btn--sm ${active ? '' : 'btn--blue'}`}
                    disabled={active || !afford}
                    onClick={() => setGovernment(g.id)}
                  >
                    {active ? 'Выбрано' : 'Установить'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Государственные реформы" tag="развитие" tone="yellow">
        <div className="hint" style={{ marginBottom: 10 }}>
          Реформы проводятся один раз и действуют постоянно. Некоторым нужна высокая поддержка или стабильность.
        </div>
        <div className="card-grid">
          {REFORMS.map((r) => {
            const done = reforms.includes(r.id);
            const supportOk = r.minSupport === undefined || support >= r.minSupport;
            const stabilityOk = r.minStability === undefined || resources.stability >= r.minStability;
            return (
              <div key={r.id} className={`card${done ? ' card--done' : ''}`}>
                <div className="card__head">
                  <span className="card__icon">{r.icon}</span>
                  <div className="card__name" style={{ flex: 1 }}>{r.name}</div>
                  {done && <span className="badge badge--controlled">ПРОВЕДЕНА</span>}
                </div>
                <div className="card__desc">{r.description}</div>
                {(r.minSupport !== undefined || r.minStability !== undefined) && (
                  <div className="card__meta">
                    {r.minSupport !== undefined && <span>Поддержка ≥ {r.minSupport}% {supportOk ? '✓' : '✗'}. </span>}
                    {r.minStability !== undefined && <span>Стабильность ≥ {r.minStability}% {stabilityOk ? '✓' : '✗'}.</span>}
                  </div>
                )}
                <div className="card__row">
                  {!done && <CostRow cost={r.cost} resources={resources} />}
                  <button
                    type="button"
                    className={`btn btn--sm ${done ? '' : 'btn--green'}`}
                    disabled={done || !supportOk || !stabilityOk}
                    onClick={() => buyReform(r.id)}
                  >
                    {done ? 'Завершена' : 'Провести'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Политические решения" tag="с кулдауном" tone="red">
        <div className="card-grid">
          {DECISIONS.map((d) => {
            const cd = Math.ceil(decisionCooldowns[d.id] ?? 0);
            return (
              <div key={d.id} className="card">
                <div className="card__head">
                  <span className="card__icon">{d.icon}</span>
                  <div className="card__name" style={{ flex: 1 }}>{d.name}</div>
                </div>
                <div className="card__desc">{d.description}</div>
                <div className="card__row">
                  {cd > 0 ? (
                    <span className="card__meta">Перезарядка: {formatTime(cd)}</span>
                  ) : (
                    <CostRow cost={d.cost} resources={resources} />
                  )}
                  <button
                    type="button"
                    className="btn btn--sm btn--yellow"
                    disabled={cd > 0}
                    onClick={() => makeDecision(d.id)}
                  >
                    {cd > 0 ? `${cd} с` : 'Выполнить'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Политические курсы" tag="переключаемые" tone="yellow">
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
